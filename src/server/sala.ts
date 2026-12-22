import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";
import { marks, type Tag } from "../game/etiquetes.ts";
import {
	advance,
	calculate,
	choices,
	createGame,
	current,
	type Game,
	keys,
	leaders,
	option,
	perfils,
	standings,
	unlocked,
} from "../game/partida.ts";
import { message, nominees, questions, reasons } from "../game/public.ts";
import {
	type Activation,
	activate,
	admin,
	answer,
	grant,
	highlights,
	personal,
	type SendGift,
	type Settings,
	settings,
	withdraw,
} from "../game/regals.ts";
import { position } from "../game/rellotge.ts";
import { updates } from "../game/seguiments.ts";
import {
	bulletin,
	buy,
	decline,
	evidence,
	hints,
	mailbox,
	type Plan,
	validPlan,
} from "../game/sencera.ts";
import {
	control,
	options,
	queue,
	type Remote,
	resetLive,
	seconds,
	workload,
} from "./direccio.ts";
import {
	actVoice,
	openVoices,
	prepareVoices,
	settleVoices,
	type Voices,
	voiceView,
} from "./veus.ts";
export type Role = "cap" | "principal" | "ajudant" | "pantalla";
type Member = { role: Role; team: number; name: string };
const mediaKey = randomBytes(32);
export const access = (session: string, file: string, expires: number) =>
	createHmac("sha256", mediaKey)
		.update(session)
		.update(`${file}.${expires}`)
		.digest("hex");
type Piece = {
	invited?: number;
	coauthor?: number;
	reposts?: number[];
	editorial?: "comunicat" | "mem";
	overlay?: string;
	sentAt?: number;
	story?: boolean;
	poll?: { options: [string, string]; votes: Record<number, number> };
	writtenBonus?: boolean;
	author?: number;
	forced?: number;
	media?: { ms?: number; id: string; kind: "foto" | "video" };
	comments?: {
		team: number;
		body: string;
		hidden: boolean;
		reported: boolean;
	}[];

	choice: string;
	body: string;
	assignees: string[];
	reviews: Record<
		string,
		{
			tags?: Tag[];
			sponsor?: boolean;
			verified?: boolean;
			creative?: boolean;
			eventProof?: boolean;
			grade: number;
			candidate?: boolean;
			original: boolean;
		}
	>;
	hidden: boolean;
	reported: boolean;
};
type Slot = {
	replacing?: number;
	approvedBy?: string;
	pending?: { piece: Piece; file: string; owner: string; fallback: boolean };
	notice?: string;
	version: number;
	pieces: Piece[];
	suggestions: Record<string, { body: string; choice: string }>;
	skipped: boolean;
};
type Phase =
	"vestibul" | "creacio" | "revisio" | "mur" | "gala" | "vot" | "final";
export type Room = {
	practice?: string[];
	practiceSeats?: Record<string, string>;
	voices?: Voices;
	remote?: Remote;
	newsPage?: number;
	firstNews?: string;
	corrections?: {
		by: string;
		at: number;
		round: number;
		target: number;
		item: number;
		before: number;
		after: number;
	}[];
	changes?: {
		by: string;
		at: number;
		round: number;
		target: number;
		item: number;
		before: number;
		after: number;
		reason: string;
	}[];
	config?: Settings;
	media: boolean;
	mediaRequests?: number[];
	code: string;
	expires: number;
	count: number;
	phase: Phase;
	epoch: number;
	deadline: number;
	paused: number;
	members: Record<string, Member>;
	teams: { name: string; profile: number; avatar?: number; photo?: string }[];
	tickets: Record<string, Member & { expires: number }>;
	slots: Slot[];
	game?: Game;
	receipts: Record<string, string[]>;
	ballots: Record<string, number[]>;
	votes: Record<string, number>;
	missions: number[][];
	reactions: Record<string, Record<string, number>>;
	archive: Piece[][];
};
export type Cmd = {
	coauthor?: number;
	editorial?: "comunicat" | "mem";
	overlay?: string;
	story?: boolean;
	poll?: string[];
	avatar?: number;
	writtenBonus?: boolean;
	tags?: Tag[];
	remoteRev?: number;
	config?: Settings;
	gift?: SendGift;
	activation?: Activation;
	accept?: boolean;
	previous?: number;
	partnerVersion?: number;
	fallback?: boolean;
	sponsor?: boolean;
	verified?: boolean;
	creative?: boolean;
	eventProof?: boolean;
	plan?: Plan;
	media?: boolean;
	file?: string;
	comment?: number;
	op: string;
	id: string;
	epoch: number;
	round: number;
	version: number;
	name: string;
	profile: number;
	count: number;
	key: string;
	code: string;
	ticket: string;
	target: number;
	item: number;
	grade: number;
	original: boolean;
	candidate?: boolean;
	choice: string;
	body: string;
	ids: number[];
};
export class Invalid extends Error {}
export function ensure(
	ok: unknown,
	msg = "Acció no permesa. Actualitza la sala.",
): asserts ok {
	if (!ok) throw new Invalid(msg);
}
export const digest = (s: string) =>
	createHash("sha256").update(s).digest("hex");
export const secret = () => randomBytes(24).toString("base64url");
const roll = () => randomInt(1000000) / 1000000;
const fresh = (): Slot => ({
	version: 0,
	pieces: [],
	suggestions: {},
	skipped: false,
});
const alias = (n: string) => {
	ensure(
		typeof n === "string" && n.trim().length > 0 && n.trim().length <= 22,
		"Escriu un àlies de fins a 22 caràcters.",
	);
	return n.trim();
};
const capIds = (r: Room) =>
	Object.keys(r.members).filter((k) => r.members[k].role === "cap");
