import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
const dir = mkdtempSync(join(tmpdir(), "viral-assaig-")),
	key = randomUUID(),
	base = "http://127.0.0.1:3115";
const server = spawn(
	process.execPath,
	["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3115"],
	{
		stdio: "inherit",
		env: {
			...process.env,
			VIRAL_DATABASE_URL: "",
			VIRAL_HOST_KEY: key,
			VIRAL_DATA_DIR: dir,
			VIRAL_MEDIA_DIR: join(dir, "media"),
			NEXT_TELEMETRY_DISABLED: "1",
		},
	},
);
function session() {
	let cookie = "";
	async function api(op = "sync", data = {}) {
		const response = await fetch(`${base}/api/sala`, {
			method: "POST",
			headers: { origin: base, "content-type": "application/json", cookie },
			body: JSON.stringify({ id: randomUUID(), op, ...data }),
		});
		cookie = response.headers.get("set-cookie")?.split(";")[0] ?? cookie;
		return response.json();
	}
	const get = async () => (await api()).room;
	async function act(op, fields = {}) {
		const v = await get();
		const result = await api(op, {
			epoch: v?.epoch,
			round: v?.round,
			...fields,
		});
		assert.ok(!result.error, `${op} ${result.error}`);
		return result;
	}
	return { api, get, act, cookie: () => cookie };
}
let browser;
try {
	for (let k = 0; k < 80; k++) {
		if (server.exitCode !== null)
			throw Error(
				"El servidor ha sortit abans de l’assaig. Consulteu l’error d’arrencada anterior.",
			);
		if (await fetch(base).catch(() => null)) break;
		await delay(150);
	}
	const host = session(),
		other = session(),
		caps = [host],
		teams = [],
		helpers = [];
	const { code } = (await host.act("create", { name: "Cap 0", count: 6, key }))
		.room;
	const second = (await other.act("create", { name: "Segon", count: 6, key }))
		.room.code;
	async function add(by, choice, name, target) {
		const { invite } = await by.act("invite", { choice, target });
		const member = session();
		await member.act("enter", { code, ticket: invite, name });
		return member;
	}
	for (let k = 1; k < 4; k++) caps.push(await add(host, "cap", `Cap ${k}`));
	const screen = await add(host, "pantalla", "Sala");
	for (let i = 0; i < 8; i++) {
		const t = session();
		await t.act("join", { code, name: `Canal ${i}`, profile: i });
		teams.push(t);
		for (let n = 0; n < 4; n++)
			helpers.push(await add(t, "ajudant", `Ajuda ${i} ${n}`));
	}
	const old = teams[7];
	teams[7] = await add(host, "principal", "Nou", 7);
	assert.ok(!(await old.api()).room);
	const all = [...helpers, ...teams, ...caps, screen];
	const sync = async () => {
		const rooms = await Promise.all(all.map((x) => x.get()));
		assert.equal(rooms.length, 45);
		assert.ok(rooms.every((x) => x?.code === code));
		return rooms;
	};
	await sync();
	await host.act("start");
	console.log(
		"2 sales, 8 equips, 40 participants, 4 caps, projector i substitució correctes",
	);
	browser = await chromium.launch({ chromiumSandbox: true });
	const context = await browser.newContext({
		viewport: { width: 360, height: 800 },
	});
	await context.addCookies([
		{ name: "viral_device", value: teams[0].cookie().split("=")[1], url: base },
	]);
	const page = await context.newPage();
	page.setDefaultTimeout(8000);
	await page.goto(`${base}/sala`);
	await page.locator('[data-icon="shop"]').waitFor();
	const tabs = context.pages().length;
	await page.locator('[data-icon="shop"]').click();
	const shop = page.getByRole("dialog", { name: "Botiga Arrels" });
	assert.equal(context.pages().length, tabs);
	await shop.getByRole("heading", { name: "Botiga Arrels" }).waitFor();
	assert.ok(
		await shop.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	if (process.env.VIRAL_PREVIEW)
		await page.screenshot({
			path: join(process.env.VIRAL_PREVIEW, "botiga.png"),
			fullPage: true,
		});
	await shop.getByRole("button", { name: "Tanca" }).click();
	await context.setOffline(true);
	await page.locator("textarea").last().fill("Conservem aquest esborrany");
	await context.setOffline(false);
	await page.reload();
	await page.locator('[data-icon="shop"]').waitFor();
	assert.equal(
		await page.locator("textarea").last().inputValue(),
		"Conservem aquest esborrany",
	);
	const cc = await browser.newContext({
		viewport: { width: 390, height: 844 },
	});
	await cc.addCookies([
		{ name: "viral_device", value: host.cookie().split("=")[1], url: base },
	]);
	const cp = await cc.newPage();
	cp.setDefaultTimeout(9000);
	await cp.goto(`${base}/sala`);
	await cp.locator(".director").waitFor();
	if (process.env.VIRAL_PREVIEW)
		await cp.screenshot({ path: join(process.env.VIRAL_PREVIEW, "caps.png") });
	const panel = cp
		.locator(".giftPanel")
		.filter({ hasText: "Reparteix regals" });
	await panel.locator("summary").click();
	await panel.getByLabel(/Canal 0/).check();
	await panel
		.locator("select")
		.filter({ hasText: "Pastís viral" })
		.selectOption("V01");
	await panel.getByLabel(/Motiu privat/).fill("privat-assaig");
	await panel.getByRole("button", { name: "Envia el regal" }).click();
	await panel.getByText(/Enviat · Canal 0/).waitFor();
	assert.ok(
		await cp.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
	);
	if (process.env.VIRAL_PREVIEW)
		await panel.screenshot({
			path: join(process.env.VIRAL_PREVIEW, "regals.png"),
		});
	await page
		.locator(".channelNav")
		.getByRole("button", { name: /Bústia/ })
		.click();
	await page.locator(".giftPanel summary").click();
	await page.getByRole("button", { name: "Proposa el repte" }).click();
	await page.getByText(/Proposta per a la ronda/).waitFor();
	assert.ok((await teams[0].get()).inventory.used);
	assert.ok(!JSON.stringify(await teams[0].get()).includes("privat-assaig"));

	const titles = new Set();
	for (let j = 0; j < 6; j++) {
		const expectedCampaigns = new Map();
		const rooms = await sync();
		const live = rooms.at(-1);
		assert.equal(live.box, undefined);
		assert.equal(live.options, undefined);
		assert.equal(live.phase, "creacio");
		titles.add(live.title);
		if (j === 1) await teams[1].act("answer", { accept: true, version: 0 });
		if (!j) {
			await teams[0].act("buy", { choice: "radar1", version: 0 });
			await helpers[0].act("suggest", {
				choice: "A",
				version: 0,
				body: "Idea de prova",
			});
		}
		await Promise.all(
			teams.map(async (t, i) => {
				const v = await t.get();
				assert.equal(v.me, i);
				assert.ok(v.box);
				if (j === 1 && !i) assert.ok(v.box.radar);
				if (v.box.pause || (i === 7 && j === 2)) {
					await t.act("skip", { version: 0 });
					return;
				}
				const offer = v.box.offers[0];
				const plan = v.box.task
					? {}
					: {
							partner: i ^ 1,
							offer: offer?.id,
							reply: v.box.letter?.opcions[0].id,
							note: v.box.letter ? "Resposta sintètica" : undefined,
						};
				const fields = {
					choice: v.options[i % v.options.length].id,
					body: `Una resposta fictícia #publi ${offer?.empresa ?? ""}`,
					version: 0,
					plan,
				};
				if (plan.offer) expectedCampaigns.set(i, offer.empresa);
				await t.act("send", fields);
				if (!i) {
					const again = await t.api("send", {
						...fields,
						epoch: v.epoch,
						round: j,
					});
					assert.ok(again.error);
				}
			}),
		);
		await host.act("close");
		if (!j) {
			await cp.reload();
			const check = cp.getByLabel("Objectiu de Canal 0 acreditat");
			await check.click();
			await cp.getByText(/1 de 8 objectius acreditats/).waitFor();
			assert.ok(await check.isChecked());
			assert.ok((await host.get()).teams[0].cooperation.checked);
			assert.equal((await screen.get()).teams[0].cooperation, undefined);
			assert.ok(
				await cp.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
			);
			await cc.close();
		}
		const late = await teams[0].get();
		assert.ok(
			(
				await teams[0].api("extra", {
					epoch: late.epoch,
					round: j,
					item: 1,
					choice: "A",
					version: 0,
					body: "Tard",
				})
			).error,
		);
		await Promise.all(
			caps.map(async (cap) => {
				const v = await cap.get();
				for (const [target, t] of v.teams.entries())
					for (const p of t.posts)
						if (p.assigned)
							await cap.act("grade", {
								target,
								item: p.item,
								version: t.version,
								grade: 6 + (target % 4),
								sponsor: true,
								creative: target === 2,
							});
			}),
		);
		const view = await host.get();
		assert.ok(view.ready);
		const results = await Promise.all(
			caps
				.slice(0, 2)
				.map((c) => c.api("resolve", { epoch: view.epoch, round: j })),
		);
		assert.equal(results.filter((x) => x.room).length, 1);
		const wall = await screen.get();
		assert.ok(!JSON.stringify(wall).includes("privat-assaig"));
		if (j === 1) assert.ok(wall.spotlights.some((x) => x.code === "V01"));
		assert.equal(wall.phase, "mur");
		assert.equal(wall.campaignResult, undefined);
		for (const [index, brand] of expectedCampaigns) {
			const result = (await teams[index].get()).campaignResult;
			assert.equal(result.brand, brand);
			assert.ok(result.amount > 0);
			assert.deepEqual(result.reasons, []);
			if (index === 0) {
				await page.reload();
				await page.locator(".campaignBalance").waitFor();
				assert.ok(
					(await page.locator(".campaignBalance").innerText()).includes(brand),
				);
			}
		}
		assert.ok(wall.teams.every((t) => t.values.length === 5 && !t.missions));
		assert.ok(!JSON.stringify(wall).includes("Resposta sintètica"));
		const target = wall.teams.findIndex((t, k) => k !== 0 && t.posts.length);
		if (target >= 0 && !rooms[32].box.task)
			await teams[0].act("react", { target, item: 0, grade: 1, version: 0 });
		await host.act("next");
		console.log("Ronda", j + 1, live.title);
	}
	assert.equal(titles.size, 6);
	for (const c of caps) {
		const v = await c.get();
		await c.act("award", { ids: v.proposed });
	}
	for (const t of teams) {
		const v = await t.get();
		if (v.vote?.length) await t.act("vote", { target: v.vote[0] });
	}
	const final = await screen.get();
	assert.equal(final.phase, "final");
	assert.ok(final.winners.length);
	assert.ok(final.teams.some((t) => t.done > 0));
	await host.act("erase");
	assert.equal(await screen.get(), null);
	assert.equal((await other.get()).code, second);
	await other.act("erase");
	console.log("Gala, missions, aïllament i esborrament correctes");
} finally {
	await browser?.close();
	server.kill();
	await delay(500);
	rmSync(dir, { recursive: true, force: true });
}
