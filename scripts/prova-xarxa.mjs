import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const dir = mkdtempSync(join(tmpdir(), "viral-test-"));
const social = process.argv.includes("--social");
const files = join(dir, "media");
const clip = join(dir, "clip.mp4"),
	photo = join(dir, "foto.png");
if (social) {
	const ff = spawnSync("ffmpeg", [
		"-v",
		"error",
		"-f",
		"lavfi",
		"-i",
		"testsrc2=size=480x320:rate=25",
		"-t",
		"2",
		"-c:v",
		"libx264",
		"-metadata",
		"location=+41.1234+002.1234/",
		clip,
	]);
	assert.equal(ff.status, 0);
	await sharp(
		Buffer.from(
			'<svg xmlns="http://www.w3.org/2000/svg" width="720" height="460"><rect width="720" height="460" fill="#ffc888"/><circle cx="550" cy="128" r="85" fill="#fff3ba"/><path d="M0 220L135 86L242 203L400 65L720 355V460H0" fill="#aa6653"/><path d="M0 140Q375 380 720 160V460H0" fill="#135445"/><path d="M0 305Q360 217 720 368V460H0" fill="#83ad69"/><path d="M135 365L246 173L357 365Z" fill="#ffca47"/><path d="M246 173L465 211L552 354L357 365Z" fill="#de4e34"/><path d="M183 365L246 228L300 365Z" fill="#593b34"/><path d="M246 173V97L314 118L246 140" fill="#b62544" stroke="#27212f" stroke-width="5"/></svg>',
		),
	)
		.png()
		.toFile(photo);
}
const key = randomUUID();
const base = "http://127.0.0.1:3107";
const server = spawn(
	process.execPath,
	["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3107"],
	{
		stdio: "inherit",
		env: {
			...process.env,
			VIRAL_DATABASE_URL: "",
			VIRAL_HOST_KEY: key,
			VIRAL_DATA_DIR: dir,
			VIRAL_MEDIA_DIR: files,
			NEXT_TELEMETRY_DISABLED: "1",
		},
	},
);
const browser = await chromium.launch({ chromiumSandbox: true });
const errors = [];
async function page(hash = "", width = 360) {
	const p = await browser.newPage({ viewport: { width, height: 800 } });
	p.setDefaultTimeout(9000);
	p.on("pageerror", (e) => errors.push(e.message));
	await p.goto(`${base}/sala${hash}`);
	await p.locator("h1").waitFor();
	return p;
}
const btn = (p, name) => p.getByRole("button", { name, exact: true }).click();
const api = (p, data = {}) =>
	p.evaluate(
		async (body) =>
			(
				await fetch("/api/sala", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(body),
				})
			).json(),
		{ op: "sync", id: randomUUID(), ...data },
	);
const sync = async (p) => {
	await btn(p, "Actualitza");
	await delay(100);
};
const get = async (p) => (await api(p)).room;
const cmd = async (p, op, fields = {}) => {
	const v = await get(p);
	return api(p, { op, epoch: v.epoch, round: v.round, ...fields });
};
const check = async (p) =>
	assert.equal(
		await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
		true,
		await p.locator("h1").innerText(),
	);
async function joinPrivate(hash, name, width) {
	const p = await page(hash, width);
	await p.getByLabel("Àlies fictici").fill(name);
	await btn(p, "Accepta la invitació");
	await p.getByText("Sala d’espera", { exact: true }).waitFor();
	return p;
}
const read = async (p, m, target) =>
	p.evaluate(
		async ({ m, target }) =>
			(
				await fetch("/api/sala", {
					method: "POST",
					headers: {
						"x-viral-media": "read",
						"x-file": m.id,
						"x-team": String(target),
						"x-item": "0",
						"x-access": m.access,
						"x-expires": String(m.expires),
					},
				})
			).status,
		{ m, target },
	);
