import scouts from "../../content/cau.json" with { type: "json" };
import people from "../../content/personatges-publics.json" with {
	type: "json",
};
import cards from "../../content/situacions-globals.json" with { type: "json" };
import lines from "../../content/veus.json" with { type: "json" };
import type { Game } from "./partida.ts";
import { updates } from "./seguiments.ts";

export const profiles = [
	...people.personatges.map(({ id, perfil: p }) => ({
		id,
		name: p.nom,
		handle: p.usuari,
		bio: p.biografia,
		followers: p.seguidors,
		kind: p.tipus,
		network: p.xarxaPreferent,
	})),
	...scouts.comptes.map((p) => ({
		id: p.usuari,
		name: p.nom,
		handle: p.usuari,
		bio: p.bio,
		followers: null,
		kind: "Cau",
		network: p.xarxa,
	})),
];
export type Profile = (typeof profiles)[number];
export type Line = {
	actor: string;
	body: string;
	target: number;
	item: number;
	action: string;
};
export function relationship(n: number) {
	return n < -75
		? "Enemistat declarada"
		: n < -40
			? "Rivalitat"
			: n < -10
				? "Mala relació"
				: n <= 10
					? "Neutral"
					: n <= 40
						? "Bona relació"
						: n <= 75
							? "Amistat"
							: "Aliat incondicional";
}
export const clampAffinity = (n: number) => Math.max(-100, Math.min(100, n));
export function cast(g: Game, previous: string[] = []) {
	const first =
		cards.cartes.find((x) => x.id === g.deck[g.round])?.personatges ?? [];
	const ids = people.personatges.map((x) => x.id);
	const shift =
		(g.season?.seed ?? Math.round(g.variation[0] * 1000)) % ids.length;
	return [
		...new Set([
			...first,
			...previous,
			...ids.slice(shift),
			...ids.slice(0, shift),
		]),
	].slice(0, 8);
}
// Freeze once at opening. Only public, unmoderated pieces can anchor a reply.
export function script(g: Game): Line[] {
	const id = g.deck[g.round],
		card = cards.cartes.find((x) => x.id === id);
	const intro = lines.obertures[id as keyof typeof lines.obertures];
	if (!card || !intro) return [];
	const visible = g.posts.flatMap((p, k) =>
		p.choice && !p.signals?.[0]?.hidden ? [k] : [],
	);
	if (!visible.length) return [];
	const result: Line[] = [
		...updates(g)
			.slice(0, 1)
			.map((x) => ({
				actor: x.actor,
				body: `${x.name} · ${x.body}`,
				action: "Seguiment",
				target: -1,
				item: 0,
			})),
		{
			actor: intro.actor,
			body: intro.text,
			action: "Publicació",
			target: -1,
			item: 0,
		},
	];
	if (result.length > 1 && result[0].actor === intro.actor) result.shift();
	const second = card.personatges.find((x) => x !== intro.actor);
	const rank = (actor: string, k: number) => {
		const s = g.teams[k].stats,
			affinity = g.season?.channels[k].affinity[actor] ?? 0;
		return (
			s.popularitat +
			s.polemica +
			Math.abs(affinity) +
			(40 * ((k + g.round) % g.teams.length)) / g.teams.length
		);
	};
	const best = (actor: string, avoid = -1) =>
		[...visible]
			.filter((x) => visible.length === 1 || x !== avoid)
			.sort((a, b) => rank(actor, b) - rank(actor, a))[0];
	if (second) {
		const k = best(second),
			affinity = g.season?.channels[k].affinity[second] ?? 0;
		const variants = lines.variants[id as keyof typeof lines.variants];
		const choice = g.posts[k].choice;
		const conditional =
			Object.hasOwn(card.intern.requisits, choice) ||
			g.season?.channels[k].crisis;
		const ask =
			(!conditional && variants && Object.hasOwn(variants, choice)
				? variants[choice as keyof typeof variants]
				: undefined) ?? lines.repliques[second as keyof typeof lines.repliques];
		result.push({
			actor: second,
			body: ask,
			action:
				affinity > 10
					? "Comparteix"
					: affinity < -10
						? "Demana explicacions"
						: "Respon",
			target: k,
			item: 0,
		});
	}
	for (const scout of scouts.comptes) {
		const entry = scout.intervencions.find((x) => x.carta === id);
		if (entry)
			result.push({
				actor: scout.usuari,
				body: entry.text,
				action:
					entry.accio === "compartir"
						? "Comparteix"
						: entry.accio === "collaboracio"
							? "Proposa col·laborar"
							: "Respon",
				target: best(scout.usuari, result.at(-1)?.target),
				item: 0,
			});
	}
	return result;
}
