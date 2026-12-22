import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({ chromiumSandbox: true });
try {
	for (const width of [360, 390, 1366]) {
		const p = await browser.newPage({ viewport: { width, height: 800 } });
		p.setDefaultTimeout(4000);
		const errors = [];
		p.on("pageerror", (e) => errors.push(e.message));
		const check = async () =>
			assert.ok(
				await p.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
				await p.locator("h1").innerText(),
			);
		const click = async () => {
			await check();
			await p.locator("main .cta").click();
		};
		const button = (name) =>
			p.getByRole("button", { name, exact: true }).click();
		const saved = () =>
			p.evaluate(() =>
				JSON.parse(localStorage.getItem("viral:partida-local:1")),
			);
		const local = process.argv.includes("--html");
		if (local) await p.context().setOffline(true);
		await p.goto(
			local
				? pathToFileURL("VIRAL.html").href
				: `http://127.0.0.1:${Number(process.env.VIRAL_TEST_PORT || 3000)}`,
		);
		await p.locator(".setup").waitFor();
		if (width === 360) await p.emulateMedia({ reducedMotion: "reduce" });
		await button("Prova una ronda");
		const trial = p.locator(".practice");
		assert.ok(await trial.locator(".trialNext").isDisabled());
		await trial
			.locator(".trialChoice")
			.nth(width === 390 ? 1 : 0)
			.press("Enter");
		await button("Continua");
		await trial.locator("textarea").fill("Pràctica sense publicar");
		await button("Veure el resultat");
		await trial.getByText("Pràctica sense publicar", { exact: true }).waitFor();
		await button("Enrere");
		assert.equal(
			await trial.locator("textarea").inputValue(),
			"Pràctica sense publicar",
		);
		await p.keyboard.press("Escape");
		assert.equal(await saved(), null);
		await button("Com es juga?");
		await button("Entesos");
		await click();
		await click();
		for (let round = 0; round < 2; round++) {
			const count = round ? 2 : 3;
			for (let i = 0; i < 3; i++) {
				await p.getByText("Som a punt").waitFor();
				assert.ok(!(await p.locator("main").innerText()).includes("Missatge"));
				await click();
				if (i === count) {
					await button("Passa el torn");
					await button("Confirma que passeu sense puntuar");
					continue;
				}
				if (!round && !i) {
					assert.equal(await p.locator(".osApps button:visible").count(), 4);
					await p.locator('[data-icon="missions"]').press("Enter");
					assert.ok(await p.locator('[data-app="missions"][open]').count());
					await p.locator('[data-icon="stats"]').click();
					await p.locator('[data-app="stats"]:focus .stats').waitFor();
					assert.equal(await p.locator(".topMetrics meter").count(), 4);
					assert.ok(
						await p
							.locator('.topMetrics [data-stat="popularitat"] .statFill')
							.evaluate((bar) => {
								const fill = bar.getBoundingClientRect();
								return (
									fill.height >= 5 &&
									fill.width > 0 &&
									fill.width < bar.parentElement.getBoundingClientRect().width
								);
							}),
					);
					await button("Crear");
					assert.ok(await p.locator('[data-app="create"]:focus').count());
					await button("Inici");
					await p.locator(".osApps").waitFor();
					if (width === 360)
						assert.equal(
							await p
								.locator(".osScene")
								.evaluate((el) => getComputedStyle(el).animationName),
							"none",
						);
				}
				await p.locator(".option").nth(2).click();
				const draft = `Missatge ${round} ${i}`;
				await p.locator("textarea").fill(draft);
				if (!i) {
					await button("Inicia el temps");
					await p.reload();
					assert.equal(await p.locator("textarea").inputValue(), draft);
					await button("Pausa");
				}
				await click();
			}
			for (let j = 0; j < 2; j++) {
				await click();
				for (let i = 0; i < count; i++) {
					await check();
					assert.equal(
						await p.locator(".post p").innerText(),
						`Missatge ${round} ${i}`,
					);
					assert.equal(
						await p.locator(".grades [aria-pressed=true]").count(),
						0,
					);
					await p
						.locator(".grades button")
						.nth(j ? 8 : 5)
						.click();
				}
			}
			await p.reload();
			await p.getByText("Resol la ronda").waitFor();
			await click();
			for (let i = 0; i < count; i++) {
				if (i === 0 && round === 0)
					await p.locator(".tick input").first().check();
				await click();
			}
			assert.equal(await p.locator(".audience").count(), count);
			assert.ok((await p.locator(".voiceNote").count()) >= 2);
			await check();
			assert.equal(await p.locator(".debate").count(), 1);
			assert.equal(await p.locator("article").count(), 3);
			assert.equal(await p.locator("article .stats [data-stat]").count(), 15);
			assert.equal((await saved()).teams[0].quality[round], 7.5);
			await click();
		}
		await click();
		assert.equal(await p.locator("h1").innerText(), "Espurnes!");
		assert.equal((await saved()).phase, "end");
		await check();
		await button("Esborra la partida");
		await button("Esborra i torna a l’inici");
		await p.reload();
		await p.locator(".setup").waitFor();
		assert.equal(await saved(), null);
		assert.deepEqual(errors, []);
		console.log(
			`${width} px · partida, recuperació, podi i esborrament correctes`,
		);
		if (width === 360) {
			for (let j = 0; j < 4; j++) await button("Més Rondes");
			await p.getByText("Opcions avançades", { exact: true }).click();
			await p.getByLabel("Minuts de creació").fill("3");
			await p.getByText("Rareses per origen", { exact: true }).click();
			await p.locator(".giftPanel fieldset input").first().fill("1");
			await p.getByText(/Revisa les xifres/).waitFor();
			assert.ok(await p.locator("main .cta").isDisabled());
			await check();
			await button("Restaura els valors inicials");
			await p.getByLabel("Minuts de creació").fill("3");
			await p.getByText("Opcions avançades", { exact: true }).click();
			await click();
			await click();
			assert.equal((await saved()).season.exchange.config.minutes, 3);
			const gifts = p.locator(".giftPanel");
			await gifts.locator("summary").click();
			await gifts.locator('input[type="checkbox"]').first().check();
			await gifts.locator("select").last().selectOption("V04");
			await gifts.getByLabel(/Motiu privat/).fill("Prova local");
			await button("Envia el regal");
			await gifts.getByText(/Enviat ·/).waitFor();
			for (let j = 0; j < 6; j++) {
				for (let i = 0; i < 3; i++) {
					await click();
					if (!j && !i) {
						await gifts.locator("summary").click();
						await button("Proposa el repte");
						assert.equal(await p.locator(".osApps button:visible").count(), 8);
						await p.locator('[data-icon="mail"]').click();
						await p.locator('[data-app="mail"][open]').waitFor();
						await p.locator('[data-app="mail"] summary').click();
					}
					if (j === 1 && i === 1) {
						await button("Accepta el repte");
					}
					if (await p.locator(".option").count()) {
						if (!i && !j) {
							await p.locator(".kit summary").last().click();
							p.once("dialog", (d) => d.accept());
							await button("Compra · 350 €");
							assert.equal((await saved()).season.channels[0].spent, 350);
							await p.locator(".kit summary").last().click();
						}
						if (
							i < 2 &&
							(await p
								.locator(".kit summary")
								.filter({ hasText: "Col·labora" })
								.count())
						) {
							await p
								.locator(".kit summary")
								.filter({ hasText: "Col·labora" })
								.click();
							await p
								.getByLabel("Canal col·laborador")
								.selectOption(String(1 - i));
						}
						await p.locator(".option").first().click();
						await p.locator(".editor textarea").fill("Resposta de prova");
					}
					await click();
				}
				for (let k = 0; k < 12; k++) {
					const state = await saved();
					if (state.phase === "check") break;
					if (state.phase === "judgeGate") await click();
					else await p.locator(".grades button").nth(7).click();
				}
				if (!j) {
					await p
						.getByText("Objectiu acreditat", { exact: true })
						.first()
						.click();
					await p
						.getByText(/Corregeix notes ·/)
						.first()
						.click();
					await p.locator("details[open] select").first().selectOption("9");
					assert.equal((await saved()).posts[0].grades[0], 9);
					assert.equal((await saved()).posts[0].cooperation, true);
				}
				await click();
				assert.equal((await saved()).phase, "reveal");
				await check();
				await click();
			}
			await click();
			if ((await saved()).phase === "vote")
				await p.locator(".option").first().click();
			assert.equal((await saved()).phase, "end");
			assert.deepEqual(errors, []);
			console.log("Sis rondes amb botiga i col·laboració correctes");
		}
		await p.close();
	}
} finally {
	await browser.close();
}
