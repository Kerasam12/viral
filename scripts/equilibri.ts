import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import {
	advance,
	choices,
	createGame,
	perfils,
	standings,
} from "../src/game/partida.ts";
import { nominees } from "../src/game/public.ts";
import { validPlan } from "../src/game/sencera.ts";

const seed = 211226;
function generator(n: number) {
	return () => {
		n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
		return n / 4294967296;
	};
}
const strategies = ["Mixta", "Sempre A", "Sempre B", "Sempre C"];
const runs = 36;
const report = [
	"# Equilibri de VIRAL! · Fita 9",
	"",
	`Llavor ${seed}. Cada fila resumeix ${runs} partides de vuit equips. Els nou perfils roten de manera que tots juguen el mateix nombre de vegades. Per cada durada repetim les mateixes llavors amb quatre polítiques de resposta per a tota la sala. El recompte de crisis inclou els torns de recuperació i les pauses.`,
	"",
	"| Rondes | Tria | Missions per equip | Diferència mitjana entre primer i últim en missions | Torns en crisi | Pauses | Sense regals | Seguiments | A la gala | Vots de desempat |",
	"|---|---|---:|---:|---:|---:|---:|---:|---:|---:|",
];
const profiles = [
	"",
	"## Missions mitjanes per perfil i durada",
	"",
	"| Perfil | Rondes | Mixta | A | B | C |",
	"|---|---:|---:|---:|---:|---:|",
];
const isolated = [
	"",
	"## Un equip canvia d’estratègia",
	"",
	"Cada comparació repeteix les 36 sales mixtes i canvia només la preferència del primer canal. Els altres mantenen la seva política i poden reaccionar als nous resultats. Es compara el nombre de missions d’aquest canal amb el de la seva partida de referència.",
	"",
	"| Rondes | Lletra | Millora | Empata | Empitjora |",
	"|---|---|---:|---:|---:|",
];
for (const length of [5, 6, 8]) {
	const results = perfils.map(() => strategies.map(() => 0));
	const baseline: number[] = [];
	for (const [index, label] of [
		...strategies,
		...strategies.slice(1),
	].entries()) {
		const solo = index >= strategies.length;
		const strategy = solo ? index - 3 : index;
		let better = 0,
			worse = 0;
		let total = 0,
			gap = 0,
			crisis = 0,
			paused = 0,
			empty = 0,
			ties = 0,
			stories = 0,
			gala = 0;
		for (let m = 0; m < runs; m++) {
			const random = generator(seed + m * 7919);
			let game = createGame(
				Array.from({ length: 8 }, (_, i) => ({
					name: `Canal ${i}`,
					profile: (m + i) % perfils.length,
				})),
				length,
				random,
				true,
			);
			for (let round = 0; round < length; round++) {
				const s = game.season;
				assert.ok(s);
				const pairs = Array.from({ length: 4 }, () => random() < 0.35);
				game.posts = game.teams.map((_, i) => {
					const a = s.channels[i],
						options = choices(game, i);
					const uniform = options[Math.floor(random() * options.length)];
					const pick =
						strategy && (!solo || i === 0)
							? (options.find((o) => o.id === "ABC"[strategy - 1]) ?? uniform)
							: uniform;
					const wantsOffer = random() < 0.6,
						rest = random() < 0.05,
						creative = random() < 0.2;
					const grades = [
						4 + Math.floor(random() * 6),
						4 + Math.floor(random() * 6),
					];
					const votes = { [(i + 1) % 8]: random() < 0.7 ? 1 : -1 };
					const stop = a.crisis === "salut" || a.crisis === "doble";
					if (stop) paused++;
					if (a.crisis) crisis++;
					const offer =
						!a.crisis && wantsOffer
							? a.offers.find((x) => x.estat === "pendent")
							: undefined;
					const skip = stop || (!a.crisis && !offer && rest);
					const body = `Prova #publi ${offer?.marca.empresa ?? ""}`;
					if (!a.crisis)
						a.plan = skip
							? { rest: true }
							: {
									partner: pairs[Math.floor(i / 2)] ? i ^ 1 : undefined,
									offer: offer?.id,
									reply: a.inbox ? "A" : undefined,
									note: a.inbox ? "Prova" : undefined,
								};
					if (!skip) assert.ok(validPlan(game, i, a.plan, body));
					return {
						body,
						choice: skip ? "" : pick.id,
						original: [],
						grades: skip ? [] : grades,
						sponsor: true,
						creative,
						cooperation: true,
						signals: [{ votes }],
					};
				});
				game.phase = "check";
				game = advance(game, { type: "resolve" }, game.revision);
				game = advance(game, { type: "next" }, game.revision);
			}
			assert.equal(game.phase, "gala");
			for (const x of game.season?.stories ?? []) {
				if (x.roll >= x.odds) continue;
				assert.equal(x.resolved, Math.min(length, x.due));
				stories++;
				if (x.resolved === length) gala++;
			}
			game = advance(
				game,
				{ type: "prizes", ids: nominees(game).map((x) => x[0].team) },
				game.revision,
			);
			if (game.phase === "vote") ties++;
			while (game.phase === "vote")
				game = advance(
					game,
					{ type: "vote", value: standings(game.teams).tied[0] },
					game.revision,
				);
			assert.equal(game.phase, "end");
			empty += game.season?.channels.filter((x) => !x.gifts).length ?? 0;
			const counts = game.teams.map((t) => t.done.length);
			if (!index) baseline.push(counts[0]);
			if (solo) {
				better += Number(counts[0] > baseline[m]);
				worse += Number(counts[0] < baseline[m]);
				continue;
			}
			gap += Math.max(...counts) - Math.min(...counts);
			for (const t of game.teams) {
				total += t.done.length;
				results[t.profile][strategy] += t.done.length;
			}
		}
		if (solo) {
			isolated.push(
				`| ${[length, label, better, runs - better - worse, worse].join(" | ")} |`,
			);
			continue;
		}
		report.push(
			`| ${[length, label, (total / (8 * runs)).toFixed(2), (gap / runs).toFixed(2), crisis, paused, empty, stories, gala, ties].join(" | ")} |`,
		);
	}
	for (const [i, p] of perfils.entries())
		profiles.push(
			`| ${[p.especialitzacio, length, ...results[i].map((x) => (x / ((8 * runs) / perfils.length)).toFixed(2))].join(" | ")} |`,
		);
}
report.push(
	...profiles,
	...isolated,
	"",
	"## Interpretació de la mostra",
	"",
	"La política mixta tria uniformement entre opcions disponibles. Les altres prefereixen una lletra i recorren a la tria mixta quan cal. Les notes són de 4 a 9. Es proposa cooperació per parelles el 35% dels torns, es marca la prova creativa el 20%, s’intenta integrar una oferta el 60% i descansar el 5% si es pot. S’accepten els premis suggerits. La primera columna de seguiments inclou els de la gala.",
	"",
	"La comparació mesura què passa quan tota la sala segueix una política. Per estudiar el domini d’una opció davant de rivals diferents, consulteu [la comparació per carta](BALANC.md).",
	"",
);
writeFileSync("docs/EQUILIBRI.md", report.join("\n"));
