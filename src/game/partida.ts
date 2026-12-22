import profiles from "../../content/perfils.json" with { type: "json" };
import globals from "../../content/situacions-globals.json" with {
	type: "json",
};
import { liquida } from "./economia.ts";
import { marks, type Tag } from "./etiquetes.ts";
import {
	audience,
	type Breakdown,
	type Draw,
	display,
	type Signal,
	socialEffects,
} from "./public.ts";
import type { Settings } from "./regals.ts";
import { reparteix } from "./social.ts";
import { closeStories } from "./seguiments.ts";
import {
	finish,
	modifiers,
	pair,
	prepare,
	requirement,
	type Season,
	secretOption,
	startSeason,
	validPlan,
} from "./sencera.ts";
export const perfils = profiles.perfils;
type Stats = (typeof perfils)[number]["inicials"];
type Effect = Record<string, number>;
type Card = {
	id: string;
	versio: number;
	vista: {
		titol: string;
		resum: string;
		ampliacio: string;
		repte: string;
		opcions: { id: string; text: string; pistes: string[] }[];
		bonus?: { format: string; likesNousPct: number } | null;
	};
	intern: {
		efectes: Record<string, Effect>;
		requisits: Record<
			string,
			{
				camp: string;
				minimOId: number | string;
				alternativa: string;
				efectesAlternativa: Effect;
			}
		>;
		collectiu: {
			tipus: string;
			opcions: string[];
			visible: boolean;
			text: string;
			aportacio?: number;
			efecte?: Effect;
		};
	};
};
export const cards: Card[] = globals.cartes.filter(
	(c) =>
		!c.intern.antecedent &&
		Object.values(c.intern.requisits).every((r) =>
			["saldo", "seguidors", "credibilitat"].includes(r.camp),
		),
) as unknown as Card[];
export const labels = {
	seguidors: "Seguidors",
	likes: "Likes",
	popularitat: "Popularitat",
	polemica: "Polèmica",
	premis: "Premis",
	diners: "Diners",
	credibilitat: "Credibilitat",
	salutMental: "Salut mental",
};
export const keys = Object.keys(labels) as (keyof Stats)[];
export type Team = {
	name: string;
	profile: number;
	stats: Stats;
	done: number[];
	quality: number[];
};
export type Post = {
	writtenBonus?: boolean;
	attachment?: { id: string; kind: "foto" | "video" };
	sponsor?: boolean;
	verified?: boolean;
	tags?: Tag[][];
	cooperation?: boolean;
	creative?: boolean;
	eventProof?: boolean;
	signals?: Signal[];
	candidates?: boolean[];
	choice: string;
	body: string;
	grades: number[];
	secondaryGrades?: number[][];
	original: boolean[];
};
export type Round = {
	outcome?: Season;
	rawPol?: number[];
	details?: Breakdown[];
	id: string;
	version: number;
	posts: Post[];
	variation: number[];
	before: Stats[];
	after: Stats[];
	impact: string[];
	earned: number[][];
};
export type Phase =
	| "handoff"
	| "write"
	| "judgeGate"
	| "judge"
	| "check"
	| "confirm"
	| "reveal"
	| "gala"
	| "vote"
	| "end";