let host;
try {
	for (let i = 0; i < 60; i++) {
		if (await fetch(base).catch(() => null)) break;
		await delay(150);
	}
	host = await page();
	assert.equal(
		(
			await host.request.post(`${base}/api/prova`, {
				headers: { Origin: base },
				data: { op: "create", count: 3 },
			})
		).status(),
		404,
	);
	assert.equal(
		await host.getByRole("navigation", { name: "Canvia de rol" }).count(),
		0,
	);
	await btn(host, "Soc cap");
	await host.getByLabel("Clau d’organització").fill(key);
	await host.locator("select").selectOption("3");
	await host.getByLabel("Àlies fictici").fill("Cap blau");

	await btn(host, "Partida ràpida");
	await host.getByText("Sala d’espera", { exact: true }).waitFor();
	const { code } = await get(host);
	await btn(host, "Convida un cap");
	const hash = new URL(await host.getByLabel("Enllaç privat").inputValue())
		.hash;
	await btn(host, "Tanca");
	const cap = await joinPrivate(hash, "Cap verd", 390);
	const other = await page();
	assert.ok(
		(
			await api(other, {
				op: "enter",
				code,
				ticket: hash.split(".")[1],
				name: "Repetit",
			})
		).error,
	);
	const foreign = (
		await api(other, { op: "create", key, name: "Altre", count: 2 })
	).room;
	assert.notEqual(foreign.code, code);
	assert.ok((await api(other, { op: "sync", code })).error);
	const projection = await cmd(host, "invite", { choice: "pantalla" });
	const screen = await joinPrivate(
		`#${code}.${projection.invite}`,
		"Projector",
		1366,
	);
	await screen.setViewportSize({ width: 1366, height: 768 });
	const teams = await Promise.all(
		[0, 1, 2, 3].map(async (i) => {
			const p = await page();
			await p.getByLabel("Codi de sala").fill(code);
			await p.getByLabel("Nom de l’equip").fill(`Canal ${i}`);
			await btn(p, "Muntanya");
			await btn(p, "Crea equip");
			await p.getByText("Sala d’espera", { exact: true }).waitFor();
			return p;
		}),
	);
	await sync(host);
	await check(host);
	if (process.env.VIRAL_PREVIEW)
		await host.screenshot({
			path: join(process.env.VIRAL_PREVIEW, "sala.png"),
			fullPage: true,
		});
	await screen.locator(".tvStats").nth(3).waitFor();
	assert.equal(await screen.locator(".tvChange").count(), 0);
	await check(screen);
	const helper = await cmd(teams[0], "invite", { choice: "ajudant" });
	const aux = await joinPrivate(`#${code}.${helper.invite}`, "Suport", 360);
	await btn(host, "Comença la partida");
	await host.getByText("Tanca els enviaments").waitFor();
	await host.locator(".opsTime").waitFor();
	assert.equal(await host.locator(".topMetrics article").count(), 4);
	assert.equal(
		await host.locator('.topMetrics [data-stat="diners"]').count(),
		0,
	);
	if (social) {
		await teams[0].locator(".composerMedia").waitFor();
		await btn(teams[0], "Demana activar adjunts");
		await host
			.locator(".mediaSetup summary")
			.filter({ hasText: /1 pendent/ })
			.waitFor();
		await host.locator(".mediaSetup summary").click();
		await host.getByLabel("Tenim les autoritzacions del cau.").check();
		await btn(host, "Permet adjunts");
		await host.getByText("Fotos i vídeos activats", { exact: true }).waitFor();
		await teams[0].locator(".composerMedia").waitFor();
		await teams[0].locator(".composerMedia").focus();
		await teams[0].locator(".composerMedia:focus").waitFor();
		await teams[0].locator(".profileDesk summary").click();
		await teams[0]
			.getByLabel("Foto de perfil", { exact: true })
			.setInputFiles(photo);
		await teams[0]
			.getByText("Foto de perfil actualitzada.", { exact: true })
			.waitFor();
		const picture = (await get(teams[0])).teams[(await get(teams[0])).me].photo;
		assert.match(picture, /^data:image\/jpeg;base64,/);
		assert.ok(!(await get(other)).teams.some((team) => team.photo === picture));
		await teams[0].locator(".profileDesk summary").click();
	}

	await btn(host, "Veure equips");
	assert.ok(await host.locator("#team-list:focus").count());
	await screen.locator(".roundRail").waitFor();
	assert.equal(await screen.locator(".roundRail i[data-lit=true]").count(), 1);
	assert.deepEqual(
		await screen
			.locator(".tvStats")
			.evaluateAll((rows) => rows.map((row) => row.children.length)),
		[5, 5, 5, 5],
	);
	assert.equal(await screen.locator(".osDesk,.opsGuide,.osDock").count(), 0);
	if (process.env.VIRAL_PREVIEW) {
		await host.evaluate(() => window.scrollTo(0, 0));
		await host.screenshot({
			path: join(process.env.VIRAL_PREVIEW, "caps10.png"),
		});
		await screen.screenshot({
			path: join(process.env.VIRAL_PREVIEW, "tv10.png"),
		});
	}
	for (const player of [teams[0], aux]) {
		await player.locator(".channelNav").waitFor();
		assert.equal(await player.locator(".topMetrics meter").count(), 4);
		assert.ok(await player.locator('.topMetrics [data-stat="diners"]').count());
		await player.locator('[data-icon="missions"]').click();
		await player.locator('[data-app="missions"][open]').waitFor();
		await player
			.getByRole("dialog", { name: "Missions" })
			.getByRole("button", { name: "Tanca" })
			.click();
		await player.locator('[data-icon="create"]').click();
		await player.locator('[data-app="create"]:focus').waitFor();
		await check(player);
	}
	assert.ok((await cmd(screen, "pause")).error);
	assert.ok(
		(await cmd(teams[0], "resolve", { role: "cap", score: 999 })).error,
	);
	await btn(host, "Pausa");
	await host.getByText("Reprèn", { exact: true }).waitFor();
	assert.ok(
		(await cmd(teams[0], "send", { version: 0, body: "Pausa", choice: "A" }))
			.error,
	);
	await btn(host, "Reprèn");
	await host.getByText("Pausa", { exact: true }).waitFor();
	assert.ok(
		(await cmd(aux, "send", { version: 0, body: "Fals", choice: "A" })).error,
	);
	await cmd(aux, "suggest", { version: 0, body: "Privat", choice: "A" });
	assert.equal((await get(teams[0])).suggestions[0].body, "Privat");
	console.log("Sala, rols, QR, aïllament i pausa correctes");
	for (let j = 0; j < 3; j++) {
		const previousBoard = await get(screen);
		let initialAnimations = 0;
		assert.equal(previousBoard.changeRound, j);
		if (j > 0)
			assert.ok(
				previousBoard.teams.some((t) => t.values.some((x) => x.diff !== 0)),
			);
		let release;
		const held = new Promise((resolve) => {
			release = resolve;
		});
		await Promise.all(
			teams.map(async (p, i) => {
				await sync(p);
				await p.locator("textarea").first().waitFor();
				await p.locator(".option").first().click();
				if (!social && j === 0 && i === 0) {
					await p.getByText("Altres formats", { exact: true }).click();
					await btn(p, "Fes una enquesta");
					await p
						.getByLabel("Opció 1", { exact: true })
						.fill("Respectar el preu");
					await p
						.getByLabel("Opció 2", { exact: true })
						.fill("Oferir una alternativa");
				}
				const text =
					social && !j && i === 2
						? "Ens hem equivocat amb el cartell. Demà portem l’esmorzar per a tothom!"
						: `Resposta privada ${j} ${i}`;
				await p.locator("textarea").first().fill(text);
				if (!j && !i) {
					await p.context().setOffline(true);
					await sync(p);
					await p.getByText(/Sense connexió · Comprova/).waitFor();
					await p.context().setOffline(false);
					await p.reload();
					assert.equal(await p.locator("textarea").first().inputValue(), text);
				}
				if (!j && i === 1) {
					const status = await p.evaluate(
						async () =>
							(
								await fetch("/api/sala", {
									method: "POST",
									headers: {
										"x-viral-media": "begin",
										"x-kind": "video",
										"x-total": "15000001",
										"x-item": "0",
										"x-version": "0",
										"x-round": "0",
									},
								})
							).status,
					);
					assert.equal(status, 403);
					await btn(p, "Escriu un guió o una descripció");
					await p
						.locator("textarea")
						.first()
						.fill(text + ".".repeat(300));
				}
				if (social && j === 1 && i === 2) {
					await p.route("**/api/sala", async (route) => {
						if (route.request().headers()["x-viral-media"] === "finish")
							await held;
						await route.continue();
					});
					await btn(p, "Vídeo");
					await p
						.locator('.upload input[type=file][capture="environment"]')
						.setInputFiles(clip);
					await btn(p, "Confirma durant la càrrega");
					await p.getByText(/Enviament confirmat/).waitFor();
					return;
				}
				if (social && !j && i !== 1) {
					await btn(p, i === 2 ? "Foto" : "Vídeo");
					if (i === 3) {
						await p
							.locator(".upload input[type=file]:not([capture])")
							.setInputFiles({
								name: "fals.mp4",
								mimeType: "video/mp4",
								buffer: Buffer.from("no és un vídeo"),
							});
						await p.getByText(/Cal un vídeo MP4/).waitFor();
						await btn(p, "Continua només amb text");
						assert.equal(
							await p.locator("textarea").first().inputValue(),
							text,
						);
					} else {
						let cut = false;
						if (i === 0)
							await p.route("**/api/sala", (route) => {
								if (
									!cut &&
									route.request().headers()["x-viral-media"] === "finish"
								) {
									cut = true;
									return route.abort();
								}
								return route.continue();
							});
						await p
							.locator(".upload input[type=file]:not([capture])")
							.setInputFiles(i === 2 ? photo : clip);
						if (i === 0) {
							await p.getByText(/Càrrega interrompuda/).waitFor();
							await btn(p, "Reprèn la càrrega");
						}
						await p.getByText(/Adjunt validat/).waitFor({ timeout: 20000 });
						if (i === 2) {
							await p.getByText("Altres formats", { exact: true }).click();
							await p.getByLabel(/Publica com a història/).check();
						}
					}
				}
				await check(p);
				const attempts = [];
				if (j === 2 && !i) {
					await p.route("**/api/sala", async (route) => {
						const req = route.request();
						if (
							req.headers()["content-type"] === "application/json" &&
							req.postDataJSON().op === "send"
						) {
							attempts.push(req.postDataJSON().id);
							if (attempts.length === 1) {
								const first = await route.fetch();
								assert.equal(first.status(), 200);
								return route.abort();
							}
						}
						return route.continue();
					});
				}
				await btn(p, "Confirma i publica");
				await p.getByText(/Rebut pel servidor/).waitFor();
				if (j === 2 && !i) {
					assert.equal(attempts.length, 2);
					assert.equal(attempts[0], attempts[1]);
					const state = await get(p);
					assert.equal(state.teams[state.me].posts.length, 1);
					console.log("Rebut perdut i recuperat sense duplicar la peça");
				}
			}),
		);
		const one = await get(teams[0]);
		if (social && !j) {
			const m = one.teams[one.me].posts[0].media;
			assert.equal(m.kind, "video");
			assert.equal(await read(teams[0], m, one.me), 200);
			assert.equal(await read(teams[1], m, one.me), 403);
			assert.equal(await read(screen, m, one.me), 403);
			assert.equal(await read(other, m, one.me), 403);
			assert.equal(await read(teams[0], { ...m, expires: 1 }, one.me), 403);
			assert.ok(!existsSync(join(files, m.id, "original")));
			const probe = spawnSync("ffprobe", [
				"-v",
				"error",
				"-show_format",
				join(files, m.id, "clean"),
			]);
			assert.equal(probe.status, 0);
			assert.ok(!probe.stdout.toString().includes("41.1234"));
			console.log(
				"Adjunt privat, represa, alternativa escrita i metadades correctes",
			);
		}
		assert.ok(!JSON.stringify(one).includes(`Resposta privada ${j} 1`));
		assert.ok(!JSON.stringify(await get(screen)).includes("Resposta privada"));
		assert.ok(
			(await cmd(teams[0], "send", { version: 0, body: "Dup", choice: "C" }))
				.error,
		);
		if (!j) {
			const transfer = await cmd(host, "invite", {
				choice: "principal",
				target: one.me,
			});
			const old = teams[0];
			teams[0] = await page();
			const result = await api(teams[0], {
				op: "enter",
				code,
				ticket: transfer.invite,
			});
			assert.equal(result.room.teams[one.me].posts.length, 1);
			assert.equal(await get(old), null);
			await teams[0].reload();
		}
		await sync(host);
		if (social && j === 1) host.once("dialog", (d) => d.accept());
		await btn(host, "Tanca els enviaments");
		await host.getByText("Resol la ronda").waitFor();
		if (social && j === 1) {
			const v = await get(host);
			assert.equal(v.transfers, 1);
			assert.equal(v.ready, false);
			assert.ok(
				(
					await cmd(teams[2], "send", {
						version: 0,
						body: "Canvi tardà",
						choice: "A",
					})
				).error,
			);
			release();
			await teams[2]
				.getByText(/Publicació rebuda amb l’adjunt/)
				.waitFor({ timeout: 20000 });
			const state = await get(teams[2]);
			assert.equal(state.teams[state.me].posts[0].body, "Resposta privada 1 2");
			assert.equal(state.teams[state.me].posts[0].media.kind, "video");
			console.log(
				"Vídeo confirmat abans del tancament i validat durant el marge",
			);
		}
		assert.ok((await cmd(host, "resolve")).error);
		await Promise.all(
			[host, cap].map(async (p, k) => {
				await sync(p);
				for (let z = 0; z < 4; z++) {
					await p
						.getByText(`Per valorar · ${4 - z}`, { exact: true })
						.waitFor();
					if (!j && !z) {
						await p.getByText("Etiquetes opcionals · 0/3").click();
						await btn(p, "Divertit");
						await p.getByText("Etiquetes opcionals · 1/3").waitFor();
					}
					await btn(p, k ? "9" : "6");
				}
			}),
		);
		if (j === 1) {
			await host
				.getByText(/Corregeix la teva nota/)
				.first()
				.click();
			await host.getByLabel("Nova nota").first().selectOption("8");
			await host
				.getByText(/Corregeix la teva nota · Peça 1 · 8/)
				.first()
				.waitFor();
			assert.equal((await get(cap)).teams[0].posts[0].myGrade, 9);
			assert.equal((await get(screen)).teams[0].posts.length, 0);
		}
		if (!j)
			await cmd(host, "missions", { target: one.me, version: 0, ids: [0] });
		const v = await get(host);
		assert.equal(v.ready, true);
		if (!j) {
			await teams[1].emulateMedia({ reducedMotion: "reduce" });
			for (const client of [screen, host, teams[0], teams[1]]) {
				const trackBalance = () => {
					const animate = Element.prototype.animate;
					window.balanceAnimations = [];
					Element.prototype.animate = function (frames, options) {
						const motion = animate.call(this, frames, options);
						if (motion.id === "balanc-ronda") {
							window.balanceAnimations.push({
								from: parseFloat(frames[0].width ?? frames[0].backgroundSize),
								to: parseFloat(frames[1].width ?? frames[1].backgroundSize),
							});
						}
						return motion;
					};
				};
				await client.addInitScript(trackBalance);
				await client.evaluate(trackBalance);
			}
		}
		const action = { op: "resolve", round: j, epoch: v.epoch };
		const results = await Promise.all([api(host, action), api(cap, action)]);
		assert.equal(results.filter((x) => x.room?.phase === "mur").length, 1);
		if (!social && j === 0) {
			await btn(teams[1], "Respectar el preu");
			await teams[1]
				.locator(".pollOptions")
				.getByText("1 vot", { exact: true })
				.waitFor();
			await btn(teams[1], "Oferir una alternativa");
			await teams[1]
				.locator(".pollOptions")
				.getByRole("button", { name: "Oferir una alternativa", pressed: true })
				.waitFor();
		}
		await screen.locator(".television").waitFor();
		await screen.getByRole("heading", { name: "Mur d’Arrels" }).waitFor();
		await screen.locator(".tvChange").nth(19).waitFor();
		if (!j) {
			for (const client of [screen, host, teams[0], teams[1]]) {
				await client
					.locator(
						client === screen
							? ".tvMetric meter[data-from]"
							: ".topMetrics .statFill[data-from]",
					)
					.first()
					.waitFor();
				const motions = await client.evaluate(() => window.balanceAnimations);
				if (client === teams[1]) assert.equal(motions.length, 0);
				else {
					assert.ok(motions.length > 0);
					if (client === screen) {
						initialAnimations = motions.length;
						assert.ok(motions.some((m) => m.from < m.to));
						assert.ok(motions.some((m) => m.from > m.to));
					}
				}
			}
		}
		assert.ok(
			await screen.locator(".tvReading").evaluateAll((rows) =>
				rows.every((row) => {
					const [total, delta] = row.children;
					return (
						row.scrollWidth <= row.clientWidth + 1 &&
						total.getBoundingClientRect().bottom + 1 <=
							delta.getBoundingClientRect().top
					);
				}),
			),
		);
		const board = await get(screen);
		assert.equal(board.changeRound, j + 1);
		for (const [k, team] of board.teams.entries()) {
			const row = screen.locator(".tvTeam").filter({ hasText: team.name });
			for (const metric of team.values) {
				const old = previousBoard.teams[k].values.find(
					(x) => x.key === metric.key,
				);
				assert.equal(metric.diff, metric.value - old.value);
				const badge = row.locator(`[data-metric="${metric.key}"] .tvChange`);
				assert.equal(
					await badge.getAttribute("data-direction"),
					String(Math.sign(metric.diff)),
				);
			}
		}
		if (process.env.VIRAL_PREVIEW)
			await screen.screenshot({
				path: join(process.env.VIRAL_PREVIEW, `balanc-${j + 1}.png`),
				animations: "disabled",
			});

		assert.equal(
			await screen
				.locator(".stats small")
				.filter({ hasText: "Diners" })
				.count(),
			0,
		);
		if (!j) {
			await sync(host);
			await host.getByText("Comandament d’ArrelsLive", { exact: true }).click();
			await btn(host, "Pausa la projecció");
			await screen.getByText("Projecció en pausa").waitFor();
			await btn(host, "Tapa la pantalla");
			await screen.locator(".interlude").waitFor();
			await btn(host, "Classificació");
			await screen.getByText("Obrim el debat").waitFor();
			await btn(host, "Reinicia la cua");
			const state = await get(host);
			const target = social
				? state.playlist.findIndex(
						(x) => state.teams[x.target].posts[0].media?.kind === "foto",
					)
				: 1;
			assert.ok(target >= 0);
			for (let n = 0; n < target; n++) await btn(host, "Següent peça");
			await screen
				.locator(".tvFocus")
				.getByText(state.teams[state.playlist[target].target].name, {
					exact: true,
				})
				.waitFor();
			if (social) await screen.locator("img.onScreen").waitFor();
			assert.equal(
				await screen.evaluate(
					() => document.documentElement.scrollHeight <= innerHeight + 1,
				),
				true,
			);
			console.log(
				"Etiquetes, pausa, cortina, classificació i selecció de peça correctes",
			);
		}
		if (!j && social && process.env.VIRAL_PREVIEW)
			await screen.screenshot({
				path: join(process.env.VIRAL_PREVIEW, "arrelslive.png"),
				fullPage: true,
			});
		if (!j) {
			if (social) {
				await btn(host, "Reinicia la cua");
				const snapshot = await get(host);
				const video = snapshot.playlist.findIndex(
					(x) => snapshot.teams[x.target].posts[0].media?.kind === "video",
				);
				assert.ok(video >= 0);
				for (let n = 0; n < video; n++) await btn(host, "Següent peça");
				await screen.locator("video.onScreen").waitFor();
				const control = host.locator(".desk input[type=range]");
				await control.focus();
				await control.press("Home");
				await control.press("Enter");
				await screen.waitForFunction(() => {
					const v = document.querySelector("video.onScreen");
					return v?.paused && v.muted && v.volume === 0;
				});
				await btn(host, "Activa el so");
				await screen.waitForFunction(
					() => document.querySelector("video.onScreen")?.muted === false,
				);
				await btn(host, "Silencia");
				console.log("Vídeo projectat, volum i silenci correctes");
			}
			await btn(host, "Reprèn la projecció");
			await screen.getByText("● EN DIRECTE").waitFor();
		}
		assert.ok((await screen.locator(".live").boundingBox()).width > 1000);
		const pub = await get(screen);
		assert.equal(pub.teams[0].values.length, 5);
		assert.equal(pub.teams[0].posts.length, 1);
		assert.ok(pub.debate);
		assert.equal(pub.teams[0].explanations.length, 5);
		assert.ok(pub.teams[0].posts[0].audience.text);
		assert.equal(pub.nominations, undefined);
		assert.equal(pub.categories, undefined);
		const own = await get(teams[1]);
		assert.equal(own.teams[own.me].explanations.length, 8);
		if (!j) {
			const p = teams[1];
			await sync(p);
			await p.getByRole("heading", { name: "Arrels Social" }).waitFor();
			const radio = p
				.locator(".voiceNote")
				.filter({ hasText: "Ens escriu una oient" });
			await radio
				.getByRole("button", {
					name: "M’agrada de @radiomosqueto",
					exact: true,
				})
				.click();
			await radio
				.getByRole("button", {
					name: "M’agrada de @radiomosqueto",
					exact: true,
					pressed: true,
				})
				.waitFor();
			await radio.getByText("Respostes (0)").click();
			await radio
				.getByLabel("Resposta a @radiomosqueto")
				.fill("El tiquet arribarà amb l’esmorzar.");
			await radio
				.getByRole("button", { name: "Respon a @radiomosqueto", exact: true })
				.click();
			await radio.getByText("El tiquet arribarà amb l’esmorzar.").waitFor();
			await radio
				.getByRole("button", { name: "Avisa els caps del missatge" })
				.click();
			await sync(host);
			const desk = host.locator(".studio");
			await desk.locator("summary").first().click();
			await desk.getByLabel("Interpreta un compte").selectOption("causoca");
			await desk.getByRole("button", { name: "Assumeix el control" }).click();
			await desk
				.getByLabel("Text públic de @causoca")
				.fill("Des del cau també hem revisat el cartell.");
			await desk
				.getByRole("button", { name: "Publica com a @causoca" })
				.click();
			await desk
				.getByRole("button", { name: "Torna al mode automàtic" })
				.click();
			await p.getByText("Des del cau també hem revisat el cartell.").waitFor();
			assert.equal((await get(screen)).voices, undefined);
			assert.equal(
				(await get(p)).voices.roster.some((x) => x.control),
				false,
			);
			if (social && process.env.VIRAL_PREVIEW)
				await p.screenshot({
					path: join(process.env.VIRAL_PREVIEW, "veus.png"),
				});
			const note = host
				.locator(".voiceNote")
				.filter({ hasText: "Des del cau també hem revisat el cartell." });
			await note.getByRole("button", { name: "Retira el missatge" }).click();
			await p
				.getByText("Des del cau també hem revisat el cartell.")
				.waitFor({ state: "detached" });
			console.log(
				"Veus, reaccions, resposta, avís, control manual i retirada correctes",
			);
		}
		if (social && !j) {
			const p = teams[1];
			await sync(p);
			await p.getByRole("heading", { name: "Arrels Social" }).waitFor();
			await p.getByText("Filtres i ordre", { exact: true }).click();
			await btn(p, "ArrelsTok");
			await p.locator(".socialCard .preview").first().click();
			await p.waitForFunction(
				() => document.querySelector("video")?.readyState >= 2,
			);
			await check(p);
			const card = p.locator(".socialCard").first();
			await card.getByText("Comentaris (0)").click();
			await card.getByText("Plantilles", { exact: true }).click();
			await card.locator("select").selectOption({ label: "Ens hi sumem!" });
			await card.getByText("Envia el comentari").click();
			await card.getByText("Ens hi sumem!", { exact: false }).first().waitFor();
			await card
				.getByLabel("Comentari", { exact: true })
				.fill("Comentari de prova");
			await card.getByText("Envia el comentari").click();
			await card.getByText("Comentaris (2)").waitFor();
			const args = { target: one.me, item: 0, version: 0 };
			await cmd(p, "react", { ...args, grade: 1 });
			await cmd(p, "react", { ...args, grade: 5 });
			const post = (await get(host)).teams[one.me].posts[0];
			assert.equal(
				post.totals.reduce((a, b) => a + b),
				1,
			);
			assert.equal(post.comments.length, 2);
			assert.equal(
				(await get(screen)).teams[one.me].posts[0].comments.length,
				0,
			);
			await cmd(p, "flagComment", { ...args, comment: 1 });
			assert.equal(
				(await get(host)).teams[one.me].posts[0].comments[1].reported,
				true,
			);
			await cmd(host, "hideComment", { ...args, comment: 1 });
			assert.equal((await get(p)).teams[one.me].posts[0].comments.length, 1);
			await btn(p, "ArrelsGram");
			await p
				.getByText("Encara no hi ha publicacions en aquesta secció.")
				.waitFor();
			await btn(p, "Històries");
			await p.waitForFunction(
				() =>
					document.querySelector(".socialCard img.socialMedia")?.naturalWidth >
					0,
			);
			await btn(p, "Inici");
			if (process.env.VIRAL_PREVIEW)
				await p.screenshot({
					path: join(process.env.VIRAL_PREVIEW, "social.png"),
					fullPage: true,
				});
			console.log(
				"Reproducció, filtres, reaccions i moderació de comentaris correctes",
			);
		}
		await cmd(host, "hide", { target: one.me, item: 0, version: 0 });
		if (social && !j)
			assert.equal(
				await read(screen, pub.teams[one.me].posts[0].media, one.me),
				403,
			);
		assert.equal((await get(screen)).teams[one.me].posts.length, 0);
		// El mòbil ha de rebre el balanç abans de provar-ne la recàrrega.
		await teams[0].getByRole("heading", { name: "Arrels Social" }).waitFor();
		await teams[0].reload();
		await teams[0].getByRole("heading", { name: "Arrels Social" }).waitFor();
		assert.equal(
			await teams[0].evaluate(() => window.balanceAnimations.length),
			0,
		);
		assert.deepEqual(
			(await get(teams[0])).teams[one.me].values,
			(await get(host)).teams[one.me].values,
		);
		await sync(host);
		const storyRoom = social && j === 0 ? await get(teams[1]) : undefined;
		const storyTeam = storyRoom?.teams.findIndex((t) => t.posts[0]?.story);
		if (storyRoom) {
			assert.ok(storyTeam >= 0);
			await btn(teams[1], "Històries");
			await teams[1]
				.getByText("Disponible fins al final d’aquesta ronda", { exact: true })
				.waitFor();
			assert.equal(
				await read(
					teams[1],
					storyRoom.teams[storyTeam].posts[0].media,
					storyTeam,
				),
				200,
			);
		}
		if (!j) {
			assert.equal(
				await screen.evaluate(() => window.balanceAnimations.length),
				initialAnimations,
			);
		}
		await btn(host, j === 2 ? "Obre la gala" : "Ronda següent");
		if (storyRoom) {
			const old = storyRoom.teams[storyTeam].posts[0].media;
			assert.equal(await read(teams[1], old, storyTeam), 403);
			const next = await get(teams[1]);
			assert.equal(
				next.teams[storyTeam].values.find((x) => x.key === "likes").value,
				storyRoom.teams[storyTeam].values.find((x) => x.key === "likes").value,
			);
			assert.ok(!next.teams.some((t) => t.posts.some((p) => p.story)));
			const who = (await get(teams[0])).me;
			const owner = (await get(host)).teams[who];
			await btn(host, `Retira la foto de ${owner.name}`);
			assert.equal((await get(teams[0])).teams[who].photo, undefined);
			console.log(
				"Història caducada amb puntuació conservada i foto de perfil retirada",
			);
		}
		console.log("Ronda", j + 1, "correcta");
	}
	for (const p of [host, cap]) {
		await sync(p);
		await p.locator(".shortlist").first().waitFor();
		assert.equal(await p.locator(".shortlist").count(), 3);
		await btn(p, "Confirma els premis");
	}
	const gala = await get(host);
	if (gala.phase === "vot") {
		for (const player of teams) {
			const state = await get(player);
			if (state.vote?.length) {
				const target = state.vote[0];
				await sync(player);
				await btn(player, `Vota ${state.teams[target].name}`);
			}
		}
	}

	await sync(teams[0]);
	await teams[0].getByRole("heading", { name: "Podi final" }).waitFor();
	assert.ok((await get(screen)).winners.length >= 1);
	await screen.locator(".prize").waitFor();
	await sync(host);
	await host.getByText("Debat final dels caps").click();
	assert.equal((await get(host)).debrief.length, 3);
	assert.equal((await get(screen)).debrief, undefined);
	await cmd(host, "remote", {
		choice: "board",
		remoteRev: (await get(host)).remote.rev,
	});
	await screen.locator(".podium").waitFor();

	if (social) assert.ok(readdirSync(files).length >= 2);
	assert.equal((await cmd(host, "erase")).cleaned, true);
	if (social) assert.deepEqual(readdirSync(files), []);
	assert.equal(await get(teams[0]), null);
	assert.equal((await get(other)).code, foreign.code);
	assert.deepEqual(errors, []);
	console.log("Gala, podi i esborrament correctes");
} catch (e) {
	console.error(e);
	if (host)
		console.error((await host.locator("body").innerText()).slice(0, 350));
	throw e;
} finally {
	await browser.close();
	server.kill();
	await delay(600);
	rmSync(dir, { recursive: true, force: true });
}
