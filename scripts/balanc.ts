import { writeFileSync } from "node:fs";
import {
	cards,
	perfils,
	calculate,
	createGame,
	keys,
	option,
	type Game,
	type Team,
} from "../src/game/partida.ts";
const seed = 18122026;
let state = seed;
const random = () => {
	state = (Math.imul(1664525, state) + 1013904223) >>> 0;
	return state / 4294967296;
};
const choose = (n: number) => Math.floor(random() * n);
const entries = perfils.map((p, profile) => ({
	profile,
	name: p.especialitzacio,
}));
const numbers = keys.filter((k) => k !== "premis");
type Stats = Team["stats"];
function dominant(a: Stats, b: Stats, risk: boolean) {
	const better = numbers.map(
		(k) => (a[k] - b[k]) * (risk && k === "polemica" ? -1 : 1),
	);
	return better.every((n) => n >= 0) && better.some((n) => n > 0);
}
const reports: {
	id: string;
	trials: number;
	wins: number[];
	safe: number[];
	excluded: number[];
	pairs: string[];
}[] = [];
for (const c of cards) {
	const ids = c.vista.opcions.map((o) => o.id);
	const wins = [0, 0, 0],
		safe = [0, 0, 0],
		excluded = [0, 0, 0],
		pairs = ids.map(() => [0, 0, 0]);
	let trials = 0;
	for (let profile = 0; profile < 9; profile++)
		for (const q of [3, 6, 9])
			for (const context of ["AAA", "BBB", "CCC", "ABC"]) {
				const g = createGame(
					Array.from({ length: 4 }, (_, i) => entries[(i + profile) % 9]),
					2,
					random,
				);
				g.deck[0] = c.id;
				const results = ids.map((choice, j) => {
					if (option(c, g.teams[0].stats, choice).alt) excluded[j]++;
					g.posts = [choice, ...context].map((choice) => ({
						choice,
						body: "Prova",
						grades: [q, q],
						original: [],
					}));
					return calculate(g).after[0];
				});
				for (const [j, a] of results.entries()) {
					const others = results.filter((_, k) => k !== j);
					if (others.every((b) => dominant(a, b, false))) wins[j]++;
					if (others.every((b) => dominant(a, b, true))) safe[j]++;
					results.forEach((b, k) => {
						if (dominant(a, b, false)) pairs[j][k]++;
					});
				}
				trials++;
			}
	reports.push({
		id: c.id,
		trials,
		wins,
		safe,
		excluded,
		pairs: ids.flatMap((id, j) =>
			ids.flatMap((b, k) => (pairs[j][k] === trials ? [`${id} > ${b}`] : [])),
		),
	});
}
const sample = 150;
const totals = Array.from({ length: 4 }, () =>
	entries.map(() => ({
		likes: 0,
		cash: 0,
		followers: 0,
		empty: 0,
		cap: 0,
		positive: 0,
		negative: 0,
	})),
);
for (let j = 0; j < sample; j++) {
	const original = createGame(entries, 6, random);
	const modes = [
		structuredClone(original),
		structuredClone(original),
		structuredClone(original),
		original,
	];
	modes[0].draws = undefined;
	for (let round = 0; round < 6; round++) {
		const posts = entries.map((_, i) => {
			const votes: Record<string, number> = {},
				comments: number[] = [];
			entries.forEach((_, k) => {
				if (i !== k) {
					if (random() < 0.25) votes[k] = [1, -1, 2, 3, 4, 5, 6][choose(7)];
					if (random() < 0.1) comments.push(k);
				}
			});
			return {
				body: "Prova",
				choice: "ABC"[choose(3)],
				grades: [4 + choose(6), 4 + choose(6)],
				original: [],
				signals: [{ votes, comments }],
			};
		});
		modes.forEach((g: Game, mode) => {
			g.round = round;
			g.posts = mode >= 2 ? posts : posts.map((p) => ({ ...p, signals: [] }));
			const r = calculate(g, mode === 3 ? undefined : 0.9);
			g.history.push(r);
			g.teams.forEach((t, i) => {
				t.stats = r.after[i];
				const n = totals[mode][i];
				const sign = r.details?.[i].pieces[0].sign;
				if (sign === 1) n.positive++;
				if (sign === -1) n.negative++;
				if (t.stats.popularitat === 100) n.cap++;
				if (round === 5) {
					n.cash += t.stats.diners;
					n.likes += t.stats.likes - g.history[0].before[i].likes;
					n.followers += t.stats.seguidors - g.history[0].before[i].seguidors;
					if (!t.stats.diners) n.empty++;
				}
			});
		});
	}
}
const pct = (x: number, n: number) =>
	`${((100 * x) / n).toFixed(1).replace(".", ",")}%`;