export type Game = {
	writtenBonus?: boolean;
	nextNews?: string;
	season?: Season;
	teams: Team[];
	deck: string[];
	round: number;
	phase: Phase;
	index: number;
	judge: number;
	posts: Post[];
	history: Round[];
	draws?: Draw[][][];
	variation: number[];
	awards: number[];
	votes: number[];
	draft: string;
	choice: string;
	revision: number;
};
export function createGame(
	entries: { name: string; profile: number }[],
	count: number,
	random: () => number,
	full = false,
	config?: Settings,
	firstNews?: string,
): Game {
	if (
		entries.length < 2 ||
		entries.length > 9 ||
		count < 2 ||
		count > 8 ||
		!Number.isInteger(count) ||
		new Set(entries.map((t) => t.profile)).size !== entries.length ||
		new Set(entries.map((t) => t.name.trim().toLowerCase())).size !==
			entries.length ||
		entries.some((t) => !t.name.trim() || !perfils[t.profile])
	)
		throw Error("Equips o rondes no vàlids");
	const remain = cards.filter((c) => c.id !== "G14");
	const deck = [full && firstNews ? firstNews : "G14"];
	while (deck.length < count)
		deck.push(remain.splice(Math.floor(random() * remain.length), 1)[0].id);
	const game: Game = {
		teams: entries.map((t) => ({
			...t,
			stats: { ...perfils[t.profile].inicials },
			done: [],
			quality: [],
		})),
		deck,
		round: 0,
		phase: "handoff",
		posts: [],
		history: [],
		index: 0,
		judge: 0,
		awards: [],
		votes: [],
		variation: deck.flatMap(() => entries.map(() => 0.9 + random() * 0.2)),
		draws: deck.map(() =>
			entries.map(() =>
				Array.from({ length: 3 }, () => ({
					sign: random() * 100,
					size: random() * 100,
					ads: random() * 100,
				})),
			),
		),
		choice: "",
		draft: "",
		revision: 0,
	};
	if (full) startSeason(game, random, config);
	return game;
}
export const current = (g: Game) =>
	globals.cartes.find((c) => c.id === g.deck[g.round]) as unknown as Card;
export function choices(g: Game, i: number) {
	const list = current(g).vista.opcions;
	const extra = secretOption(g, i);
	return g.season?.channels[i]?.crisis
		? list.slice(0, 1)
		: extra
			? [
					...list,
					{ id: extra.id, text: extra.text, pistes: ["Opció especial"] },
				]
			: list;
}
export function option(c: Card, s: Stats, id: string, g?: Game, i = 0) {
	if (g?.season?.channels[i].crisis)
		return {
			text: "Resposta de recuperació",
			pistes: [] as string[],
			effect: {} as Effect,
			alt: true,
		};
	if (id === "D" && g) {
		const x = secretOption(g, i);
		if (!x) throw Error("Opció no disponible");
		return {
			text: x.text,
			pistes: ["Opció especial"],
			effect: x.efectes as unknown as Effect,
			alt: false,
		};
	}
	const r = c.intern.requisits[id];
	const alt =
		r &&
		(r.camp === "saldo"
			? s.diners
			: r.camp === "credibilitat"
				? s.credibilitat
				: r.camp === "seguidors"
					? s.seguidors
					: g && requirement(g, i, r.camp, r.minimOId)
						? 1
						: 0) <
			(["saldo", "credibilitat", "seguidors"].includes(r.camp)
				? Number(r.minimOId)
				: 1);
	const o = c.vista.opcions.find((o) => o.id === id);
	return {
		text: alt ? r.alternativa : o?.text,
		pistes: alt ? ["Alternativa disponible"] : o?.pistes,
		effect: alt ? r.efectesAlternativa : c.intern.efectes[id],
		alt: !!alt,
	};
}
export const unlocked = (g: Game) =>
	g.season
		? 3 +
			Number(g.round >= (g.deck.length === 5 ? 1 : 2)) +
			Number(g.round >= (g.deck.length === 5 ? 3 : g.deck.length === 8 ? 5 : 4))
		: g.deck.length === 2
			? g.round === 0
				? 3
				: 5
			: 3 +
				Number(g.round >= Math.floor(g.deck.length / 3)) +
				Number(g.round >= Math.floor((2 * g.deck.length) / 3));