export function create(code: string, id: string, c: Cmd, now: number): Room {
	ensure(Number.isInteger(c.count) && c.count >= 2 && c.count <= 8);
	let config: Settings | undefined;
	if (c.count >= 5)
		try {
			config = settings(c.config);
		} catch {
			throw new Invalid(
				"Comprova els límits i les rareses. Cada fila ha de sumar 100.",
			);
		}
	return {
		config,
		code,
		count: c.count,
		media: c.media === true,
		expires: now + 14400000,
		epoch: 0,
		phase: "vestibul",
		deadline: 0,
		paused: 0,
		members: { [id]: { role: "cap", team: -1, name: alias(c.name) } },
		teams: [],
		tickets: {},
		slots: [],
		receipts: {},
		ballots: {},
		missions: [],
		votes: {},
		reactions: {},
		archive: [],
	};
}
function team(r: Room, c: Cmd, i: number) {
	const name = alias(c.name);
	ensure(
		!r.teams.some(
			(t, k) => k !== i && t.name.toLowerCase() === name.toLowerCase(),
		),
		"Aquest nom ja està ocupat.",
	);
	const free = perfils
		.map((_, k) => k)
		.filter((k) => !r.teams.some((t, j) => i !== j && t.profile === k));
	ensure(free.length, "Ja hi ha nou equips. Demana una invitació privada.");
	r.teams[i] = {
		name,
		photo: r.teams[i]?.photo,
		avatar:
			typeof c.avatar === "number" &&
			Number.isInteger(c.avatar) &&
			c.avatar >= 0 &&
			c.avatar < 6
				? c.avatar
				: r.teams[i]?.avatar,
		profile: free.includes(c.profile)
			? c.profile
			: free[randomInt(free.length)],
	};
}
export function enter(r: Room, id: string, c: Cmd, now: number) {
	ensure(!r.members[id] && now < r.expires);
	if (c.op === "join") {
		ensure(r.phase === "vestibul", "La partida ja ha començat.");
		const i = r.teams.length;
		team(r, c, i);
		r.members[id] = { role: "principal", team: i, name: "Principal" };
	} else {
		ensure(typeof c.ticket === "string");
		const hash = digest(c.ticket),
			t = r.tickets[hash];
		ensure(t && t.expires > now, "Invitació caducada o utilitzada.");
		const { role, team: i } = t;
		let name = t.name;
		if (role === "cap") {
			name = alias(c.name);
			ensure(
				!capIds(r).some(
					(k) => r.members[k].name.toLowerCase() === name.toLowerCase(),
				),
				"Aquest cap ja existeix.",
			);
		}
		if (role === "ajudant")
			ensure(
				Object.values(r.members).filter((m) => m.team === i).length < 5,
				"Equip complet.",
			);
		if (role === "principal")
			for (const [k, m] of Object.entries(r.members))
				if (m.team === i && m.role === "principal") delete r.members[k];
		r.members[id] = { role, team: i, name };
		delete r.tickets[hash];
	}
}
function phase(r: Room, p: Phase) {
	if (p === "revisio")
		for (const slot of r.slots)
			for (const piece of slot.pieces) delete piece.invited;
	r.phase = p;
	r.epoch++;
}
function open(r: Room, now: number) {
	r.slots = r.teams.map(fresh);
	r.missions = r.teams.map(() => []);
	r.reactions = {};
	r.deadline = now + (r.config?.minutes ?? 4) * 60000;
	r.paused = 0;
	phase(r, "creacio");
	prepareVoices(r);
	resetLive(r, now);
	r.newsPage = 0;
}
const complete = (r: Room) =>
	r.slots.every(
		(s) =>
			!s.pending &&
			s.pieces.every((p) => p.hidden || Object.keys(p.reviews).length === 2),
	);
