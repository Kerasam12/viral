import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
	createGame,
	advance,
	choices,
	perfils,
	standings,
	type Game,
} from "../src/game/partida.ts";
import { buy, validPlan } from "../src/game/sencera.ts";
import { nominees } from "../src/game/public.ts";
const seed = 181225;
let n = seed;
const random = () => {
	n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
	return n / 4294967296;
};
const runs = process.argv.includes("--economia") ? 2000 : 100,
	teams = 8,
	dist = Array(11).fill(0),
	missions = Array(6).fill(0);
let gifts = 0,
	stops = 0,
	recover = 0,
	events = 0,
	letters = 0,
	contracts = 0,
	ties = 0;
const noCampaigns = process.argv.includes("--sense-campanyes");
const balances = Array.from({ length: 6 }, () => ({ sum: 0, zeros: 0 }));
let everZero = 0;
for (let m = 0; m < runs; m++) {
	let g: Game = createGame(
		Array.from({ length: teams }, (_, i) => ({
			name: `Canal ${i}`,
			profile: (m + i) % perfils.length,
		})),
		6,
		random,
		true,
	);
	const reachedZero = new Set<number>();
	for (let r = 0; r < 6; r++) {
		const season = g.season;
		assert.ok(season);
		if (season.event) events++;
		const duet = Array.from({ length: 4 }, () => random() < 0.35);
		g.posts = g.teams.map((_, i) => {
			const a = season.channels[i];
			if (a.inbox) letters++;
			const quiet = a.crisis === "salut" || a.crisis === "doble";
			if (quiet) stops++;
			else if (a.crisis) recover++;
			if (!a.crisis && r < 5 && random() < 0.2)
				buy(
					g,
					i,
					["cartell", "radar1", "auriculars"][Math.floor(random() * 3)],
				);
			const o = choices(g, i);
			const offer =
				!a.crisis && random() < 0.6 && !noCampaigns
					? a.offers.find((x) => x.estat === "pendent")
					: undefined;
			const skip = quiet || (!a.crisis && !offer && random() < 0.05);
			if (offer) contracts++;
			const body = `Resposta de prova #publi ${offer?.marca.empresa ?? ""}`;
			if (skip) a.plan = { rest: !a.crisis };
			else if (!a.crisis) {
				a.plan = {
					offer: offer?.id,
					partner: duet[Math.floor(i / 2)] ? i ^ 1 : undefined,
					reply: a.inbox ? "A" : undefined,
					note: a.inbox ? "Resposta escrita" : undefined,
				};
				assert.ok(validPlan(g, i, a.plan, body));
			}
			return {
				body,
				choice: skip ? "" : o[Math.floor(random() * o.length)].id,
				original: [],
				grades: skip
					? []
					: [4 + Math.floor(random() * 6), 4 + Math.floor(random() * 6)],
				sponsor: true,
				cooperation: !!duet[Math.floor(i / 2)],
				creative: random() < 0.2,
				signals: [{ votes: { [(i + 1) % teams]: random() < 0.7 ? 1 : -1 } }],
			};
		});
		g.phase = "check";
		g = advance(g, { type: "resolve" }, g.revision);
		assert.equal(g.phase, "reveal");
		for (const t of g.teams) {
			assert.ok(
				Object.values(t.stats).every((x) => Number.isFinite(x) && x >= 0),
			);
			assert.equal(t.done.length, new Set(t.done).size);
		}
		g.teams.forEach((team, index) => {
			balances[r].sum += Math.round(team.stats.diners * 100);
			if (team.stats.diners === 0) {
				balances[r].zeros++;
				reachedZero.add(index);
			}
		});
		g = advance(g, { type: "next" }, g.revision);
	}
	everZero += reachedZero.size;
	assert.equal(g.phase, "gala");
	assert.equal(new Set(g.deck).size, 6);
	g = advance(
		g,
		{ type: "prizes", ids: nominees(g).map((x) => x[0].team) },
		g.revision,
	);
	if (g.phase === "vote") ties++;
	while (g.phase === "vote")
		g = advance(
			g,
			{ type: "vote", value: standings(g.teams).tied[0] },
			g.revision,
		);
	assert.equal(g.phase, "end");
	for (const a of g.season?.channels ?? []) {
		gifts += a.gifts;
		dist[a.gifts]++;
	}
	for (const t of g.teams) missions[t.done.length]++;
}
const stats = (a: number[]) =>
	a
		.map((v, k) => (v ? `${k} → ${v}` : ""))
		.filter(Boolean)
		.join(" · ");
const report = `# Simulació de partides senceres

Amb \`npm run simula:partida\` es reprodueixen ${runs} partides de sis rondes, vuit equips per partida i perfils rotatius. Llavor ${seed}. Són ${teams * runs} trajectòries i ${runs * teams * 6} torns. Es comproven el podi, els límits inferiors, la unicitat de les missions i les globals sense repetir.

## Resultats

- ${events} esdeveniments entre rondes, ${letters} situacions individuals i ${contracts} campanyes integrades.
- ${stops} torns de pausa obligatòria i ${recover} torns amb encàrrec de recuperació.
- ${(gifts / (runs * teams)).toFixed(2)} regals per canal de mitjana. ${dist[0]} canals sense cap regal i ${dist[2] + dist[3]} amb dos o tres.
- Repartiment per nombre de regals (quantitat → canals) · ${stats(dist)}.
- Repartiment per missions completades (quantitat → canals) · ${stats(missions)}.
- ${ties} partides amb vot de desempat.

## Com s’ha simulat

El motor resol les sis rondes i la gala. G14 obre la partida. Es tria uniformement entre opcions disponibles, amb notes independents del 4 al 9. Cada principal rep una reacció rival. Es dona per validada la prova específica quan hi ha una parella recíproca. Els canals intenten col·laborar per parelles el 35% de les rondes. Es marca la prova creativa amb un 20% de probabilitat. S’intenta comprar el 20% de les vegades abans de l’última ronda, integrar una oferta pendent el 60% i descansar el 5% si no hi ha campanya. Les individuals es responen amb A si es publica. S’accepten les propostes de gala i es vota el primer finalista en cas de desempat.

És una prova del motor amb decisions inventades. No mesura la dificultat percebuda, el temps dels caps ni el comportament del Wi-Fi. El simulador antic d’objectes parteix d’oportunitats prefixades i no és directament comparable.
`;
if (process.argv.includes("--economia")) {
	const count = runs * teams;
	console.table(
		balances.map(({ sum, zeros }, index) => ({
			ronda: index + 1,
			mitjana: sum / (100 * count),
			zeros,
			percent: (100 * zeros) / count,
		})),
	);
	console.log({ count, everZero, contracts });
} else {
	writeFileSync("docs/SIMULACIO-PARTIDA.md", report);
	console.log(report);
}