const bar = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
export const retention = 0.86;
export function calculate(g: Game, keep = retention): Round {
	const c = current(g),
		rule = c.intern.collectiu;
	if (
		g.posts.length !== g.teams.length ||
		g.posts.some(
			(p) =>
				p.choice &&
				!p.signals?.[0]?.hidden &&
				(p.grades.length !== 2 ||
					p.grades.some((n) => !Number.isInteger(n) || n < 1 || n > 10)),
		)
	)
		throw Error("Falten revisions");
	const before = g.teams.map((t) => t.stats),
		impact: string[] = [],
		variation = g.variation.slice(
			g.round * g.teams.length,
			(g.round + 1) * g.teams.length,
		);
	const rawPol: number[] = [];
	const active = g.posts.filter(
		(p, i) =>
			p.choice && !p.signals?.[0]?.hidden && !g.season?.channels[i].crisis,
	).length;
	const votes = (id: string) =>
		g.posts.filter(
			(p, i) =>
				p.choice === id &&
				!p.signals?.[0]?.hidden &&
				!option(c, before[i], id, g, i).alt,
		).length;
	const k = votes(rule.opcions[0]);
	const estimates = g.posts.map((p, i) => {
		const s = before[i],
			q = (p.grades[0] + p.grades[1]) / 2;
		const reach =
			(1000 + 0.4 * s.seguidors) *
			(1 + s.popularitat / 100 + s.polemica / 200) *
			variation[i] *
			(s.salutMental > 40 ? 1 : s.salutMental > 20 ? 0.9 : 0.75);
		return { q, reach: p.choice ? reach : 0 };
	});
	const solid =
		rule.tipus === "solidaritat" &&
		active > 1 &&
		k >= Math.max(3, Math.ceil(active / 2)) &&
		estimates.reduce(
			(n, x, i) =>
				n +
				(g.posts[i].choice === rule.opcions[0] &&
				!g.posts[i].signals?.[0]?.hidden &&
				!option(c, before[i], g.posts[i].choice, g, i).alt
					? x.reach
					: 0),
			0,
		) >= 20000;
	const mean = before.reduce((n, x) => n + x.seguidors, 0) / before.length;
	// A shared secondary has a single reach calculation and viral draw.
	const shared = g.posts.flatMap((post, owner) =>
		(post.signals ?? []).flatMap((signal, item) => {
			const partner = signal.coauthor;
			if (
				!item ||
				partner === undefined ||
				!before[partner] ||
				!post.choice ||
				!g.posts[partner]?.choice
			)
				return [];
			const grades = post.secondaryGrades?.[item - 1];
			if (
				!signal.hidden &&
				(grades?.length !== 2 ||
					grades.some((n) => !Number.isInteger(n) || n < 1 || n > 10))
			)
				throw Error("Falten revisions de la peça compartida");
			const q = signal.hidden
				? 0
				: ((grades?.[0] ?? 0) + (grades?.[1] ?? 0)) / 2;
			const m = modifiers(g, owner, item, q);
			const config = g.season?.exchange?.config;
			const total = audience(
				{ ...signal, joined: true },
				q,
				signal.hidden ? 0 : (estimates[owner].reach * m.factor) / 2,
				Math.max(0, before.length - 2),
				before[owner],
				g.teams[owner].profile,
				g.draws?.[g.round]?.[owner]?.[item],
				m.positive,
				0,
				(m.likes * (0.01 + 0.019 * m.quality)) / (0.01 + 0.019 * q),
				0,
				0,
				false,
				config?.viral,
				config?.social,
				config,
			);
			const a = before[owner].seguidors,
				b = before[partner].seguidors;
			const [first, second] = reparteix(total.likes, a, b);
			const [paidFirst, paidSecond] = reparteix(Math.round(total.paid), a, b);
			const weight = a + b === 0 ? 0.5 : a / (a + b);
			const share = (
				ratio: number,
				likes: number,
				paid: number,
				canonical: boolean,
			) => ({
				...total,
				likes,
				paid,
				totalLikes: canonical ? total.likes : undefined,
				views: total.views * ratio,
				followers: total.followers * ratio,
				popularity: total.popularity * ratio,
				controversy: total.controversy * ratio,
				health: total.health * ratio,
				trust: total.trust * ratio,
				interactions: total.interactions * ratio,
				reactionCodes: canonical ? total.reactionCodes : [],
			});
			return [
				{
					owner,
					partner,
					item,
					author: share(weight, first, paidFirst, true),
					guest: share(1 - weight, second, paidSecond, false),
					guestCost: signal.hidden
						? 0
						: signal.format === "video"
							? 6
							: signal.format === "foto"
								? 4
								: 2,
				},
			];
		}),
	);

	const details: Breakdown[] = [];
	const { signed, fmt } = display;
	const after = before.map((s, i) => {
		const p = g.posts[i];
		if (!p.choice) {
			impact.push("Ha passat el torn");
			details.push({
				pieces: [],
				carry: g.history[g.round - 1]?.details?.[i]?.carry ?? socialEffects([]),
				streak: g.history[g.round - 1]?.details?.[i]?.streak ?? 0,
				lines: Object.fromEntries(
					keys.map((k) => [
						k,
						"Torn sense publicar. Es manté el valor anterior.",
					]),
				) as Breakdown["lines"],
			});
			return { ...s };
		}
		const o = option(c, s, p.choice, g, i),
			e = o.effect,
			{ q, reach } = estimates[i];
		let pop = solid ? 3 : 0,
			cred = 0,
			pol = 0,
			health = 0,
			scale = 1,
			loss = 0,
			reason = solid ? "Solidaritat · +3 de popularitat" : "";
		if (
			active > 1 &&
			!p.signals?.[0]?.hidden &&
			!o.alt &&
			rule.opcions.includes(p.choice)
		) {
			switch (rule.tipus) {
				case "saturació":
					loss =
						Math.min(30, 5 * (k - 1)) *
						(1 - p.original.filter(Boolean).length * 0.25);
					if (loss) reason = `Saturació · −${loss}% de likes`;
					break;
				case "majoria":
				case "exclusivitat":
					if (rule.tipus === "majoria" ? k >= Math.ceil(active / 2) : k === 1) {
						pop = rule.efecte?.popularitat ?? 0;
						reason =
							(k === 1 && rule.tipus === "exclusivitat"
								? "Exclusivitat"
								: "Majoria") +
							" · +" +
							pop +
							" de popularitat";
					}
					break;
				case "polarització":
					if (rule.opcions.every((a) => votes(a) >= active / 4)) {
						pop = 6;
						pol = 10;
						health = -4;
						scale = 1.25;
						reason = "Debat polaritzat · +25% d’abast";
					}
					break;
				case "solidaritat":
					if (solid) {
						cred = 6;
						reason += " · solidaritat";
					}
					break;
			}
		}
		impact.push(reason);
		const prior = g.history[g.round - 1]?.details?.[i];
		const carry = prior?.carry ?? socialEffects([]);
		const boost =
			(mean ? 6 * Math.max(0, 1 - s.seguidors / mean) : 0) +
			Math.min(4, 2 * (prior?.streak ?? 0));
		let hits = 0;
		const pieces = [p.grades, ...(p.secondaryGrades ?? [])].map((grades, j) => {
			const joint = shared.find((x) => x.owner === i && x.item === j);
			if (joint) {
				if (joint.author.sign) hits++;
				return joint.author;
			}
			const signal =
				p.signals?.[j] ??
				(j
					? {}
					: {
							tags: p.tags,
							original: p.original.filter(Boolean).length,
							candidate: p.candidates?.filter(Boolean).length,
						});
			if (
				!signal.hidden &&
				(grades.length !== 2 ||
					grades.some((x) => !Number.isInteger(x) || x < 1 || x > 10))
			)
				throw Error("Falten revisions de la peça");
			const format = signal.story
				? "Història"
				: signal.poll
					? "Enquesta"
					: signal.editorial === "comunicat"
						? "Comunicat"
						: signal.editorial === "mem"
							? "Mem"
							: signal.format === "foto"
								? "Fotografia amb peu"
								: signal.format === "video"
									? "Vídeo curt"
									: "Tuit";
			const bonus =
				c.vista.bonus &&
				(c.vista.bonus.format === format ||
					(!signal.format && (signal.writtenBonus || p.writtenBonus)))
					? c.vista.bonus.likesNousPct
					: 0;
			const mod = j
				? 1
				: (1 + (e["likes nous"] ?? 0) / 100) *
					(1 - loss / 100) *
					(1 + bonus / 100);
			const avg = signal.hidden ? 0 : (grades[0] + grades[1]) / 2;
			const m = modifiers(g, i, j, avg);
			const rollPiece = (draw: Draw | undefined) =>
				audience(
					{ ...signal, joined: j === 0 && pair(g, i) },
					avg,
					signal.hidden
						? 0
						: reach *
								scale *
								m.factor *
								(j ? 0.5 : 1 + carry.abastPercent / 100),
					before.length - 1,
					s,
					g.teams[i].profile,
					draw,
					boost,
					hits,
					(m.likes * mod * (0.01 + 0.019 * m.quality)) / (0.01 + 0.019 * avg),
					(j ? 0 : carry.viralPositivaPP) + m.positive,
					j ? 0 : carry.viralGeneralPP,
					m.double,
					g.season?.exchange?.config.viral,
					g.season?.exchange?.config.social,
					g.season?.exchange?.config,
				);
			let piece = rollPiece(g.draws?.[g.round]?.[i]?.[j]);
			if (m.reroll) {
				const alt = rollPiece(m.reroll);
				if (alt.sign * alt.multiplier > piece.sign * piece.multiplier)
					piece = alt;
			}
			if (piece.sign) hits++;
			return piece;
		});
		const joined = shared.filter((x) => x.partner === i);
		const allPieces = [...pieces, ...joined.map((x) => x.guest)];
		const sum = (
			field:
				| "likes"
				| "followers"
				| "health"
				| "trust"
				| "popularity"
				| "controversy"
				| "interactions"
				| "paid"
				| "views",
		) => allPieces.reduce((n, p) => n + p[field], 0);
		const likes = sum("likes"),
			effects = socialEffects(allPieces);
		const money = liquida({
			saldo: Math.round(s.diners * 100),
			bonusLikesPercent: g.season && g.teams[i].profile === 5 ? 20 : 0,
			seguidors: s.seguidors,
			likesNous: Math.round(sum("paid")),
			altres: (e.diners ?? 0) * 100,
		});
		const delta = p.signals?.[0]?.hidden
			? 0
			: ((g.season && g.teams[i].profile === 0 && q < 5 ? 0.8 : 1) *
					(2000 * Math.sqrt((s.seguidors + 1000) / 11000) * (q - 5))) /
				5;
		const fromChoice = (s.seguidors * (e.seguidors ?? 0)) / 100;
		const social = (4 * sum("interactions")) / Math.max(1, before.length - 1);
		const rate = sum("views") ? (100 * likes) / sum("views") : 0;
		const wear = g.season
			? pieces.reduce(
					(n, x, j) => n + (x.hidden ? 0 : modifiers(g, i, j, x.q).cost),
					0,
				) + joined.reduce((sum, x) => sum + x.guestCost, 0)
			: p.signals?.[0]?.hidden
				? 0
				: 2;
		rawPol[i] =
			s.polemica +
			(e.polèmica ?? 0) +
			pol +
			sum("controversy") +
			effects.polemica;
		const result = {
			likes: s.likes + likes,
			seguidors: Math.max(
				0,
				Math.round(s.seguidors + fromChoice + delta + sum("followers")),
			),
			diners: money.saldoFinal / 100,
			premis: s.premis,
			popularitat: bar(
				keep * s.popularitat +
					rate +
					(e.popularitat ?? 0) +
					pop +
					sum("popularity") +
					social,
			),
			polemica: bar(
				s.polemica -
					10 +
					(e.polèmica ?? 0) +
					pol +
					sum("controversy") +
					effects.polemica,
			),
			credibilitat: bar(
				s.credibilitat +
					(e.credibilitat ?? 0) +
					cred +
					sum("trust") +
					effects.credibilitat,
			),
			salutMental: bar(
				s.salutMental -
					wear +
					(e["salut mental"] ?? 0) +
					health +
					sum("health") +
					effects.salut,
			),
		};
		const term = (name: string, n: number) =>
			n ? ` · ${name} ${signed(n)}` : "";
		const limits = (n: number) =>
			n === 100 ? " · Màxim 100" : n === 0 ? " · Mínim 0" : "";
		const lines = {
			seguidors: `Qualitat ${signed(delta)}${term("tria", fromChoice)}${term("viralitat", sum("followers"))}${result.seguidors ? "" : " · Mínim 0"}`,
			likes: `${fmt(Math.round(sum("views")))} visualitzacions · ${fmt(pieces[0].likes)} likes de la principal${term("secundàries", likes - pieces[0].likes)}${loss ? ` · Saturació −${fmt(loss)}%` : ""}${carry.abastPercent ? ` · Abast anterior +${carry.abastPercent}%` : ""}`,
			popularitat: `Pas del temps ${signed((keep - 1) * s.popularitat)}${term("resposta del públic", rate)}${term("tria", e.popularitat)}${term("grup", pop)}${term("viralitat", sum("popularity"))}${term("interaccions", social)}${limits(result.popularitat)}`,
			polemica: `Pas del temps −10${term("tria", e.polèmica)}${term("grup", pol)}${term("viralitat", sum("controversy"))}${term("reaccions", effects.polemica)}${limits(result.polemica)}`,
			premis: "Els guardons es lliuren a la gala final.",
			diners: `Comunitat +${fmt(money.ingressosComunitat / 100)} € · Likes +${fmt(money.ingressosLikes / 100)} € · Cost de vida −${fmt(money.costVida / 100)} €${e.diners ? ` · Tria ${signed(e.diners)} €` : ""}${pieces.some((p) => p.blocked) ? " · Peça desmonetitzada" : hits ? " · Rendiment viral reduït" : ""}${!result.diners ? " · Sense deute" : ""}`,
			credibilitat: `Tria ${signed(e.credibilitat ?? 0)}${term("grup", cred)}${term("viralitat", sum("trust"))}${limits(result.credibilitat)}`,
			salutMental: `Creació −${wear}${term("tria", e["salut mental"])}${term("grup", health)}${term("viralitat", sum("health"))}${term("suport", effects.salut)}${limits(result.salutMental)}`,
		};
		details.push({
			lines,
			pieces: allPieces,
			carry: effects,
			streak: allPieces.some((piece) => piece.sign) ? 0 : (prior?.streak ?? 0) + 1,
		});
		return result;
	});
	return finish(
		g,
		{
			rawPol,
			id: c.id,
			details,
			version: c.versio,
			posts: g.posts,
			before,
			after,
			variation,
			impact,
			earned: before.map(() => []),
		},
		unlocked(g),
		g.posts.map(
			(p, i) => !!p.choice && option(c, before[i], p.choice, g, i).alt,
		),
	);
}
export function leaders(values: number[], pool = values.map((_, i) => i)) {
	const max = Math.max(...pool.map((i) => values[i]));
	return pool.filter((i) => values[i] === max);
}
export function standings(teams: Team[]) {
	const first = leaders(teams.map((t) => t.done.length)),
		points = teams.map(() => 0);
	for (const key of keys) {
		const best = leaders(
			teams.map((t) => t.stats[key]),
			first,
		);
		if (best.length === 1) points[best[0]]++;
	}
	const tied = leaders(points, first),
		voters = teams.map((_, i) => i).filter((i) => !tied.includes(i));
	return { points, tied, voters };
}
export type Action = {
	tags?: Tag[];
	type:
		| "begin"
		| "next"
		| "submit"
		| "skip"
		| "grade"
		| "resolve"
		| "confirm"
		| "prizes"
		| "vote";
	sponsor?: boolean;
	verified?: boolean;
	creative?: boolean;
	eventProof?: boolean;
	value?: number;
	original?: boolean;
	candidate?: boolean;
	ids?: number[];
};
export function advance(g: Game, event: Action, revision: number): Game {
	if (g.revision !== revision || g.phase === "end") return g;
	const n = structuredClone(g),
		i = n.index,
		j = n.judge,
		v = event.value ?? -1;
	const first = n.posts.findIndex((p) => p.choice && !p.signals?.[0]?.hidden);
	switch (g.phase) {
		case "handoff":
			if (event.type !== "begin") return g;
			n.phase = "write";
			break;
		case "write": {
			if (!["submit", "skip"].includes(event.type)) return g;
			const skip = event.type === "skip";
			if (
				!skip &&
				(!g.draft.trim() ||
					g.draft.length > (g.writtenBonus ? 600 : 280) ||
					!choices(g, i).some((o) => o.id === g.choice))
			)
				return g;
			const a = n.season?.channels[i];
			if (a) {
				if (skip) a.plan = { rest: !a.crisis };
				else if (!validPlan(n, i, a.plan, n.draft)) return g;
			}
			n.posts.push({
				choice: skip ? "" : g.choice,
				body: skip ? "" : g.draft.trim(),
				...(g.writtenBonus && !skip ? { writtenBonus: true } : {}),
				grades: [],
				original: [],
			});
			n.choice = "";
			n.draft = "";
			delete n.writtenBonus;
			if (++n.index < n.teams.length) n.phase = "handoff";
			else {
				n.index = n.posts.findIndex((p) => p.choice);
				n.phase = n.index < 0 ? "check" : "judgeGate";
			}
			break;
		}
		case "judgeGate":
			if (event.type !== "begin") return g;
			n.phase = "judge";
			break;
		case "judge": {
			if (event.type !== "grade" || !Number.isInteger(v) || v < 1 || v > 10)
				return g;
			const selected = marks(event);
			if (!selected) return g;
			n.posts[i].tags ??= [];
			n.posts[i].tags.push(selected);
			n.posts[i].sponsor ||= !!event.sponsor;
			n.posts[i].verified ||= !!event.verified;
			n.posts[i].creative ||= !!event.creative;
			n.posts[i].eventProof ||= !!event.eventProof;
			n.posts[i].grades.push(v);
			n.posts[i].original.push(selected.includes("Original"));
			n.posts[i].candidates ??= [];
			n.posts[i].candidates?.push(selected.includes("Candidat a premi"));
			n.index = n.posts.findIndex(
				(p, k) => k > i && p.choice && !p.signals?.[0]?.hidden,
			);
			if (n.index < 0) {
				n.index = first;
				if (j === 0) {
					n.judge = 1;
					n.phase = "judgeGate";
				} else n.phase = "check";
			}
			break;
		}
		case "check": {
			if (event.type !== "resolve") return g;
			const r = calculate(n);
			n.history.push(r);
			n.teams.forEach((t, k) => {
				t.stats = { ...r.after[k] };
				if (n.posts[k].choice && !n.posts[k].signals?.[0]?.hidden)
					t.quality.push((n.posts[k].grades[0] + n.posts[k].grades[1]) / 2);
			});
			n.index = first;
			if (n.season) {
				n.teams.forEach((t, k) => {
					t.done.push(...r.earned[k]);
				});
				n.phase = "reveal";
				break;
			}
			n.phase = first < 0 ? "reveal" : "confirm";
			break;
		}
		case "confirm": {
			if (event.type !== "confirm") return g;
			const earned = event.ids ?? [];
			if (
				earned.length > 2 ||
				new Set(earned).size !== earned.length ||
				earned.some(
					(x) =>
						x < 0 ||
						x >= unlocked(g) ||
						!Number.isInteger(x) ||
						g.teams[i].done.includes(x),
				)
			)
				return g;
			n.teams[i].done.push(...earned);
			n.history[n.round].earned[i] = earned;
			n.index = n.posts.findIndex(
				(p, k) => k > i && p.choice && !p.signals?.[0]?.hidden,
			);
			if (n.index < 0) n.phase = "reveal";
			break;
		}
		case "reveal":
			if (event.type !== "next") return g;
			if (n.season) n.season = structuredClone(n.history[n.round].outcome);
			closeStories(n);
			if (n.round + 1 === n.deck.length) n.phase = "gala";
			else {
				n.round++;
				prepare(n);
				delete n.nextNews;
				n.posts = [];
				n.phase = "handoff";
				n.index = 0;
				n.judge = 0;
			}
			break;
		case "gala": {
			if (
				event.type !== "prizes" ||
				event.ids?.length !== 3 ||
				event.ids.some((x) => !Number.isInteger(x) || !n.teams[x])
			)
				return g;
			n.awards = event.ids;
			for (const id of n.awards) n.teams[id].stats.premis++;
			const { tied, voters } = standings(n.teams);
			n.phase = tied.length > 1 && voters.length ? "vote" : "end";
			break;
		}
		case "vote": {
			const { tied, voters } = standings(n.teams);
			if (event.type !== "vote" || !tied.includes(v)) return g;
			n.votes.push(v);
			if (n.votes.length === voters.length) n.phase = "end";
			break;
		}
		default:
			return g;
	}
	n.revision++;
	return n;
}
