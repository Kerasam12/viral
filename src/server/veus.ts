import people from "../../content/personatges.json" with { type: "json" };
import {
	cast,
	clampAffinity,
	type Line,
	profiles,
	relationship,
	script,
} from "../game/veus.ts";
import type { Cmd, Room } from "./sala.ts";

type Note = Line & {
	replies?: { team: number; body: string; hidden?: boolean }[];
	by?: string;
	hidden?: boolean;
	revision: number;
	votes: Record<number, number>;
	flags: number[];
};
export type Voices = {
	active: string[];
	owners: Record<string, string>;
	notes: Note[];
	memory: Record<number, Record<string, number>>;
	log: { round: number; by: string; actor: string; op: string; at: number }[];
};
export function prepareVoices(r: Room) {
	if (!r.game) return;
	const prev = r.voices;
	r.voices = {
		active: cast(r.game, prev?.active),
		owners: prev?.owners ?? {},
		notes: [],
		memory: prev?.memory ?? {},
		log: prev?.log ?? [],
	};
}
export function openVoices(r: Room) {
	if (!r.voices) prepareVoices(r);
	const v = r.voices;
	if (!v || !r.game) return;
	v.notes = script(r.game)
		.filter((x) => !v.owners[x.actor])
		.map((x) => ({ ...x, votes: {}, flags: [], revision: 0 }));
}
function visible(r: Room, n: Note) {
	return (
		!n.hidden &&
		(n.target === -1 ||
			(!!r.slots[n.target]?.pieces[n.item] &&
				!r.slots[n.target].pieces[n.item].hidden))
	);
}
const votes = (r: Room, k: number, actor: string) =>
	r.voices?.notes.reduce(
		(sum, n) =>
			sum + (visible(r, n) && n.actor === actor ? (n.votes[k] ?? 0) : 0),
		0,
	) ?? 0;
