import globals from "../../content/situacions-globals.json" with {
	type: "json",
};
import { effects } from "./etiquetes.ts";
import type { Game } from "./partida.ts";

export type Story = {
	root: string;
	source: number;
	team: number;
	actor: string;
	card: string;
	depth: 1 | 2;
	odds: number;
	roll: number;
	timeRoll: number;
	due: number;
	delta: number;
	body: string;
	resolved?: number;
	applied?: number;
};
export function delay(roll: number) {
	return roll < 50 ? 1 : roll < 85 ? 2 : 3;
}
const stories: Record<string, [number, string]> = {
	"G14-A": [
		20,
		"Les primeres compradores expliquen com heu resolt l’error de l’esmorzar.",
	],
	"G14-B": [20, "La ràdio local recupera la vostra guia de devolucions."],
	"G14-C": [
		40,
		"La votació s’ha acabat i el públic reclama una resposta sobre l’esmorzar.",
	],
	"G05-B": [40, "Altres canals demanen les bases del sorteig supervisat."],
	"G17-A": [
		40,
		"La petició de retirada obre un debat sobre l’ús comercial de les imatges.",
	],
	"G23-A": [
		40,
		"L’entitat publica el registre de la recollida i agraeix la vostra aportació.",
	],
	"G35-A": [
		70,
		"El públic revisa la petició d’ajornar l’acte després de veure més context.",
	],
	"G42-B": [
		40,
		"El registre del pesatge s’ha convertit en referència per a altres recollides.",
	],
	"G49-C": [
		20,
		"La proposta de separar els dos premis arriba a l’organització.",
	],
};
function draw(seed: number, key: string) {
	let x = seed;
	for (const c of key) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
	x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
	x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
	return Math.floor((((x ^ (x >>> 16)) >>> 0) * 100) / 4294967296);
}
export function closeStories(g: Game) {
	const s = g.season;
	if (!s || s.closedStoryRound === g.round) return;
	s.closedStoryRound = g.round;
	s.stories ??= [];
	const list = s.stories;
	const h = g.history[g.round],
		card = globals.cartes.find((x) => x.id === h.id);
	if (!card) return;
	function schedule(
		base: Pick<Story, "team" | "actor" | "card" | "root" | "source">,
		depth: 1 | 2,
		odds: number,
		delta: number,
		body: string,
	) {
		const key = `${base.root}-${depth}`;
		const roll = draw(s?.seed ?? 0, key),
			timeRoll = draw(s?.seed ?? 0, `${key}-delay`);
		list.push({
			root: base.root,
			team: base.team,
			actor: base.actor,
			card: base.card,
			source: base.source,
			depth,
			odds,
			roll,
			timeRoll,
			due: g.round + (depth - 1) + delay(timeRoll),
			delta,
			body,
		});
	}
	h.posts.forEach((post, team) => {
		if (
			!post.choice ||
			post.signals?.[0]?.hidden ||
			(g.season?.channels[team].crisis && !h.details?.[team]?.pieces.length)
		)
			return;
		const key = `${h.id}-${post.choice}`;
		const source = {
			root: [g.round, h.id, team].join("-"),
			team,
			actor: card.personatges[0],
			source: g.round,
			card: h.id,
		};
		const negative = Math.max(
			0,
			...(h.details?.[team]?.pieces ?? [])
				.filter((x) => !x.hidden && x.sign < 0)
				.map((x) => x.multiplier),
		);
		const risk =
			post.signals?.some((x) => !x.hidden && effects(x.tags).controversy > 0) ??
			effects(post.tags).controversy > 0;
		if (negative || risk) {
			schedule(
				source,
				1,
				negative === 10 ? 50 : negative === 5 ? 30 : 15,
				-2,
				"El debat sobre la publicació torna a circular. L’audiència demana un aclariment.",
			);
		} else if (stories[key] && s.channels[team].seen.includes(key)) {
			const [odds, body] = stories[key];
			schedule(
				source,
				1,
				odds,
				key === "G14-C" || key === "G35-A" ? -2 : 2,
				body,
			);
		}
	});
	const gala = g.round + 1 === g.deck.length;
	for (const x of list) {
		if (
			x.resolved !== undefined ||
			x.roll >= x.odds ||
			(!gala && x.due > g.round + 1)
		)
			continue;
		const stats = g.teams[x.team].stats;
		const before = stats.popularitat;
		stats.popularitat = Math.max(0, Math.min(100, before + x.delta));
		x.applied = stats.popularitat - before;
		x.resolved = g.round + 1;
		if (!gala && x.depth === 1)
			schedule(
				x,
				2,
				20,
				1,
				"El debat arriba a la ràdio del barri i nous oients descobreixen el canal.",
			);
	}
}
export function updates(g: Game) {
	const at =
		g.phase === "gala" || g.phase === "vote" || g.phase === "end"
			? g.deck.length
			: g.round;
	return (g.season?.stories ?? [])
		.filter((x) => x.resolved === at)
		.map((x) => ({
			name: g.teams[x.team].name,
			origin: x.source + 1,
			body: x.body,
			change: x.applied ?? 0,
			actor: x.actor,
		}));
}