const extremes = reports.filter((r) => r.wins.includes(r.trials));
const caution = reports.filter((r) => r.safe.includes(r.trials));
const pairs = reports.flatMap((r) => r.pairs.map((p) => `${r.id} ${p}`));
const summary = (rows: (typeof totals)[number]) => {
	const n = rows.length * sample;
	const sum = (key: keyof (typeof rows)[number]) =>
		rows.reduce((s, t) => s + t[key], 0);
	return [
		Math.round(sum("likes") / n),
		Math.round(sum("followers") / n),
		Math.round(sum("cash") / n),
		pct(sum("empty"), n),
		pct(sum("cap"), n * 6),
		pct(sum("positive"), n * 6),
		pct(sum("negative"), n * 6),
	].join(" | ");
};
const list = (rows: typeof reports, k: "safe" | "wins") =>
	rows.map((r) => `${r.id} ${"ABC"[r[k].indexOf(r.trials)]}`).join(", ") ||
	"Cap";
const report = `# Balanç de VIRAL! · Fita 4

Informe reproduïble amb \`npm run balanc\` i llavor ${seed}. No modifica el catàleg ni els pesos.

## Opcions que dominen les altres

Per a cada carta del pilot es comparen A, B i C amb les mateixes tirades. Hi ha 9 perfils, notes 3, 6 i 9 i quatre patrons de tres rivals (AAA, BBB, CCC i ABC). Són 108 contextos per carta, ${reports.length * 108 * 3} resolucions en total. S’aplica l’alternativa prevista quan no es compleix un requisit.

Una opció domina una altra quan iguala o millora els set indicadors de ronda i en millora almenys un. El primer criteri usa la polèmica alta com al desempat. El segon afavoreix evitar-la. Els premis encara no s’han atorgat. Dominar en aquesta mostra no garanteix completar més missions ni guanyar la partida.

- Domini sobre les altres dues en els 108 contextos segons el desempat — ${list(extremes, "wins")}.
- Domini sobre les altres dues si es minimitza la polèmica — ${list(caution, "safe")}.
- Parelles amb domini constant segons el desempat — ${pairs.join(", ") || "Cap"}.

## Comparació amb decisions idèntiques

${sample} partides simulades de sis rondes amb nou perfils cadascuna. G14 primer i cinc cartes sense repetició. Una principal de text per canal, opció uniforme i dues notes independents de 4 a 9. Cada rival té un 25% de probabilitat de reaccionar uniformement entre set reaccions i un 10% de comentar. Cada variant comparteix notes, decisions i variació d’abast. La referència desactiva viralitat i interaccions. La segona variant aïlla la viralitat sense intervenció de rivals. Les dues darreres comparen retenir un 90% o un 86% de la popularitat anterior, sense canviar les accions.

| Variant | Likes nous | Δ seguidors | Saldo final € | Acaben a 0 € | Rondes amb popularitat 100 | Viral + | Viral − |
|---|---:|---:|---:|---:|---:|---:|---:|
${totals.map((rows, i) => `| ${["Referència", "Viralitat", "Viralitat i mur · 90%", "Pilot actual · 86%"][i]} | ${summary(rows)} |`).join("\n")}

Les tres primeres columnes són mitjanes per equip després de sis rondes. Les taxes de viralitat són per peça. No hi ha objectes, campanyes, descansos ni suspensions en la simulació. Arribar a saldo zero no atura el pilot. No es modelen missions manuals ni la probabilitat de victòria.

### Per perfil amb el mur actiu

| Perfil | Likes nous | Δ seguidors | Saldo final € | Acaben a 0 € | Rondes amb popularitat 100 | Viral + | Viral − |
|---|---:|---:|---:|---:|---:|---:|---:|
${entries.map((t, i) => `| ${t.name} | ${summary([totals[3][i]])} |`).join("\n")}

## Detall de les cartes

Cada terna indica quantes vegades A, B i C dominen totes dues alternatives, o quantes vegades es substitueixen per manca de requisits. Les opcions amb avantatges diferents no sumen cap domini.

| Carta | Desempat A/B/C | Menys polèmica A/B/C | Substitucions A/B/C |
|---|---|---|---|
${reports.map((r) => `| ${r.id} | ${r.wins.join("/")} | ${r.safe.join("/")} | ${r.excluded.join("/")} |`).join("\n")}
`;
writeFileSync("docs/BALANC.md", report);
console.log(report.split("### Per perfil")[0]);
