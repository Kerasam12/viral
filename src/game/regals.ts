import rewards from "../../content/ajustos-regals.json" with { type: "json" };
import shop from "../../content/botiga.json" with { type: "json" };
import prizes from "../../content/premis.json" with { type: "json" };
import type { Game } from "./partida.ts";
import type { Season } from "./sencera.ts";

export const catalog = [...prizes.premis, ...prizes.variants];
export const rarities = rewards.rareses;
export const modes = ["normal", "escas", "generos", "caotic"] as const;
export const defaults = {
	mode: "normal" as (typeof modes)[number],
	limit: 0,
	manual: false,
	minutes: 4,
	individual: 25,
	event: 60,
	campaign: 40,
	expense: 20,
	viral: 75,
	positiveBase: 5,
	negativeBase: 3,
	small: 70,
	medium: 25,
	large: 5,
	social: 25,
	preference: 70,
	easy: 25,
	mission: 40,
	hard: 60,
	difficulty: ["mitjana", "mitjana", "mitjana"] as (
		| "facil"
		| "mitjana"
		| "dificil"
	)[],
	surprise: 50,
	weights: rewards.pesos,
	bases: rewards.bases as Record<string, number>,
};
export type Settings = typeof defaults;
export type Origin = keyof Settings["weights"];
const integer = (n: number, max = 100) =>
	Number.isInteger(n) && n >= 0 && n <= max;
