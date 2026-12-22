import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const port = 3117;
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["scripts/prova.mjs"], {
	env: { ...process.env, VIRAL_PROVA_PORT: String(port) },
	stdio: ["ignore", "ignore", "inherit"],
});
let browser;
try {
	let ready = false;
	for (let i = 0; i < 60; i++) {
		if (server.exitCode !== null) break;
		if (
			await fetch(`${base}/prova`)
				.then((r) => r.ok)
				.catch(() => false)
		) {
			ready = true;
			break;
		}
		await delay(250);
	}
	assert.ok(ready, "El servidor de prova ha d’arrencar.");
	browser = await chromium.launch({ chromiumSandbox: true });
	const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
	p.setDefaultTimeout(10000);
	const errors = [];
	p.on("pageerror", (error) => errors.push(error.message));
	const btn = (name) => p.getByRole("button", { name, exact: true });
	const fit = async (width) => {
		await p.setViewportSize({ width, height: 844 });
		assert.ok(
			await p.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
	};
	const variants = () => p.getByText("Altres formats", { exact: true }).click();
	const role = async (name) => {
		await p
			.getByRole("navigation", { name: "Canvia de rol" })
			.getByRole("button", { name, exact: true })
			.click();
		await p
			.getByRole("navigation", { name: "Canvia de rol" })
			.getByRole("button", { name, exact: true, pressed: true })
			.waitFor();
	};
	const json = (op, fields = {}) =>
		p.evaluate(
			async (body) =>
				(
					await fetch("/api/sala", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify(body),
					})
				).json(),
			{ op, ...fields },
		);
	const room = async () => (await json("sync")).room;
	await p.goto(`${base}/prova`);
	await p.getByLabel("Rondes de prova").selectOption("2");
	await p.getByLabel("Equips de prova").selectOption("2");
	const photoFile = await p.request.get(`${base}/prova-exemples/foto.png`);
	const videoFile = await p.request.get(`${base}/prova-exemples/video.mp4`);
	assert.equal(photoFile.status(), 200);
	assert.equal(videoFile.status(), 200);
	const photo = await photoFile.body();
	const clip = {
		name: "arrels.mp4",
		mimeType: "video/mp4",
		buffer: await videoFile.body(),
	};
	const created = p.waitForResponse(
		(r) => r.url().endsWith("/api/prova") && r.request().method() === "POST",
	);
	await btn("Crea una sala de prova").click();
	const response = await created;
	assert.equal(
		response.status(),
		200,
		response.status() === 200 ? undefined : await response.text(),
	);
	await p.getByRole("heading", { name: "Sala d’espera" }).waitFor();
	const start = await room();
	assert.equal(start.caps, 2);
	assert.deepEqual(
		start.teams.map((t) => t.name),
		["Equip Groc", "Equip Rosa"],
	);
	assert.equal(start.media, true);
	const outsider = await browser.newContext();
	const unauth = await outsider.request.post(`${base}/api/prova`, {
		headers: { Origin: base },
		data: { op: "switch", role: "cap2" },
	});
	assert.equal(unauth.status(), 403);
	await outsider.close();
	await btn("Comença la partida").click();
	await role("Equip Groc");
	await p.locator(".option").first().click();
	await p.locator("textarea").first().fill("Conservo el text del Groc");
	await p.getByText("Ajudants", { exact: true }).click();
	await role("Ajudant · Equip Groc");
	assert.equal((await room()).role, "ajudant");
	assert.equal(await p.locator("textarea").first().inputValue(), "");
	await p.locator(".option").first().click();
	await p.locator("textarea").first().fill("Proposta de l’ajudant del Groc");
	await btn("Envia una proposta").click();
	await btn("Torna a proposar").waitFor();
	await role("Equip Groc");
	await btn("Proposta A · Proposta de l’ajudant del Groc").waitFor();
	assert.equal(
		await p.locator("textarea").first().inputValue(),
		"Conservo el text del Groc",
	);
	await role("ArrelsLive");
	const projector = await room();
	assert.equal(projector.role, "pantalla");
	assert.ok(
		projector.teams.every((t) => t.values.length === 5 && t.posts.length === 0),
	);
	assert.equal(await p.locator(".tvStats").count(), 2);
	assert.equal(await p.locator(".tvStats meter").count(), 6);
	await fit(360);
	assert.ok(
		await p.evaluate(() => {
			const roles = document
				.querySelector(".testRoles")
				.getBoundingClientRect();
			const live = document
				.querySelector(".television")
				.getBoundingClientRect();
			return roles.bottom <= live.top && live.height > 0;
		}),
	);
	await role("Equip Rosa");
	assert.equal(await p.locator("textarea").first().inputValue(), "");
	await p.locator(".option").first().click();
	await variants();
	await btn("Fes una enquesta").click();
	await p.getByLabel("Opció 1", { exact: true }).fill("Recollida al cau");
	await p.getByLabel("Opció 2", { exact: true }).fill("Fer un segon torn");
	await p.getByLabel("Pregunta de l’enquesta").fill("Quan ens trobem?");
	await btn("Confirma i publica").click();
	await p.getByText(/Rebut pel servidor/).waitFor();
	await p.getByText("Afegeix una secundària", { exact: true }).click();
	await variants();
	await p.getByLabel("Publica un comunicat oficial").check();
	await p
		.getByLabel("Text del comunicat oficial")
		.fill("Aquest és el comunicat del canal Rosa.");
	await btn("Envia la secundària").click();
	await p.getByText(/2 publicacions/).waitFor();
	await role("Equip Groc");
	assert.equal(
		await p.locator("textarea").first().inputValue(),
		"Conservo el text del Groc",
	);
	await fit(360);
	await btn("Foto").press("Enter");
	await p.getByLabel("Tria una foto", { exact: true }).setInputFiles({
		name: "massa-gran.png",
		mimeType: "image/png",
		buffer: Buffer.alloc(5000001),
	});
	await p.getByText("El fitxer supera el límit o és buit.").waitFor();
	await btn("Continua només amb text").click();
	assert.equal(
		await p.getByLabel("El vostre tuit").inputValue(),
		"Conservo el text del Groc",
	);
	await btn("Foto").click();
	await p
		.locator(".upload input[type=file]:not([capture])")
		.setInputFiles({ name: "prova.png", mimeType: "image/png", buffer: photo });
	await p.getByText(/Adjunt validat/).waitFor();
	await variants();
	await p.getByLabel(/Publica com a història/).check();
	await btn("Confirma i publica").click();
	await p.getByText(/Rebut pel servidor/).waitFor();
	await p.getByText("Afegeix una secundària", { exact: true }).click();
	await p
		.getByRole("combobox", { name: "Coautor de la publicació", exact: true })
		.selectOption("1");
	await btn("Foto").click();
	await p
		.locator(".upload input[type=file]:not([capture])")
		.setInputFiles({ name: "mem.png", mimeType: "image/png", buffer: photo });
	await p.getByText(/Adjunt validat/).waitFor();
	await variants();
	await p.getByLabel("Converteix la foto en un mem").check();
	await p.getByLabel("Text sobre la imatge").fill("Quan el cartell canvia");
	await p.getByLabel("Peu de foto").fill("La sorpresa del matí.");
	await btn("Envia la secundària").click();
	await p.getByText(/2 publicacions/).waitFor();
	await role("Equip Rosa");
	await p
		.getByText("Equip Groc us convida a compartir una publicació", {
			exact: true,
		})
		.waitFor();
	await p.locator(".sharedOffer img.socialMedia").waitFor();
	await btn("Accepta la coautoria").click();
	await p.getByText(/Coautoria amb/).waitFor();
	assert.equal((await room()).teams[1].usedSlots, 3);
	await role("Cap 1");
	await btn("Tanca els enviaments").click();
	await role("Equip Groc");
	const handoff = p.getByRole("region", { name: "Pas següent" });
	await handoff.getByText("Publicació rebuda", { exact: true }).waitFor();
	await fit(360);
	await role("Cap 1");
	for (const name of ["Cap 1", "Cap 2"]) {
		if (name === "Cap 2") await role(name);
		for (let i = 0; i < 4; i++)
			await p
				.locator(".grades")
				.getByRole("button", { name: "8", exact: true })
				.click();
	}
	await btn("Resol la ronda").click();
	await role("Equip Groc");
	await p
		.getByRole("navigation", { name: "Seccions d’Arrels Social" })
		.waitFor();
	if (process.env.VIRAL_WALL_CAPTURE)
		await p.screenshot({ path: process.env.VIRAL_WALL_CAPTURE });

	await p
		.getByText("Aquest és el comunicat del canal Rosa.", { exact: true })
		.waitFor();
	await fit(390);
	await fit(360);
	assert.equal(
		await p.getByText("Conservo el text del Groc", { exact: true }).count(),
		0,
	);
	await p.getByText("Filtres i ordre", { exact: true }).click();
	await btn("Per a tu").click();
	await btn("Més recents").click();
	assert.match(
		await p.locator(".socialCard").first().innerText(),
		/La sorpresa del matí/,
	);
	await p
		.locator(".memeOverlay")
		.getByText("Quan el cartell canvia", { exact: true })
		.waitFor();
	const shared = p
		.locator(".socialCard")
		.filter({ hasText: "La sorpresa del matí." });
	assert.equal(await shared.count(), 1);
	await shared.getByText("Equip Groc i Equip Rosa", { exact: true }).waitFor();
	assert.equal(
		await shared.getByRole("button", { name: "M’agrada", exact: true }).count(),
		0,
	);
	const pollBefore = (await room()).teams[1].posts[0].audience.likes;
	const poll = p.locator(".socialCard").filter({ hasText: "Quan ens trobem?" });
	await poll.getByRole("button", { name: "Republica", exact: true }).click();
	await poll
		.getByText(/Republicat per Equip Groc · Autoria original: Equip Rosa/)
		.waitFor();
	assert.equal(await poll.count(), 1);
	await btn("El meu canal").click();
	await poll.getByText("Quan ens trobem?", { exact: true }).waitFor();
	await poll
		.getByRole("button", { name: "Retira la republicació", exact: true })
		.click();
	await poll.waitFor({ state: "detached" });
	assert.equal((await room()).teams[1].posts[0].audience.likes, pollBefore);
	await btn("El meu canal").click();
	await poll.getByRole("button", { name: "Comentaris (0)" }).click();
	await poll.getByLabel("Comentari", { exact: true }).fill("Ens hi sumem!");
	await poll.getByRole("button", { name: "Envia el comentari" }).click();
	await poll.getByRole("button", { name: "Comentaris (1)" }).waitFor();
	await poll.getByRole("button", { name: "M’agrada", exact: true }).click();
	await poll
		.getByRole("button", { name: "M’agrada", exact: true, pressed: true })
		.waitFor();
	await btn("Recollida al cau").click();
	await p.locator(".pollOptions").getByText("1 vot", { exact: true }).waitFor();
	await role("Equip Rosa");
	await btn("Històries").click();
	const history = p
		.locator(".socialCard")
		.filter({ hasText: "Conservo el text del Groc" });
	await history.getByText("Disponible fins al final d’aquesta ronda").waitFor();
	await history.locator("img.socialMedia").waitFor();
	const visible = await room();
	assert.equal(visible.teams[0].posts[0].story, true);
	await role("Cap 1");
	await btn("Ronda següent").click();
	assert.equal((await room()).teams[0].posts.length, 0);
	await role("Equip Groc");
	await p.locator(".option").first().click();
	await btn("Vídeo").click();
	await p.getByLabel("Tria un vídeo", { exact: true }).setInputFiles(clip);
	await p.getByText(/Adjunt validat/).waitFor();
	await p
		.getByLabel("Resum del vídeo")
		.fill("Vídeo sintètic de la segona ronda.");
	await btn("Confirma i publica").click();
	await p.getByText(/Rebut pel servidor/).waitFor();
	await role("Equip Rosa");
	await p.locator(".option").first().click();
	await btn("Text").click();
	await p
		.getByLabel("El vostre tuit")
		.fill("Resposta escrita de la segona ronda.");
	await btn("Confirma i publica").click();
	await p.getByText(/Rebut pel servidor/).waitFor();
	await role("Cap 1");
	await btn("Tanca els enviaments").click();
	for (const name of ["Cap 1", "Cap 2"]) {
		if (name === "Cap 2") await role(name);
		for (let i = 0; i < 2; i++)
			await p
				.locator(".grades")
				.getByRole("button", { name: "8", exact: true })
				.click();
	}
	await btn("Resol la ronda").click();
	await role("Equip Rosa");
	const videoCard = p
		.locator(".socialCard")
		.filter({ hasText: "Vídeo sintètic de la segona ronda." });
	await videoCard.locator(".preview").click();
	await p.waitForFunction(
		() => document.querySelector(".socialCard video")?.readyState >= 2,
	);
	await fit(360);
	await role("Cap 1");
	// The separate projector must receive its own media authorization.
	await btn("Obre el projector").click();
	await btn("Mostra ArrelsLive aquí").click();
	const videoScreen = p.frameLocator('iframe[title="Projector ArrelsLive"]');
	assert.equal(p.context().pages().length, 1);
	await videoScreen.getByRole("heading", { name: "Mur d’Arrels" }).waitFor();
	const reader = `${base}/api/sala?projector=1`;
	const liveRoom = (
		await (
			await p.request.post(reader, {
				headers: { Origin: base },
				data: { op: "sync" },
			})
		).json()
	).room;
	const projectedVideo = liveRoom.teams[0].posts[0].media;
	assert.equal(projectedVideo.kind, "video");
	const read = await p.request.post(reader, {
		headers: {
			Origin: base,
			"x-viral-media": "read",
			"x-file": projectedVideo.id,
			"x-team": "0",
			"x-item": "0",
			"x-access": projectedVideo.access,
			"x-expires": String(projectedVideo.expires),
			"x-thumbnail": "0",
		},
	});
	assert.equal(read.status(), 200);
	assert.equal(read.headers()["content-type"], "video/mp4");
	await p.getByRole("button", { name: "Tanca", exact: true }).click();
	await p.locator(".liveWindow").waitFor({ state: "hidden" });
	await btn("Obre la gala").click();
	await btn("Confirma els premis").click();
	await role("Cap 2");
	await btn("Confirma els premis").click();
	await p.getByRole("heading", { name: "Podi final" }).waitFor();
	assert.equal((await room()).awards.length, 3);
	assert.equal((await room()).code, start.code);
	// The longer room exposes seasonal controls without sharing the first browser session.
	const season = await browser.newPage();
	await season.goto(`${base}/prova`);
	assert.equal(await season.getByLabel("Rondes de prova").inputValue(), "6");
	assert.equal(await season.getByLabel("Equips de prova").inputValue(), "4");
	await season.getByLabel("Caps de prova").selectOption("3");
	await season.getByText("Opcions avançades", { exact: true }).click();
	await season.getByLabel("Minuts de creació", { exact: true }).fill("2");
	await season.getByLabel("Fotos i vídeos activats").uncheck();
	await season.getByLabel("Oferta addicional (%)").fill("100");
	await season
		.getByRole("button", { name: "Crea una sala de prova", exact: true })
		.click();
	await season.getByRole("heading", { name: "Sala d’espera" }).waitFor();
	const api = (page, endpoint = "/api/sala", command = { op: "sync" }) =>
		page.evaluate(
			async ({ endpoint, command }) => {
				const res = await fetch(endpoint, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(command),
				});
				return { status: res.status, ...(await res.json()) };
			},
			{ endpoint, command },
		);
	const get = async (page, endpoint) => (await api(page, endpoint)).room;
	const projected = "/api/sala?projector=1";
	const full = await get(season);
	assert.notEqual(full.code, start.code);
	assert.equal(full.count, 6);
	assert.equal(full.media, false);
	assert.equal(full.teams.length, 4);
	assert.equal(full.practiceRoles.length, 12);
	assert.equal(full.caps, 3);
	await season
		.getByRole("button", { name: "Obre el projector", exact: true })
		.click();
	// Simula el projector extern que rep l'enllaç privat per QR.
	const screen = await browser.newPage();
	const projectionUrl = await season.getByLabel("Enllaç privat").inputValue();
	await season.getByRole("button", { name: "Tanca", exact: true }).click();
	await screen.goto(projectionUrl);
	await screen.setViewportSize({ width: 1366, height: 768 });
	await screen.getByRole("heading", { name: "Sala d’espera" }).waitFor();
	await screen
		.getByText("4/4 equips · 8 connexions de participants", { exact: true })
		.waitFor();
	assert.equal(await screen.locator(".tvStats").count(), 4);
	assert.ok(
		await screen.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	assert.equal((await get(screen, projected)).code, full.code);
	assert.equal((await get(screen, projected)).role, "pantalla");
	assert.ok(
		(await get(screen, projected)).teams.every(
			(t) => t.values.length === 5 && !t.missions,
		),
	);
	assert.equal((await api(screen, projected, { op: "erase" })).status, 403);
	assert.equal((await get(season)).role, "cap");
	await season
		.getByRole("button", { name: "Comença la partida", exact: true })
		.click();
	await season.locator(".clock").waitFor();
	assert.equal(await season.locator(".controlRoom .clock").count(), 1);
	const capNav = season.getByRole("navigation", { name: "Panell dels caps" });
	for (const [label, target] of [
		["Controls", "controls-ronda"],
		["Cua", "review-queue"],
		["Marcador", "marcador"],
	]) {
		await capNav.getByRole("link", { name: new RegExp(label) }).click();
		await season.locator(`#${target}:target`).waitFor();
		assert.ok(
			await season
				.locator(`#${target}`)
				.evaluate(
					(el) =>
						el.getBoundingClientRect().top >=
						document.querySelector(".staffNav").getBoundingClientRect().bottom -
							1,
				),
		);
	}

	await screen.getByRole("heading", { name: "La notícia" }).waitFor();
	const started = await get(season);
	assert.ok(
		started.deadline - started.now > 100000 &&
			started.deadline - started.now <= 120000,
	);
	await season
		.getByRole("navigation", { name: "Canvia de rol" })
		.getByRole("button", { name: "Equip Blau", exact: true })
		.click();
	await season
		.getByRole("group", { name: "Format de la publicació" })
		.getByRole("button", { name: "Foto", exact: true })
		.waitFor();
	const fullTeam = await get(season);
	assert.equal(fullTeam.full, true);
	assert.equal(fullTeam.me, 3);
	assert.ok(fullTeam.box && fullTeam.inventory);
	assert.ok(
		await season
			.getByRole("button", { name: "Foto", exact: true })
			.isDisabled(),
	);
	assert.equal((await get(screen, projected)).role, "pantalla");
	assert.equal(await screen.locator(".tvStats meter").count(), 12);
	assert.equal(await screen.locator(".testRoles").count(), 0);
	await season.setViewportSize({ width: 360, height: 800 });
	assert.equal(await season.locator(".channelApp .topMetrics").count(), 1);
	assert.equal(await season.locator(".dispatch").count(), 1);
	assert.ok(
		await season.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	if (process.env.VIRAL_CHANNEL_CAPTURE)
		await season.screenshot({
			path: process.env.VIRAL_CHANNEL_CAPTURE,
			fullPage: true,
		});
	for (const name of [/Missions/, /Evolució/, /Bústia/]) {
		await season.locator(".channelNav").getByRole("button", { name }).click();
		await season.locator(".channelWindow[open]").waitFor();
		await season.keyboard.press("Escape");
	}
	await season.locator(".option").first().click();
	await season
		.locator("textarea")
		.last()
		.fill("Conservo el text amb la botiga oberta");
	const campaign = fullTeam.box.offers[0];
	assert.ok(campaign?.activitat);
	const inbox = season
		.locator(".channelNav")
		.getByRole("button", { name: /Bústia/ });
	await inbox.click();
	const card = season.locator(".campaignCard").first();
	await card.waitFor();
	assert.ok((await card.innerText()).includes(campaign.activitat));
	assert.ok((await card.innerText()).includes(campaign.encarrec));
	if (process.env.VIRAL_CAMPAIGN_CAPTURE)
		await season.screenshot({ path: process.env.VIRAL_CAMPAIGN_CAPTURE });
	await card.getByText("Tria per a aquesta ronda").click();
	await season.keyboard.press("Escape");
	await season.locator(".sponsorHint button").click();
	assert.equal(
		await season.locator("textarea").last().inputValue(),
		`Conservo el text amb la botiga oberta ${campaign.empresa} #publi`,
	);
	await inbox.click();
	await card.getByText("Desa per a més endavant").click();
	await season.keyboard.press("Escape");
	assert.equal(await season.locator(".sponsorHint").count(), 0);
	await season
		.locator("textarea")
		.last()
		.fill("Conservo el text amb la botiga oberta");
	const tabs = season.context().pages().length;
	await season.getByRole("button", { name: "Botiga", exact: true }).click();
	const store = season.getByRole("dialog", { name: "Botiga Arrels" });
	assert.equal(season.context().pages().length, tabs);
	await store.getByRole("heading", { name: "Botiga Arrels" }).waitFor();
	assert.equal(await store.locator(".shopItems article").count(), 12);
	assert.equal(await store.locator(".shopItems [data-sprite]").count(), 12);
	if (process.env.VIRAL_SHOP_CAPTURE)
		await season.screenshot({
			path: process.env.VIRAL_SHOP_CAPTURE,
			fullPage: true,
		});
	season.once("dialog", (dialog) => dialog.accept());
	await store
		.getByRole("button", { name: "Compra Radar Arrels · 350 €", exact: true })
		.click();
	await store
		.getByText("Compra confirmada · Radar Arrels", { exact: true })
		.waitFor();
	await store.getByRole("button", { name: "Tanca" }).click();
	await store.waitFor({ state: "hidden" });
	await season.getByRole("button", { name: "Botiga", exact: true }).click();
	await store.waitFor();
	await season.keyboard.press("Escape");
	await store.waitFor({ state: "hidden" });
	const bought = await get(season);
	assert.equal(bought.box.balance, fullTeam.box.balance - 350);
	assert.ok(
		bought.box.items.some((x) => x.name === "Radar Arrels" && x.start === 2),
	);
	assert.equal(
		await season.locator("textarea").last().inputValue(),
		"Conservo el text amb la botiga oberta",
	);
	await season
		.getByRole("navigation", { name: "Canvia de rol" })
		.getByRole("button", { name: "Equip Rosa", exact: true })
		.click();
	await season
		.getByRole("navigation", { name: "Canvia de rol" })
		.getByRole("button", { name: "Equip Rosa", exact: true, pressed: true })
		.waitFor();
	assert.equal(await season.locator("#arrels-shop[open]").count(), 0);
	await screen.close();
	await season.goto(`${base}/prova`);
	await season.getByLabel("Equips de prova").selectOption("9");
	await season.getByLabel("Caps de prova").selectOption("4");
	await season
		.getByRole("button", { name: "Crea una sala de prova", exact: true })
		.click();
	await season.getByRole("heading", { name: "Sala d’espera" }).waitFor();
	const largest = await get(season);
	assert.equal(largest.teams.length, 9);
	assert.equal(largest.caps, 4);
	assert.equal(largest.practiceRoles.length, 23);
	assert.notEqual(largest.code, full.code);
	await season
		.getByRole("button", { name: "Obre el projector", exact: true })
		.click();
	await season.setViewportSize({ width: 1500, height: 920 });
	await season.getByRole("button", { name: "Mostra ArrelsLive aquí" }).click();
	const fullScreen = await (
		await season.locator("iframe").elementHandle()
	).contentFrame();
	assert.equal(season.context().pages().length, 1);
	await fullScreen.locator(".tvTeam").nth(8).waitFor();
	assert.equal(await fullScreen.locator(".tvReading strong").count(), 45);
	assert.equal(
		await fullScreen
			.locator('[data-metric="likes"] meter,[data-metric="seguidors"] meter')
			.count(),
		0,
	);
	assert.equal(await fullScreen.locator(".tvStats meter").count(), 27);
	assert.equal(await fullScreen.locator(".tvTeamName .gameAvatar").count(), 9);
	assert.equal(
		await fullScreen
			.locator(
				'.tvMetric[data-metric="diners"],.tvMetric[data-metric="salutMental"],.tvMetric[data-metric="credibilitat"]',
			)
			.count(),
		0,
	);

	assert.ok(
		await fullScreen.evaluate(() => {
			const rows = document.querySelector(".tvTeamRows");
			return (
				rows.scrollHeight <= rows.clientHeight + 1 &&
				document.documentElement.scrollWidth <= innerWidth
			);
		}),
	);
	if (process.env.VIRAL_TV_CAPTURE)
		await season.screenshot({
			path: process.env.VIRAL_TV_CAPTURE,
			animations: "disabled",
		});
	await season.getByRole("button", { name: "Tanca", exact: true }).click();
	await season.close();
	assert.equal((await room()).code, start.code);
	assert.deepEqual(errors, []);
	console.log(
		"Caps, equips, ajudant, ArrelsLive amb barres i controls separats, botiga i projector superposats, text, foto, vídeo, mur, coautoria, vot i gala verificats.",
	);
} finally {
	await browser?.close();
	server.kill();
}