export function settleVoices(r: Room) {
	const v = r.voices,
		g = r.game;
	if (!v || !g) return;
	const channels = g.history[g.round].outcome?.channels;
	for (const k of r.teams.keys()) {
		v.memory[k] ??= {};
		const table = channels?.[k].affinity ?? v.memory[k];
		for (const actor of new Set(v.notes.map((n) => n.actor))) {
			const delta = votes(r, k, actor);
			if (delta) table[actor] = clampAffinity((table[actor] ?? 0) + delta);
		}
	}
}
export const actions = [
	"Publicació",
	"Respon",
	"Comparteix",
	"M’agrada",
	"No m’agrada",
	"Proposa col·laborar",
];
export function actVoice(
	r: Room,
	id: string,
	c: Cmd,
	now: number,
	online: string[],
) {
	const v = r.voices,
		g = r.game,
		m = r.members[id];
	if (!v || !g || !["creacio", "revisio", "mur"].includes(r.phase))
		return false;
	const actor = c.name;
	if (!profiles.some((x) => x.id === actor)) return false;
	const owner = v.owners[actor],
		cap = m.role === "cap",
		k = m.team;
	const n = v.notes[c.target];
	const valid =
		n &&
		Number.isInteger(c.target) &&
		n.actor === actor &&
		visible(r, n) &&
		n.revision === c.version;
	const channel = g.season?.channels[k];
	if (c.op === "voiceReply" && (channel?.plan.rest || channel?.crisis))
		return false;
	if (c.op === "voiceVote" && channel?.crisis) return false;
	if (c.op === "voiceReply") {
		if (
			r.phase !== "mur" ||
			!valid ||
			k < 0 ||
			!["principal", "ajudant"].includes(m.role) ||
			typeof c.body !== "string" ||
			!c.body.trim() ||
			c.body.length > 140 ||
			n.replies?.some((x) => x.team === k)
		)
			return false;
		n.replies ??= [];
		n.replies.push({ team: k, body: c.body.trim() });
		return true;
	}
	if (c.op === "voiceVote" || c.op === "voiceFlag") {
		if (
			r.phase !== "mur" ||
			k < 0 ||
			!valid ||
			!["principal", "ajudant"].includes(m.role)
		)
			return false;
		if (c.op === "voiceFlag") {
			if (n.flags.includes(k)) return false;
			n.flags.push(k);
			return true;
		}
		if (![0, 1, -2].includes(c.grade) || c.previous !== (n.votes[k] ?? 0))
			return false;
		n.votes[k] = c.grade;
		return true;
	}
	if (!cap) return false;
	const wall = r.phase === "mur";
	if (c.op === "voiceTake") {
		if (owner && online.includes(owner)) return false;
		v.owners[actor] = id;
	} else if (c.op === "voiceRelease") {
		if (owner !== id) return false;
		delete v.owners[actor];
	} else if (c.op === "voiceRemoveReply") {
		if (!wall || !valid || !Number.isInteger(c.item)) return false;
		const reply = n.replies?.[c.item];
		if (!reply || reply.hidden) return false;
		reply.hidden = true;
	} else if (c.op === "voiceHide") {
		if (!wall || !valid) return false;
		n.hidden = true;
	} else {
		if (
			!wall ||
			owner !== id ||
			typeof c.body !== "string" ||
			!c.body.trim() ||
			c.body.length > 180
		)
			return false;
		if (c.op === "voiceEdit") {
			if (!valid) return false;
			n.body = c.body.trim();
			n.revision++;
			n.votes = {};
			n.flags = [];
			delete n.replies;
			n.by = m.name;
		} else if (c.op === "voicePost") {
			if (
				!actions.includes(c.choice) ||
				v.notes.length >= 8 ||
				c.version !== v.notes.length
			)
				return false;
			if (c.choice === "Publicació") {
				if (c.target !== -1 || c.item !== 0) return false;
			} else if (
				!Number.isInteger(c.target) ||
				!Number.isInteger(c.item) ||
				!r.slots[c.target]?.pieces[c.item] ||
				r.slots[c.target].pieces[c.item].hidden
			)
				return false;
			if (
				v.notes.some(
					(x) =>
						x.actor === actor &&
						x.target === c.target &&
						x.item === c.item &&
						!x.hidden,
				)
			)
				return false;
			v.notes.push({
				actor,
				target: c.target,
				item: c.item,
				action: c.choice,
				body: c.body.trim(),
				by: m.name,
				votes: {},
				revision: 0,
				flags: [],
			});
		} else return false;
	}
	v.log.push({ actor, op: c.op, by: m.name, round: g.round, at: now });
	return true;
}
export function voiceView(r: Room, id: string, online: string[]) {
	const v = r.voices,
		g = r.game,
		m = r.members[id],
		cap = m.role === "cap",
		k = m.team;
	if (
		!g ||
		!v ||
		m.role === "pantalla" ||
		!["creacio", "revisio", "mur"].includes(r.phase) ||
		(!cap && r.phase !== "mur")
	)
		return;
	const notes = v.notes.flatMap((n, index) =>
		visible(r, n)
			? [
					{
						answered: n.replies?.some((x) => x.team === k),
						replies:
							n.replies?.flatMap((x, i) =>
								x.hidden ? [] : [{ index: i, team: x.team, body: x.body }],
							) ?? [],
						index,
						actor: n.actor,
						body: n.body,
						action: n.action,
						target: n.target,
						item: n.item,
						revision: n.revision,
						mine: k >= 0 ? (n.votes[k] ?? 0) : undefined,
						flagged: cap ? n.flags.length > 0 : n.flags.includes(k),
						by: cap ? n.by : undefined,
						likes: Object.values(n.votes).filter((x) => x === 1).length,
						dislikes: Object.values(n.votes).filter((x) => x === -2).length,
					},
				]
			: [],
	);
	const roster = profiles
		.filter(
			(x) =>
				cap ||
				x.kind === "Cau" ||
				v.active.includes(x.id) ||
				notes.some((n) => n.actor === x.id),
		)
		.map((x) => {
			const owner = v.owners[x.id],
				guide = cap
					? people.personatges.find((a) => a.id === x.id)?.guioIntern
					: undefined;
			const a =
				g.history[g.round]?.outcome?.channels[k] ?? g.season?.channels[k];
			const value = clampAffinity(
				(a?.affinity[x.id] ?? v.memory[k]?.[x.id] ?? 0) + votes(r, k, x.id),
			);
			const exact = g.season?.channels[k]?.items.some(
				(y) =>
					["radar1", "radar2"].includes(y.id) &&
					y.start <= g.round &&
					y.end >= g.round,
			);
			return {
				...x,
				active: v.active.includes(x.id),
				relation: k >= 0 ? relationship(value) : undefined,
				exact: k >= 0 && exact ? value : undefined,
				control: cap
					? {
							mine: owner === id,
							owner: r.members[owner]?.name,
							free: !owner || !online.includes(owner),
							voice: guide?.veu,
							goal: guide?.objectiu,
						}
					: undefined,
			};
		});
	return {
		notes,
		roster,
		canVote: k >= 0 && !g.season?.channels[k]?.crisis,
		canReply:
			k >= 0 &&
			!g.season?.channels[k]?.crisis &&
			!g.season?.channels[k]?.plan.rest,
		count: cap ? v.notes.length : undefined,
		log: cap ? v.log.slice(-12) : undefined,
	};
}