function settleGala(r: Room, online: string[], now: number) {
	const g = r.game;
	if (!g || r.phase !== "gala") return;
	if (
		capIds(r)
			.filter((k) => online.includes(k))
			.every((k) => r.ballots[k]) &&
		Object.keys(r.ballots).length >= 2
	) {
		const winners = nominees(g).map((list, j) => {
			const counts = list.map(
				({ team }) =>
					Object.values(r.ballots).filter((v) => v[j] === team).length,
			);
			return list[counts.indexOf(Math.max(...counts))].team;
		});
		r.game = advance(g, { type: "prizes", ids: winners }, g.revision);
		phase(r, r.game.phase === "vote" ? "vot" : "final");
		resetLive(r, now);
	}
}
function onlineTeam(r: Room, k: number, online: string[]) {
	return online.some(
		(id) => r.members[id]?.role === "principal" && r.members[id].team === k,
	);
}
function collaboration(r: Room, k: number) {
	const g = r.game,
		j = g?.season?.channels[k].plan.partner;
	if (
		!g ||
		j === undefined ||
		j === k ||
		g.season?.channels[j]?.plan.partner !== k
	)
		return;
	const a = r.slots[k].pieces[0],
		b = r.slots[j].pieces[0];
	if (!a || !b || a.hidden || b.hidden) return;
	const t = g.teams[k],
		n = t.done.includes(1) ? 4 : 1;
	if (n >= unlocked(g) || t.done.includes(n)) return;
	return {
		partner: j,
		version: r.slots[j].version,
		goal: perfils[t.profile].missions[n].objectiu,
		checked: !!r.slots[k].approvedBy,
	};
}
export function tick(r: Room, now: number, online: string[]) {
	settleGala(r, online, now);
	if (r.phase === "creacio" && !r.paused && now >= r.deadline)
		phase(r, "revisio");
	const caps = capIds(r).filter((k) => online.includes(k));
	if (r.phase === "creacio" || r.phase === "revisio")
		for (const s of r.slots)
			for (const p of s.pieces) {
				if (p.hidden) continue;
				for (const [i, k] of p.assignees.entries())
					if (!p.reviews[k] && !caps.includes(k)) {
						const next = caps
							.filter((x) => !p.assignees.includes(x))
							.sort((a, b) => workload(r, a) - workload(r, b))[0];
						if (next) p.assignees[i] = next;
					}
			}
}
export function usedSlots(r: Room, k: number) {
	return (
		(r.slots[k]?.pieces.length ?? 0) +
		r.slots.reduce(
			(count, slot) =>
				count + slot.pieces.filter((p) => p.coauthor === k).length,
			0,
		)
	);
}
function piece(r: Room, c: Cmd) {
	ensure(Number.isInteger(c.target) && Number.isInteger(c.item));
	const slot = r.slots[c.target],
		p = slot?.pieces[c.item];
	ensure(p && slot.version === c.version);
	return p;
}
function readEditorial(c: Cmd, attachment: Piece["media"]) {
	const editorial = c.editorial;
	if (editorial === undefined) return {};
	ensure(
		!c.story && !c.poll && (editorial === "comunicat" || editorial === "mem"),
		"Tria un sol format per a la publicació.",
	);
	if (editorial === "comunicat") {
		ensure(!attachment && !c.file, "El comunicat és un format de text.");
		return { editorial };
	}
	const overlay = typeof c.overlay === "string" ? c.overlay.trim() : "";
	ensure(
		attachment?.kind === "foto" && overlay.length > 0 && overlay.length <= 72,
		"El mem necessita una foto i un text de fins a 72 caràcters.",
	);
	return { editorial, overlay };
}
function readPoll(c: Cmd, attachment: Piece["media"]): Piece["poll"] {
	if (c.poll === undefined) return;
	ensure(
		!attachment &&
			!c.file &&
			Array.isArray(c.poll) &&
			c.poll.length === 2 &&
			c.poll.every(
				(x) => typeof x === "string" && x.trim().length > 0 && x.length <= 60,
			),
		"Escriviu dues opcions per a l’enquesta, de fins a 60 caràcters.",
	);
	const [a, b] = c.poll.map((x) => x.trim());
	ensure(
		a.toLocaleLowerCase("ca") !== b.toLocaleLowerCase("ca"),
		"Les dues opcions han de ser diferents.",
	);
	return { options: [a, b], votes: {} };
}
function signals(r: Room, k: number) {
	return r.slots[k].pieces.map((p, j) => {
		const reviews = Object.values(p.reviews);
		return {
			tags: reviews.map((a) => a.tags ?? []),
			forced: p.forced,
			hidden: p.hidden,
			format: p.media?.kind,
			coauthor: p.coauthor,
			editorial: p.editorial,
			story: p.story,
			poll: Boolean(p.poll),
			writtenBonus: p.writtenBonus,
			original: reviews.filter((a) => a.original).length,
			candidate: reviews.filter((a) => a.candidate).length,
			shares: p.hidden ? [] : (p.reposts ?? []),
			votes: p.hidden ? {} : (r.reactions[`${k}-${j}`] ?? {}),
			comments: p.hidden
				? []
				: (p.comments
						?.filter((a) => !a.hidden && a.team !== k && a.team !== p.coauthor)
						.map((a) => a.team) ?? []),
		};
	});
}
// El mur es recalcula des del marcador inicial, mai a partir de la previsió anterior.
function refreshWall(r: Room) {
	const g = r.game;
	if (!g || r.phase !== "mur") return;
	const previous = g.history[g.round];
	const posts = g.posts.map((p, k) => ({ ...p, signals: signals(r, k) }));
	const round = calculate({
		...g,
		posts,
		teams: g.teams.map((t, k) => ({
			...t,
			done: t.done.filter((x) => !previous.earned[k].includes(x)),
			stats: previous.before[k],
		})),
	});
	if (!g.season)
		round.earned = previous.earned.map((ids, k) =>
			posts[k].signals[0]?.hidden ? [] : ids,
		);
	g.teams.forEach((t, k) => {
		t.done = t.done
			.filter((x) => !previous.earned[k].includes(x))
			.concat(round.earned[k]);
	});
	g.history[g.round] = round;
	g.posts = posts;
	g.teams.forEach((t, k) => {
		t.stats = { ...round.after[k] };
	});
}
function resolveRound(r: Room) {
	const g = r.game;
	ensure(g);
	g.phase = "check";
	g.posts = r.slots.map((s, k) => {
		const p = s.pieces[0],
			reviews = Object.values(p?.reviews ?? {});
		return {
			attachment: p?.media,
			body: p?.body ?? "",
			cooperation: collaboration(r, k)?.checked,
			sponsor: reviews.some((x) => x.sponsor),
			verified: reviews.some((x) => x.verified),
			creative: reviews.some((x) => x.creative),
			eventProof: reviews.some((x) => x.eventProof),
			signals: signals(r, k),
			choice: p?.choice ?? "",
			grades: reviews.map((x) => x.grade),
			secondaryGrades: s.pieces
				.slice(1)
				.map((a) => Object.values(a.reviews).map((x) => x.grade)),
			original: reviews.map((x) => x.original),
		};
	});
	let out = advance(g, { type: "resolve" }, g.revision);
	while (out.phase === "confirm") {
		const next = advance(
			out,
			{ type: "confirm", ids: r.missions[out.index] },
			out.revision,
		);
		ensure(next !== out);
		out = next;
	}
	r.game = out;
	r.archive.push(r.slots.flatMap((s) => s.pieces));
	phase(r, "mur");
	openVoices(r);
}
export function command(
	r: Room,
	id: string,
	c: Cmd,
	now: number,
	online: string[],
	attachment?: Piece["media"],
) {
	const m = r.members[id];
	ensure(m);
	const cap = m.role === "cap",
		main = m.role === "principal",
		i = m.team,
		g = r.game,
		s = r.slots[i];
	const writing = r.phase === "creacio",
		judging = writing || r.phase === "revisio";
	ensure(
		c.epoch === r.epoch && c.round === (g?.round ?? -1),
		"La fase ha canviat. Actualitza la sala.",
	);
	if (c.op === "enableMedia") {
		ensure(cap && (r.phase === "vestibul" || writing) && c.media === true);
		r.media = true;
		delete r.mediaRequests;
		return;
	}
	if (c.op === "requestMedia") {
		ensure(main && writing && !r.media);
		r.mediaRequests ??= [];
		if (!r.mediaRequests.includes(i)) r.mediaRequests.push(i);
		return;
	}
	if (c.op === "clearPhoto") {
		const target = cap ? c.target : i;
		ensure((cap || main) && Number.isInteger(target) && r.teams[target]);
		delete r.teams[target].photo;
		return;
	}
	if (c.op === "invite") {
		const role = c.choice;
		ensure(
			(cap &&
				(role === "cap" || role === "pantalla" || role === "principal")) ||
				(main && role === "ajudant"),
		);
		const target =
			role === "ajudant" ? i : role === "principal" ? c.target : -1;
		ensure(
			Number.isInteger(target) && (role !== "principal" || r.teams[target]),
		);
		const token = secret();
		for (const [k, t] of Object.entries(r.tickets))
			if (
				t.expires <= now ||
				(role === "principal" && t.role === role && t.team === target)
			)
				delete r.tickets[k];
		r.tickets[digest(token)] = {
			role,
			team: target,
			name: role,
			expires: now + 120000,
		};
		return token;
	}
	if (c.op === "remove") {
		ensure(
			cap &&
				r.phase === "vestibul" &&
				Number.isInteger(c.target) &&
				r.teams[c.target]?.name === c.name &&
				c.target >= 0 &&
				c.target < r.teams.length,
		);
		r.teams.splice(c.target, 1);
		for (const [k, member] of Object.entries(r.members)) {
			if (member.team === c.target) delete r.members[k];
			else if (member.team > c.target) member.team--;
		}
		for (const [k, t] of Object.entries(r.tickets))
			if (t.team >= 0) delete r.tickets[k];
		r.epoch++;
		return;
	}
	if (c.op === "edit") {
		ensure(main && r.phase === "vestibul");
		team(r, c, i);
		return;
	}
	if (c.op === "news") {
		const choices = options(r);
		ensure(cap && choices && c.version === choices.page);
		if (c.choice === "more") {
			r.newsPage = choices.page + 1;
			return;
		}
		const selected =
			c.choice === "auto"
				? g
					? undefined
					: choices.all[Math.floor(roll() * choices.all.length)].id
				: c.choice;
		ensure(c.choice === "auto" || choices.all.some((x) => x.id === selected));
		if (g) {
			g.nextNews = selected;
			refreshWall(r);
		} else r.firstNews = selected;
		r.newsPage = choices.page + 1;
		return;
	}
	if (c.op === "start") {
		ensure(
			cap &&
				r.phase === "vestibul" &&
				r.teams.length >= 2 &&
				capIds(r).filter((k) => online.includes(k)).length >= 2,
			"Calen dos caps connectats i dos equips.",
		);
		r.game = createGame(
			r.teams,
			r.count,
			roll,
			r.count >= 5,
			r.config,
			r.firstNews,
		);
		open(r, now);
		return;
	}
	ensure(g);
	if (c.op.startsWith("voice")) {
		ensure(
			actVoice(r, id, c, now, online),
			"El compte o la peça han canviat. Actualitza la sala i revisa els permisos.",
		);
		return;
	}
	if (c.op === "remote") {
		ensure(
			(cap && c.choice !== "error") ||
				(m.role === "pantalla" && c.choice === "error"),
		);
		ensure(
			control(r, c, now),
			"El comandament ha canviat. Actualitza la sala.",
		);
		return;
	}
	if (c.op === "viral") {
		ensure(
			cap &&
				r.phase === "mur" &&
				[-10, -5, -2, 0, 2, 5, 10].includes(c.grade) &&
				typeof c.body === "string" &&
				c.body.trim() &&
				c.body.length <= 120,
		);
		const p = piece(r, c),
			v = g.history[g.round].details?.[c.target]?.pieces[c.item];
		ensure(!p.hidden && v && c.previous === v.sign * v.multiplier);
		r.changes ??= [];
		r.changes.push({
			by: m.name,
			at: now,
			round: g.round,
			target: c.target,
			item: c.item,
			before: c.previous,
			after: c.grade,
			reason: c.body.trim(),
		});
		p.forced = c.grade;
		refreshWall(r);
		return;
	}
	if (c.op === "assign") {
		ensure(cap && judging);
		const p = piece(r, c),
			next = capIds(r).find(
				(k) => r.members[k].name === c.name && online.includes(k),
			);
		const index = p.assignees.findIndex(
			(k) => !p.reviews[k] && r.members[k]?.name === c.choice,
		);
		ensure(!p.hidden && next && index >= 0 && !p.assignees.includes(next));
		p.assignees[index] = next;
		return;
	}
	const channel = g.season?.channels[i];
	if (s?.pending)
		ensure(
			![
				"send",
				"extra",
				"skip",
				"suggest",
				"activate",
				"answer",
				"buy",
				"decline",
			].includes(c.op),
			"Ja hi ha una publicació confirmada en curs.",
		);
	if (["grant", "withdraw", "activate", "answer"].includes(c.op)) {
		ensure(writing && !r.paused && now < r.deadline && g.season?.exchange);
		if (c.op === "grant") {
			ensure(
				cap &&
					c.gift &&
					grant(
						g,
						c.gift,
						m.name,
						r.slots.map((x) => !!x.pending || !!x.pieces.length || x.skipped),
					),
				"Revisa els destinataris, la ronda i el límit de regals. Un canal que ja ha publicat ha d’esperar la ronda següent.",
			);
			return;
		}
		if (c.op === "withdraw") {
			ensure(
				cap && withdraw(g, c.item, m.name),
				"No es pot retirar un regal ja utilitzat.",
			);
			return;
		}
		ensure(
			main && s && !s.skipped && !s.pieces.length && s.version === c.version,
		);
		ensure(
			c.op === "activate"
				? c.activation && activate(g, i, c.activation)
				: answer(g, i, c.accept as boolean),
			"L’acció ja no està disponible. Comprova l’inventari i la ronda.",
		);
		return;
	}
	if (c.op === "buy" || c.op === "decline") {
		ensure(
			main &&
				writing &&
				!r.paused &&
				now < r.deadline &&
				s &&
				!s.skipped &&
				!s.pieces.length &&
				(c.op !== "buy" ||
					(!s.pending && (c.target === undefined || c.target === i))) &&
				s.version === c.version &&
				(c.op === "buy" ? buy : decline)(g, i, c.choice),
			"Compra no disponible. Revisa el saldo i les tres places permanents.",
		);
		return;
	}
	if (c.op === "pause" || c.op === "resume") {
		ensure(cap && writing);
		if (c.op === "pause") {
			ensure(!r.paused);
			r.paused = r.deadline - now;
		} else {
			ensure(r.paused);
			r.deadline = now + r.paused;
			r.paused = 0;
		}
		r.epoch++;
		return;
	}
	if (c.op === "extend") {
		ensure(cap && writing && !r.paused);
		r.deadline += 60000;
		r.epoch++;
		return;
	}
	if (c.op === "close") {
		ensure(cap && writing && !r.paused);
		r.deadline = Math.min(now, r.deadline);
		phase(r, "revisio");
		return;
	}
	if (c.op === "reopenPiece") {
		ensure(cap && writing && !r.paused && now < r.deadline);
		const p = piece(r, c),
			slot = r.slots[c.target];
		ensure(
			!slot.pending &&
				slot.replacing === undefined &&
				!p.hidden &&
				p.coauthor === undefined,
		);
		slot.replacing = c.item;
		slot.version++;
		return;
	}
	if (c.op === "replace" || c.op === "keep") {
		ensure(
			main &&
				writing &&
				!r.paused &&
				now < r.deadline &&
				s &&
				!s.pending &&
				s.version === c.version &&
				s.replacing !== undefined &&
				s.replacing === c.item,
		);
		const old = s.pieces[c.item];
		ensure(
			old.coauthor === undefined,
			"Aquesta peça té dos autors i ja està confirmada.",
		);
		if (c.op === "replace") {
			ensure(
				typeof c.body === "string" &&
					c.body.trim() &&
					c.body.length <= (attachment ? 280 : 600),
			);
			const story = c.story === true;
			ensure(
				!story || attachment,
				"Una història necessita una foto o un vídeo.",
			);
			const poll = readPoll(c, attachment);
			const editorial = readEditorial(c, attachment);
			r.archive.push([old]);
			s.pieces[c.item] = {
				author: i,
				choice: old.choice,
				...editorial,
				sentAt: now,
				story,
				poll,
				body: c.body.trim(),
				writtenBonus: c.item === 0 && c.writtenBonus === true,
				media: attachment,
				assignees: [...old.assignees],
				reviews: {},
				hidden: false,
				reported: false,
			};
			if (c.item === 0) {
				delete s.approvedBy;
				for (const [k, a] of (g.season?.channels ?? []).entries())
					if (a.plan.partner === i) delete r.slots[k].approvedBy;
				r.missions[i] = [];
			}
		}
		delete s.replacing;
		s.version++;
		return;
	}
	if (c.op === "reopen") {
		ensure(
			cap &&
				writing &&
				Number.isInteger(c.target) &&
				r.slots[c.target]?.version === c.version,
		);
		const old = r.slots[c.target];
		ensure(
			old.pieces.every((p) => p.coauthor === undefined) &&
				!r.slots.some((slot) =>
					slot.pieces.some((p) => p.coauthor === c.target),
				),
			"Aquest canal té una peça compartida confirmada.",
		);
		ensure(!old.pending, "Hi ha una càrrega confirmada en curs.");
		for (const [k, a] of (g.season?.channels ?? []).entries())
			if (a.plan.partner === c.target) delete r.slots[k].approvedBy;
		r.archive.push(old.pieces);
		r.slots[c.target] = { ...fresh(), version: old.version + 1 };
		r.missions[c.target] = [];
		const a = g.season?.channels[c.target];
		if (a) a.plan = {};
		return;
	}
	if (["send", "skip", "suggest", "extra"].includes(c.op)) {
		ensure(
			writing &&
				!r.paused &&
				now < r.deadline &&
				s &&
				!s.skipped &&
				s.replacing === undefined &&
				s.version === c.version,
		);
		if (c.op === "skip") {
			ensure(main && !s.pieces.length);
			if (channel) channel.plan = { rest: !channel.crisis };
			s.skipped = true;
			return;
		}
		ensure(
			typeof c.body === "string" &&
				c.body.trim() &&
				c.body.length <= (attachment ? 280 : 600) &&
				choices(g, i).some((o) => o.id === c.choice),
		);
		const body = c.body.trim(),
			choice = c.choice;
		if (c.op === "suggest") {
			ensure(m.role === "ajudant" && !s.pieces.length);
			s.suggestions[id] = { body, choice };
			return;
		}
		ensure(
			main &&
				(c.op === "send"
					? s.pieces.length === 0
					: s.pieces.length > 0 &&
						usedSlots(r, i) < 3 &&
						c.item === s.pieces.length &&
						choice === s.pieces[0].choice),
		);
		const story = c.story === true;
		ensure(!story || attachment, "Una història necessita una foto o un vídeo.");
		const poll = readPoll(c, attachment);
		const editorial = readEditorial(c, attachment);
		const invited = c.coauthor;
		if (invited !== undefined)
			ensure(
				c.op === "extra" &&
					Number.isInteger(invited) &&
					invited !== i &&
					r.teams[invited] &&
					!channel?.crisis &&
					!g.season?.channels[invited]?.crisis,
				"Tria un altre equip disponible per compartir aquesta secundària.",
			);
		if (channel && c.op === "send") {
			const plan = c.plan ?? {};
			ensure(
				validPlan(g, i, plan, body),
				"Revisa la resposta privada o inclou el nom de la marca.",
			);
			channel.plan = structuredClone(plan);
		}
		if (channel?.crisis) ensure(c.op !== "extra");
		const caps = capIds(r),
			load = (k: string) =>
				workload(r, k) +
				(3 * r.archive.flat().filter((p) => p.assignees.includes(k)).length) /
					Math.max(1, r.teams.length) +
				5 *
					r.archive
						.flat()
						.filter((p) => p.author === i && p.assignees.includes(k)).length;
		const shuffled = caps
			.map((k) => ({
				k,
				rank: load(k) + (online.includes(k) ? 0 : 10000) + roll(),
			}))
			.sort((a, b) => a.rank - b.rank);
		s.pieces.push({
			author: i,
			...editorial,
			sentAt: now,
			invited,
			media: attachment,
			story,
			poll,
			writtenBonus: c.op === "send" && c.writtenBonus === true,
			body,
			choice,
			assignees: shuffled.slice(0, 2).map((x) => x.k),
			reviews: {},
			hidden: false,
			reported: false,
		});
		s.suggestions = {};
		return;
	}
	if (c.op === "cooperation") {
		const pair = collaboration(r, c.target);
		ensure(
			cap &&
				judging &&
				pair &&
				c.version === r.slots[c.target].version &&
				c.partnerVersion === pair.version &&
				typeof c.accept === "boolean" &&
				pair.checked !== c.accept,
		);
		r.slots[c.target].approvedBy = c.accept ? id : undefined;
		return;
	}
	if (c.op === "correct") {
		const p = piece(r, c),
			own = p.reviews[id];
		ensure(
			cap &&
				judging &&
				own &&
				own.grade === c.previous &&
				Number.isInteger(c.grade) &&
				c.grade >= 1 &&
				c.grade <= 10,
		);
		r.corrections ??= [];
		r.corrections.push({
			by: m.name,
			at: now,
			round: g.round,
			target: c.target,
			item: c.item,
			before: own.grade,
			after: c.grade,
		});
		own.grade = c.grade;
		return;
	}
	if (c.op === "grade") {
		const p = piece(r, c);
		ensure(
			cap &&
				judging &&
				!p.hidden &&
				p.assignees.includes(id) &&
				!p.reviews[id] &&
				Number.isInteger(c.grade) &&
				c.grade >= 1 &&
				c.grade <= 10,
		);
		const selected = marks(c);
		ensure(selected, "Tria com a màxim tres etiquetes diferents.");
		p.reviews[id] = {
			tags: selected,
			grade: c.grade,
			sponsor: c.sponsor === true,
			verified: c.verified === true,
			creative: c.creative === true,
			eventProof: c.eventProof === true,
			original: selected.includes("Original"),
			candidate: selected.includes("Candidat a premi"),
		};
		return;
	}
	if (c.op === "missions") {
		ensure(!g.season);
		ensure(
			cap &&
				judging &&
				Number.isInteger(c.target) &&
				r.slots[c.target]?.pieces.length &&
				c.version === r.slots[c.target].version,
		);
		const ids = c.ids,
			t = g.teams[c.target];
		ensure(
			Array.isArray(ids) &&
				ids.length <= 2 &&
				new Set(ids).size === ids.length &&
				ids.every(
					(x) =>
						Number.isInteger(x) &&
						x >= 0 &&
						x < unlocked(g) &&
						!t.done.includes(x),
				),
		);
		r.missions[c.target] = ids;
		return;
	}
	if (c.op === "resolve") {
		ensure(
			cap && r.phase === "revisio" && complete(r),
			"Falten valoracions o la ronda ja està resolta.",
		);
		resolveRound(r);
		resetLive(r, now);
		return;
	}
	if (c.op === "hide") {
		ensure(cap);
		const d = r.remote,
			list = queue(r),
			pos = d && position(list, d, now);
		const at = list.findIndex(
			(x) => x.target === c.target && x.item === c.item,
		);
		if (d && pos && at >= 0 && at <= pos.index) {
			d.start += at === pos.index ? pos.elapsed : list[at].ms;
			d.rev++;
		}
		piece(r, c).hidden = true;
		refreshWall(r);
		return;
	}
	if (c.op === "coauthorReply") {
		const p = piece(r, c);
		ensure(
			main &&
				writing &&
				!r.paused &&
				now < r.deadline &&
				c.item > 0 &&
				r.slots[c.target].replacing !== c.item &&
				!p.hidden &&
				p.invited === i &&
				p.coauthor === undefined,
		);
		if (c.accept === true) {
			ensure(
				s?.pieces[0] &&
					!s.pieces[0].hidden &&
					!s.pending &&
					!s.skipped &&
					!channel?.crisis &&
					usedSlots(r, i) < 3,
				"Publica la principal i deixa una plaça secundària lliure abans d’acceptar.",
			);
			p.coauthor = i;
		}
		delete p.invited;
		return;
	}
	if (c.op === "repost") {
		const p = piece(r, c);
		ensure(
			main &&
				!s?.skipped &&
				r.phase === "mur" &&
				!p.hidden &&
				!p.story &&
				i !== c.target &&
				p.coauthor !== i &&
				!channel?.crisis &&
				!channel?.plan.rest,
			"Pots republicar una peça visible d’un altre canal. Les històries són temporals.",
		);
		p.reposts = (p.reposts ?? []).filter((k) => k !== i);
		if (c.accept === true) p.reposts.push(i);
		refreshWall(r);
		return;
	}
	if (c.op === "pollVote") {
		const p = piece(r, c);
		ensure(
			main &&
				r.phase === "mur" &&
				i !== c.target &&
				p.coauthor !== i &&
				!channel?.crisis &&
				!p.hidden &&
				p.poll &&
				(c.grade === 0 || c.grade === 1),
		);
		p.poll.votes[i] = c.grade;
		return;
	}
	if (c.op === "comment" || c.op === "hideComment" || c.op === "flagComment") {
		const p = piece(r, c);
		ensure(r.phase === "mur" && !p.hidden);
		p.comments ??= [];
		if (c.op === "comment") {
			ensure(!channel?.crisis && !channel?.plan.rest);
			ensure(
				i >= 0 &&
					typeof c.body === "string" &&
					c.body.trim().length > 0 &&
					c.body.length <= 180,
			);
			ensure(
				p.comments.filter((a) => a.team === i).length < 10,
				"Màxim de deu comentaris per equip i peça.",
			);
			p.comments.push({
				team: i,
				body: c.body.trim(),
				hidden: false,
				reported: false,
			});
		} else {
			const a = p.comments[c.comment ?? -1];
			ensure(a && !a.hidden && Number.isInteger(c.comment));
			if (c.op === "hideComment") {
				ensure(cap);
				a.hidden = true;
			} else {
				ensure(i >= 0);
				a.reported = true;
			}
		}
		refreshWall(r);
		return;
	}
	if (c.op === "report" || c.op === "react") {
		const p = piece(r, c);
		ensure(i >= 0 && r.phase === "mur" && !p.hidden);
		if (c.op === "report") {
			p.reported = true;
			return;
		}
		ensure(!channel?.crisis);
		ensure(
			i !== c.target &&
				p.coauthor !== i &&
				[1, -1, 2, 3, 4, 5, 6].includes(c.grade),
		);
		const key = `${c.target}-${c.item}`;
		r.reactions[key] ??= {};
		const reactions = r.reactions[key];
		reactions[i] = c.grade;
		refreshWall(r);
		return;
	}
	if (c.op === "next") {
		ensure(cap && r.phase === "mur");
		settleVoices(r);
		r.game = advance(g, { type: "next" }, g.revision);
		if (r.game.phase === "gala") {
			phase(r, "gala");
			resetLive(r, now);
		} else open(r, now);
		return;
	}
	if (c.op === "award") {
		ensure(
			cap &&
				r.phase === "gala" &&
				!r.ballots[id] &&
				Array.isArray(c.ids) &&
				c.ids.length === 3 &&
				nominees(g).every((list, j) =>
					list.some(({ team }) => team === c.ids[j]),
				),
		);
		r.ballots[id] = c.ids;
		settleGala(r, online, now);
		return;
	}
	if (c.op === "vote" || c.op === "abstain") {
		const { tied, voters } = standings(g.teams);
		ensure(
			r.phase === "vot" &&
				(c.op === "vote"
					? main &&
						voters.includes(i) &&
						tied.includes(c.target) &&
						r.votes[i] === undefined
					: cap &&
						voters.includes(c.target) &&
						!onlineTeam(r, c.target, online) &&
						r.votes[c.target] === undefined),
		);
		if (c.op === "vote") r.votes[i] = c.target;
		else r.votes[c.target] = -1;
		if (voters.every((k) => r.votes[k] !== undefined)) {
			g.votes = Object.values(r.votes).filter((v) => v >= 0);
			g.phase = "end";
			phase(r, "final");
			resetLive(r, now);
		}
		return;
	}
	throw new Invalid("Ordre desconeguda.");
}
export function view(r: Room, id: string, now: number, online: string[]) {
	const m = r.members[id];
	ensure(m);
	const g = r.game,
		cap = m.role === "cap",
		i = m.team,
		main = m.role === "principal",
		slot = r.slots[i],
		card = g && current(g);
	const visible = ["mur", "gala", "vot", "final"].includes(r.phase);
	const gameEnd = g && r.phase === "final",
		rank = g && standings(g.teams);
	const winners =
		gameEnd && rank
			? leaders(
					g.teams.map((_, k) => g.votes.filter((v) => v === k).length),
					rank.tied,
				)
			: [];
	const caps = capIds(r).filter((k) => online.includes(k));
	return {
		presence:
			m.role === "pantalla"
				? {
						teams: r.teams.filter((_, k) => onlineTeam(r, k, online)).length,
						participants: online.filter(
							(device) =>
								r.members[device]?.role === "principal" ||
								r.members[device]?.role === "ajudant",
						).length,
					}
				: undefined,
		full: !!g?.season,
		voices: voiceView(r, id, online),
		remote: cap || m.role === "pantalla" ? r.remote : undefined,
		playlist: cap || m.role === "pantalla" ? queue(r) : [],
		finalists:
			g && (r.phase === "gala" || gameEnd) && m.role === "pantalla"
				? nominees(g).map((list) =>
						list.map((x) => x.team).sort((a, b) => a - b),
					)
				: undefined,
		changes: cap ? r.changes : undefined,
		corrections: cap
			? r.corrections?.filter((x) => x.by === m.name)
			: undefined,
		news: cap ? options(r) : undefined,
		staff: cap
			? caps.map((k) => ({ name: r.members[k].name, seconds: workload(r, k) }))
			: undefined,

		debrief:
			cap && gameEnd
				? g.history.map((h, n) => ({
						round: n + 1,
						title: current({ ...g, round: n }).vista.titol,
						published: h.details?.reduce(
							(a, d) => a + (d?.pieces.filter((p) => !p.hidden).length ?? 0),
							0,
						),
						viral: h.details?.reduce(
							(a, d) =>
								a +
								(d?.pieces.filter((p) => !p.hidden && p.sign !== 0).length ??
									0),
							0,
						),
						earned: h.earned.flat().length,
					}))
				: undefined,
		gifts: cap && g ? admin(g) : undefined,
		inventory: g && i >= 0 ? personal(g, i) : undefined,
		spotlights:
			g && r.phase === "mur"
				? highlights(g).map((x) => ({
						...x,
						refs: x.refs.map((y) => ({
							...y,
							media: y.media
								? {
										...y.media,
										expires: now + 60000,
										access: access(id, y.media.id, now + 60000),
									}
								: undefined,
						})),
					}))
				: [],
		bulletin: g && bulletin(g),
		developments: g ? updates(g) : [],
		box: g && i >= 0 ? mailbox(g, i) : undefined,
		campaignResult:
			g && i >= 0 && visible
				? g.history[g.round]?.outcome?.channels[i].campaignResult
				: undefined,
		report:
			g && i >= 0 && visible
				? g.history[g.round]?.outcome?.channels[i].log
				: undefined,
		code: r.code,
		media: !!r.media,
		coauthorOffers:
			main && r.phase === "creacio"
				? r.slots.flatMap((slot, k) =>
						slot.pieces.flatMap((p, item) =>
							p.invited === i && !p.hidden
								? [
										{
											target: k,
											item,
											version: slot.version,
											body: p.body,
											overlay: p.overlay,
											media: p.media
												? {
														...p.media,
														expires: now + 60000,
														access: access(id, p.media.id, now + 60000),
													}
												: undefined,
										},
									]
								: [],
						),
					)
				: [],
		jointPosts:
			i >= 0 && r.phase === "creacio"
				? r.slots.flatMap((slot, k) =>
						slot.pieces.flatMap((p, item) =>
							p.coauthor === i && !p.hidden
								? [{ item, target: k, name: r.teams[k].name, body: p.body }]
								: [],
						),
					)
				: [],

		mediaRequested: main && !!r.mediaRequests?.includes(i),
		mediaRequests: cap ? (r.mediaRequests?.length ?? 0) : undefined,
		role: m.role,
		alias: m.name,
		practice: r.practice?.includes(id) || undefined,
		practiceRoles:
			r.practice?.includes(id) && r.practiceSeats
				? Object.entries(r.practiceSeats).flatMap(([seat, device]) => {
						const member = r.members[device];
						if (!member) return [];
						const team = r.teams[member.team]?.name;
						const label =
							member.role === "pantalla"
								? "ArrelsLive"
								: member.role === "cap"
									? member.name
									: member.role === "ajudant"
										? `Ajudant · ${team}`
										: team;
						return [{ seat, label, active: device === id, role: member.role }];
					})
				: undefined,
		me: i,
		count: r.count,
		phase: r.phase,
		epoch: r.epoch,
		round: g?.round ?? -1,
		changeRound: m.role === "pantalla" ? g?.history.length : undefined,
		now,
		expires: r.expires,
		deadline: r.deadline,
		paused: r.paused,
		caps: caps.length,
		devices: main
			? Object.values(r.members).filter((x) => x.team === i).length
			: undefined,
		profiles:
			r.phase === "vestibul" && main
				? perfils.map((p) => p.especialitzacio)
				: undefined,
		title: card?.vista.titol,
		summary: card?.vista.resum,
		challenge: card?.vista.repte,
		writtenFormat: card?.vista.bonus?.format,
		options:
			g && card && i >= 0 && r.phase === "creacio"
				? choices(g, i).map((o) => {
						const a = option(card, g.teams[i].stats, o.id, g, i);
						return {
							id: o.id,
							text: a.text,
							hints: mailbox(g, i)?.radar ? hints(a.effect) : a.pistes,
							cost: Math.max(0, -(a.effect.diners ?? 0)),
						};
					})
				: undefined,
		suggestions: main && slot ? Object.values(slot.suggestions) : undefined,
		ready: cap && complete(r),
		awaiting:
			cap && r.phase === "vot"
				? rank?.voters.filter((k) => r.votes[k] === undefined)
				: undefined,
		juryCount:
			cap && r.phase === "gala" ? Object.keys(r.ballots).length : undefined,
		transfers: cap ? r.slots.filter((s) => s.pending).length : undefined,
		categories: ["gala", "vot", "final"].includes(r.phase)
			? ["El més polèmic", "El més ric", "Influencer de l’any"]
			: undefined,
		awards: gameEnd ? g.awards : undefined,
		winners,
		nominations: cap && g && r.phase === "gala" ? nominees(g) : undefined,
		debate: r.phase === "mur" && card ? questions[card.id] : undefined,
		proposed:
			cap && g && r.phase === "gala" && !r.ballots[id]
				? nominees(g).map((list) => list[0].team)
				: undefined,
		vote:
			g &&
			main &&
			r.phase === "vot" &&
			rank?.voters.includes(i) &&
			r.votes[i] === undefined
				? rank.tied
				: undefined,
		teams: r.teams.map((t, k) => {
			const own = cap || k === i,
				team = g?.teams[k],
				s = r.slots[k],
				before = g?.history[g.round]?.before[k];
			// A la pantalla conservem el darrer balanç fins que es resolgui el torn nou.
			const last = m.role === "pantalla" ? g?.history.at(-1) : undefined;
			const baseline = last
				? (g?.history.at(-2)?.after[k] ?? last.before[k])
				: before;
			const result = last && !visible ? last.after[k] : team?.stats;
			const stats =
				team?.stats ??
				(m.role === "pantalla" ? perfils[t.profile].inicials : undefined);
			const values = stats
				? keys.slice(0, own ? 8 : 5).map((key) => ({
						key,
						value: stats[key],
						diff: baseline && result ? result[key] - baseline[key] : 0,
					}))
				: [];
			return {
				...t,
				values,
				replacing: own && r.phase === "creacio" ? s?.replacing : undefined,
				cooperation:
					cap && g && (r.phase === "creacio" || r.phase === "revisio")
						? collaboration(r, k)
						: undefined,
				uploading: own && !!s?.pending,
				notice: own ? s?.notice : undefined,
				publicStatus:
					m.role === "pantalla" && r.phase === "vestibul"
						? onlineTeam(r, k, online)
							? "Connectat"
							: "Sense connexió"
						: m.role === "pantalla" && ["creacio", "revisio"].includes(r.phase)
							? s?.pieces.length
								? "Enviat"
								: s?.skipped
									? "Descans"
									: onlineTeam(r, k, online)
										? r.phase === "creacio"
											? "Creant"
											: "Sense enviament"
										: "Sense connexió"
							: undefined,
				profileName: perfils[t.profile].especialitzacio,
				history:
					g && k === i
						? g.history
								.slice(
									0,
									["gala", "vot", "final"].includes(r.phase)
										? g.history.length
										: g.round,
								)
								.map((round) => round.after[k])
						: undefined,
				online: cap
					? online.some(
							(h) =>
								r.members[h]?.role === "principal" && r.members[h].team === k,
						)
					: undefined,
				explanations:
					visible && g && team && before
						? reasons(before, team.stats, g.history[g.round].details?.[k], own)
						: undefined,
				version: s && (own || visible) ? s.version : undefined,
				skipped: s && own ? s.skipped : undefined,
				done: team && (own || gameEnd) ? team.done.length : undefined,
				impact: visible ? g?.history[g.round]?.impact[k] : undefined,
				missions:
					g && team && own
						? perfils[t.profile].missions.slice(0, unlocked(g)).map((a, j) => ({
								text: a.objectiu,
								done: team.done.includes(j),
								selected: cap && r.missions[k]?.includes(j),
							}))
						: undefined,
				usedSlots: own ? usedSlots(r, k) : undefined,
				posts: (s?.pieces ?? []).flatMap((p, j) => {
					if (
						(!own && (!visible || p.hidden)) ||
						(p.story && ["gala", "vot", "final"].includes(r.phase))
					)
						return [];
					const reactions = Object.values(r.reactions[`${k}-${j}`] ?? {});
					const poll = p.poll;
					return [
						{
							item: j,
							story: p.story,
							coauthor: p.coauthor,
							invited: own ? p.invited : undefined,
							reposts: visible && !p.hidden ? (p.reposts ?? []) : [],
							editorial: p.editorial,
							overlay: p.overlay,
							sentAt: p.sentAt,
							poll:
								!p.hidden && poll && m.role !== "pantalla"
									? {
											options: poll.options,
											counts: visible
												? poll.options.map(
														(_, option) =>
															Object.values(poll.votes).filter(
																(vote) => vote === option,
															).length,
													)
												: undefined,
											mine: poll.votes[i],
										}
									: undefined,
							intensity:
								cap && g && r.phase === "mur"
									? (() => {
											const a = g.history[g.round].details?.[k]?.pieces[j];
											return a ? a.sign * a.multiplier : undefined;
										})()
									: undefined,
							seconds: cap ? seconds(p) : undefined,
							pendingNames:
								cap && !p.hidden
									? p.assignees
											.filter((x) => !p.reviews[x])
											.map((x) => r.members[x]?.name)
									: undefined,
							reviewers: cap
								? p.assignees.map((x) => r.members[x]?.name)
								: undefined,
							audience:
								g && before && r.phase === "mur" && !p.hidden
									? message(
											g.history[g.round].details?.[k],
											j,
											k,
											g.round,
											g.history[g.round].after[k],
											before,
											g.history[g.round].impact[k],
										)
									: undefined,
							media:
								p.media && !p.hidden
									? {
											...p.media,
											expires: now + 60000,
											access: access(id, p.media.id, now + 60000),
										}
									: undefined,
							comments:
								!p.hidden && visible && m.role !== "pantalla"
									? (p.comments ?? []).flatMap((a, b) =>
											a.hidden
												? []
												: [
														{
															index: b,
															author: r.teams[a.team].name,
															body: a.body,
															reported: cap && a.reported,
														},
													],
										)
									: [],
							mine: r.reactions[`${k}-${j}`]?.[i],
							totals: [1, -1, 2, 3, 4, 5, 6].map(
								(n) => reactions.filter((v) => v === n).length,
							),
							body: p.body,
							choice: p.choice,
							brief:
								cap && g?.season && !j
									? {
											proof: evidence(g, k, p.choice),
											task: mailbox(g, k)?.task,
											offer: mailbox(g, k)?.offers.find(
												(x) => x.id === g.season?.channels[k].plan.offer,
											),
											reply: g.season.channels[k].plan.note,
											partner:
												r.teams[g.season.channels[k].plan.partner ?? -1]?.name,
										}
									: undefined,
							strategy:
								card &&
								team &&
								own &&
								!["gala", "vot", "final"].includes(r.phase)
									? option(card, before ?? team.stats, p.choice, g, k).text
									: undefined,
							hidden: p.hidden,
							reported: cap && p.reported,
							myGrade:
								cap && (r.phase === "creacio" || r.phase === "revisio")
									? p.reviews[id]?.grade
									: undefined,
							ratings: cap ? Object.keys(p.reviews).length : undefined,
							assigned:
								cap && !p.hidden && p.assignees.includes(id) && !p.reviews[id],
							likes: reactions.filter((v) => v === 1).length,
							dislikes: reactions.filter((v) => v === -1).length,
						},
					];
				}),
			};
		}),
	};
}
export type View = ReturnType<typeof view>;
