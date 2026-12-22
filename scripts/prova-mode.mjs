import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import sharp from "sharp";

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
	await role("Equip Rosa");
	assert.equal(await p.locator("textarea").first().inputValue(), "");
	await p.locator(".option").first().click();
	await btn("Fes una enquesta").click();
	await p.getByLabel("Opció 1", { exact: true }).fill("Recollida al cau");
	await p.getByLabel("Opció 2", { exact: true }).fill("Fer un segon torn");
	await p.getByLabel("Pregunta de l’enquesta").fill("Quan ens trobem?");
	await btn("Confirma i publica").click();
	await p.getByText(/Rebut pel servidor/).waitFor();
	await p.getByText("Afegeix una secundària", { exact: true }).click();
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
	await btn("Foto").click();
	const photo = await sharp({
		create: { width: 120, height: 80, channels: 3, background: "#d93455" },
	})
		.png()
		.toBuffer();
	await p
		.locator(".upload input[type=file]:not([capture])")
		.setInputFiles({ name: "prova.png", mimeType: "image/png", buffer: photo });
	await p.getByText(/Adjunt validat/).waitFor();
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
		.getByText("Aquest és el comunicat del canal Rosa.", { exact: true })
		.waitFor();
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
		.getByText(/Republicat per Equip Groc · autoria de Equip Rosa/)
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
	p.once("dialog", (dialog) => dialog.accept());
	await btn("Tanca els enviaments").click();
	await btn("Resol la ronda").click();
	await btn("Obre la gala").click();
	await btn("Confirma els premis").click();
	await role("Cap 2");
	await btn("Confirma els premis").click();
	await p.getByRole("heading", { name: "Podi final" }).waitFor();
	assert.equal((await room()).awards.length, 3);
	assert.equal((await room()).code, start.code);
	assert.deepEqual(errors, []);
	console.log(
		"Quatre rols, esborrany separat, foto, història, mem, comunicat, ordre del mur, coautoria, republicació, vot i gala verificats.",
	);
} finally {
	await browser?.close();
	server.kill();
}