export function settings(x: Settings = defaults): Settings {
	const bad = () => {
		throw Error("Revisa les probabilitats, els límits i les rareses.");
	};
	if (
		!x ||
		!modes.includes(x.mode) ||
		typeof x.manual !== "boolean" ||
		!integer(x.limit, 99) ||
		!integer(x.minutes, 10) ||
		!x.minutes ||
		!x.weights ||
		!x.bases
	)
		bad();
	const out = structuredClone(defaults);
	out.mode = x.mode;
	out.manual = x.manual;
	out.minutes = x.minutes;
	out.limit = x.limit;
	if (
		!Array.isArray(x.difficulty) ||
		x.difficulty.length !== 3 ||
		!x.difficulty.every((d) => ["facil", "mitjana", "dificil"].includes(d))
	)
		bad();
	out.difficulty = [...x.difficulty];
	for (const k of [
		"individual",
		"event",
		"campaign",
		"expense",
		"viral",
		"positiveBase",
		"negativeBase",
		"small",
		"medium",
		"large",
		"social",
		"preference",
		"easy",
		"mission",
		"hard",
		"surprise",
	] as const) {
		if (!integer(x[k])) bad();
		out[k] = x[k];
	}
	if (out.small + out.medium + out.large !== 100) bad();
	for (const k of Object.keys(defaults.weights) as Origin[]) {
		const row = x.weights[k];
		if (
			!Array.isArray(row) ||
			row.length !== 4 ||
			!row.every((n) => integer(n)) ||
			row.reduce((a, b) => a + b, 0) !== 100
		)
			bad();
		out.weights[k] = [...row];
	}
	for (const k of Object.keys(defaults.bases)) {
		if (!integer(x.bases[k])) bad();
		out.bases[k] = x.bases[k];
	}
	return out;
}
export type SendGift = {
	to: number[];
	round: number;
	code: string;
	sender: string;
	message: string;
	reason: string;
};
type Entry = {
	id: number;
	to: number;
	round: number;
	code: string;
	sender: string;
	message: string;
	reason: string;
	author: string;
	created: number;
	status: "pendent" | "rebut" | "usat" | "retirat";
	by?: string;
	previous?: number;
};
type Challenge = {
	from: number;
	to: number;
	round: number;
	code: string;
	source?: number;
	status: "pendent" | "acceptat" | "rebutjat" | "bloquejat";
};
export type Exchange = {
	config: Settings;
	entries: Entry[];
	challenges: Challenge[];
	used: number[];
};
export function exchange(config?: Settings): Exchange {
	return { config: settings(config), entries: [], challenges: [], used: [] };
}
const info = (id: string) => catalog.find((x) => x.fitxa === id);
const variant = (code: string) => code.startsWith("V");
const immediate = [
	"O05",
	"O07",
	"O19",
	"O13",
	"O17",
	"O20",
	"O12",
	"O03",
	"O16",
	"O14",
	"O06",
	"O09",
	"O10",
	"O18",
	"O04",
	"O15",
];
export function useful(code: string, r: number, count: number) {
	if (!info(code) || r >= count) return false;
	if (code === "V02" || code === "V03") return r < count - 1;
	return r < count - 1 || immediate.includes(code);
}
export function weighted(
	config: Settings,
	origin: Origin,
	pool: typeof catalog,
	random: () => number,
	preferred: string[] = [],
) {
	if (!pool.length) return;
	if (origin === "personatge" && preferred.length) {
		const match = random() * 100 < config.preference;
		const group = pool.filter((x) => preferred.includes(x.fitxa) === match);
		if (group.length) pool = group;
	}
	const weights = config.weights[origin].map((n, i) =>
		pool.some((x) => x.raresa === rarities[i]) ? n : 0,
	);
	let sum = weights.reduce((a, b) => a + b, 0);
	if (!sum) {
		for (let i = 0; i < weights.length; i++)
			if (pool.some((x) => x.raresa === rarities[i])) weights[i] = 1;
		sum = weights.reduce((a, b) => a + b, 0);
	}
	let n = random() * sum;
	const rarity =
		rarities[
			weights.findIndex((w) => {
				n -= w;
				return n < 0;
			})
		];
	const group = pool.filter((x) => x.raresa === rarity);
	return (
		(origin !== "personatge" &&
			group.find((x) => preferred.includes(x.fitxa))) ||
		group[Math.floor(random() * group.length)]
	);
}
function deliver(s: Season, e: Entry) {
	const a = s.channels[e.to];
	e.status = "rebut";
	e.previous = a.misses;
	a.misses = 0;
	a.gifts++;
	if (info(e.code)?.activacio === "Automàtica" && e.code !== "V05") {
		const prev = a.items
			.filter((v) => v.id === e.code)
			.reduce((max, x) => Math.max(max, x.end + 1), e.round);
		a.items.push({
			id: e.code,
			start: prev,
			end: e.code === "O04" ? prev : 99,
			grant: e.id,
		});
	}
}
export function dispatch(s: Season, r: number) {
	for (const e of s.exchange?.entries ?? [])
		if (e.status === "pendent" && e.round <= r) deliver(s, e);
}
export function grant(
	g: Game,
	request: SendGift,
	author: string,
	locked: boolean[] = [],
) {
	const s = g.season,
		b = s?.exchange;
	if (!s || !b || !request) return false;
	const { round, to, code, sender, message, reason } = request;
	if (
		!integer(round, g.deck.length - 1) ||
		round < g.round ||
		!Array.isArray(to) ||
		!to.length ||
		new Set(to).size !== to.length ||
		!to.every(
			(i) =>
				integer(i, g.teams.length - 1) &&
				!(round === g.round && (locked[i] || s.channels[i].crisis)),
		) ||
		typeof sender !== "string" ||
		sender.length > 32 ||
		typeof message !== "string" ||
		message.length > 180 ||
		typeof reason !== "string" ||
		!reason.trim() ||
		reason.length > 120
	)
		return false;
	const pool = catalog.filter(
		(x) =>
			useful(x.fitxa, round, g.deck.length) &&
			(code === x.fitxa ||
				(!variant(x.fitxa) && (code === "random" || code === x.raresa))),
	);
	if (
		!pool.length ||
		to.some(
			(i) =>
				b.config.limit > 0 &&
				b.entries.filter(
					(e) => e.author && e.to === i && e.status !== "retirat",
				).length >= b.config.limit,
		)
	)
		return false;
	for (const i of to) {
		const id = b.entries.length + 1;
		let state = (s.seed + Math.imul(id, 2654435761)) >>> 0;
		const prize = weighted(b.config, "cap", pool, () => {
			state = (Math.imul(1664525, state) + 1013904223) >>> 0;
			return state / 4294967296;
		});
		if (!prize) throw Error("Regal no disponible");
		const e: Entry = {
			id,
			code: prize.fitxa,
			to: i,
			round,
			created: g.round,
			status: "pendent",
			author,
			reason: reason.trim(),
			sender: sender.trim() || "Arrels",
			message: message.trim(),
		};
		b.entries.push(e);
		if (round === g.round) deliver(s, e);
	}
	return true;
}
export function withdraw(g: Game, id: number, author: string) {
	const s = g.season,
		b = s?.exchange,
		e = b?.entries.find((x) => x.id === id);
	if (!b || !s || !e?.author || !["pendent", "rebut"].includes(e.status))
		return false;
	const a = s.channels[e.to];
	if (e.status === "rebut") {
		if (
			info(e.code)?.activacio === "Automàtica" &&
			e.code !== "V05" &&
			!a.items.some((x) => x.grant === id)
		)
			return false;
		a.items = a.items.filter((x) => x.grant !== id);
		a.gifts--;
		if (
			e.round === g.round &&
			!b.entries.some((x) => x.to === e.to && x.id > id && x.status === "rebut")
		)
			a.misses = e.previous ?? 0;
	}
	e.status = "retirat";
	e.by = author;
	return true;
}
export function earned(
	s: Season,
	i: number,
	round: number,
	code: string,
	sender: string,
) {
	const b = s.exchange;
	if (!b) return;
	b.entries.push({
		id: b.entries.length + 1,
		to: i,
		code,
		round,
		sender,
		created: round - 1,
		author: "",
		reason: "",
		message: "",
		status: "rebut",
	});
}
export function past(g: Game, i: number, r: number) {
	const p = g.history[r]?.posts[i];
	if (
		!p?.choice ||
		p.signals?.[0]?.hidden ||
		p.signals?.[0]?.story ||
		r >= g.round
	)
		return;
	return { team: i, round: r, body: p.body, media: p.attachment };
}
export type Activation = { id: number; target?: number; source?: number };
export function activate(g: Game, i: number, cmd: Activation) {
	const s = g.season,
		b = s?.exchange,
		a = s?.channels[i],
		e = b?.entries.find((v) => v.id === cmd?.id);
	if (
		!a ||
		!s ||
		!b ||
		!e ||
		e.to !== i ||
		a.crisis ||
		e.status !== "rebut" ||
		e.round > g.round ||
		b.used[i] === g.round ||
		info(e.code)?.activacio !== "Manual"
	)
		return false;
	const id = e.code,
		r = g.round,
		t = g.teams[i].stats;
	if (!useful(id, r, g.deck.length)) return false;
	if (variant(id)) {
		const to = cmd.target;
		if (
			to === undefined ||
			!integer(to, g.teams.length - 1) ||
			i === to ||
			s.channels[to].crisis ||
			b.challenges.some((c) => c.to === to && c.round === r + 1)
		)
			return false;
		const needs = id === "V02" || id === "V03";
		if (
			needs &&
			(cmd.source === undefined ||
				!integer(cmd.source, r - 1) ||
				!past(g, to, cmd.source) ||
				(id === "V03" && !past(g, i, cmd.source)))
		)
			return false;
		const shield = b.entries.find(
			(x) =>
				x.to === to && x.code === "V05" && x.status === "rebut" && x.round <= r,
		);
		if (shield) shield.status = "usat";
		b.challenges.push({
			from: i,
			to,
			code: id,
			round: r + 1,
			source: needs ? cmd.source : undefined,
			status: shield ? "bloquejat" : "pendent",
		});
	} else if (id === "O05") {
		if (!t.polemica) return false;
		t.polemica = Math.max(0, t.polemica - 20);
	} else if (id === "O07") {
		if (t.popularitat === 100 && t.salutMental === 100) return false;
		t.salutMental = Math.min(100, t.salutMental + 30);
		t.popularitat = Math.min(100, t.popularitat + 10);
	} else if (id === "O19") {
		if (t.salutMental >= 100) return false;
		t.salutMental = Math.min(100, t.salutMental + 20);
	} else if (id === "O08") {
		const count = a.items.filter(
			(v) => shop.articles.find((x) => x.id === v.id)?.durada === "permanent",
		).length;
		const pool = shop.articles.filter(
			(x) =>
				(count < 3 || x.durada !== "permanent") &&
				!a.items.some((v) => v.id === x.id),
		);
		if (!pool.length) return false;
		const x = pool[(s.seed + e.id) % pool.length];
		a.items.push({
			id: x.id,
			start: r + 1,
			end: r + (x.rondes ?? (x.durada === "permanent" ? 99 : 1)),
		});
	} else {
		const code = id === "O12" ? "radar2" : id;
		const duration = ["O03", "O12", "O16"].includes(id) ? 2 : 1;
		const start = Math.max(
			r + Number(["O01", "O02", "O11"].includes(id)),
			...a.items.filter((x) => x.id === code).map((x) => x.end + 1),
		);
		if (start >= g.deck.length) return false;
		a.items.push({
			id: code,
			start,
			end: id === "O01" ? 99 : start + duration - 1,
			grant: e.id,
		});
	}
	e.status = "usat";
	b.used[i] = r;
	return true;
}
export function answer(g: Game, i: number, accept: boolean) {
	const b = g.season?.exchange,
		c = b?.challenges.find(
			(x) => x.round === g.round && x.to === i && x.status === "pendent",
		);
	if (!c || typeof accept !== "boolean" || g.season?.channels[i].crisis)
		return false;
	c.status = accept ? "acceptat" : "rebutjat";
	return true;
}
export function admin(g: Game) {
	const s = g.season,
		b = s?.exchange;
	if (!b || !s) return;
	return {
		round: g.round,
		limit: b.config.limit,
		counts: s.channels.map((a) => a.gifts),
		records: b.entries.filter((e) => e.author),
	};
}
export function personal(g: Game, i: number) {
	const s = g.season,
		b = s?.exchange;
	if (!b || !s) return;
	return {
		used: b.used[i] === g.round,
		bag: b.entries
			.filter((e) => e.to === i && e.round <= g.round && e.status === "rebut")
			.map(({ id, code, sender, message }) => ({ id, code, sender, message })),
		challenges: b.challenges
			.filter(
				(c) =>
					(c.to === i || c.from === i) &&
					c.round >= g.round &&
					(c.from === i || c.round === g.round),
			)
			.map((c) => ({
				...c,
				quote:
					c.source === undefined ? undefined : past(g, c.to, c.source)?.body,
			})),
		history: g.history
			.slice(0, g.round)
			.map((_, r) => g.teams.map((_, k) => !!past(g, k, r))),
	};
}
export function highlights(g: Game) {
	return (g.season?.exchange?.challenges ?? []).flatMap((c) => {
		if (c.round !== g.round || c.status !== "acceptat") return [];
		const people = [c.from, c.to];
		if (
			people.some((i) => !g.posts[i]?.choice || g.posts[i].signals?.[0]?.hidden)
		)
			return [];
		const refs =
			c.source === undefined
				? []
				: (c.code === "V03" ? people : [c.to]).flatMap(
						(i) => past(g, i, c.source as number) ?? [],
					);
		return [{ code: c.code, people, refs }];
	});
}
