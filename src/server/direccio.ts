import globals from "../../content/situacions-globals.json" with {
	type: "json",
};
import { position } from "../game/rellotge.ts";
import type { Cmd, Room } from "./sala.ts";
export type Remote = {
	start: number;
	pausedAt: number | null;
	volume: number;
	mute: boolean;
	scene: "auto" | "board" | "blank";
	rev: number;
	failed?: string;
};
export function resetLive(r: Room, now: number) {
	r.remote = {
		start: now,
		pausedAt: null,
		volume: r.remote?.volume ?? 65,
		mute: r.remote?.mute ?? true,
		scene: "auto",
		rev: (r.remote?.rev ?? 0) + 1,
	};
}
export function queue(r: Room) {
	if (r.phase === "gala" || r.phase === "final") {
		const awards = Array.from({ length: 3 }, (_, item) => ({
			target: -1,
			item,
			ms: 5000,
		}));
		if (r.phase === "final" && r.game) {
			const tiers = [...new Set(r.game.teams.map((t) => t.done.length))].sort(
				(a, b) => a - b,
			);
			for (const missions of tiers.slice(0, -1))
				awards.push({ target: -2, item: missions, ms: 3000 });
		}
		return awards;
	}
	if (r.phase !== "mur") return [];
	return [0, 1, 2].flatMap((item) =>
		r.slots.flatMap((s, target) => {
			const p = s.pieces[item];
			return p && !p.hidden
				? [
						{
							target,
							item,
							ms: p.media?.kind === "video" ? (p.media.ms ?? 20000) : 8000,
						},
					]
				: [];
		}),
	);
}
export function control(r: Room, c: Cmd, now: number) {
	const d = r.remote;
	if (!d || d.rev !== c.remoteRev) return false;
	const list = queue(r),
		pos = position(list, d, now);
	switch (c.choice) {
		case "pause":
			if (d.pausedAt !== null || !list.length) return false;
			d.pausedAt = now;
			break;
		case "play":
			if (d.pausedAt !== null) d.start += now - d.pausedAt;
			d.pausedAt = null;
			break;
		case "mute":
			d.mute = !d.mute;
			break;
		case "volume":
			if (!Number.isInteger(c.grade) || c.grade < 0 || c.grade > 100)
				return false;
			d.volume = c.grade;
			break;
		case "blank":
		case "board":
			d.scene = c.choice;
			break;
		case "auto":
			if (d.pausedAt !== null) d.start += now - d.pausedAt;
			d.scene = "auto";
			d.pausedAt = null;
			break;
		case "error":
		case "next":
		case "previous":
		case "restart": {
			if (!list.length) return false;
			if (c.choice === "error") {
				const x = list[pos.index];
				if (
					d.scene !== "auto" ||
					!x ||
					x.target < 0 ||
					x.item !== c.item ||
					x.target !== c.target
				)
					return false;
				d.failed = r.teams[x.target].name;
			}
			const next =
				c.choice === "restart"
					? 0
					: Math.max(0, pos.index + (c.choice === "previous" ? -1 : 1));
			d.start =
				(d.pausedAt ?? now) - list.slice(0, next).reduce((a, b) => a + b.ms, 0);
			d.scene = "auto";
			break;
		}
		default:
			return false;
	}
	d.rev++;
	return true;
}
export function available(r: Room) {
	const played = r.game?.history.map((h) => h.id) ?? [];
	return globals.cartes
		.filter(
			(x) =>
				!played.includes(x.id) &&
				(!x.intern.antecedent || played.includes(x.intern.antecedent)),
		)
		.map((x) => ({ id: x.id, title: x.vista.titol, summary: x.vista.resum }));
}
export function options(r: Room) {
	if (
		r.count < 5 ||
		!(
			r.phase === "vestibul" ||
			(r.phase === "mur" && r.game && r.game.round + 1 < r.count)
		)
	)
		return;
	const all = available(r);
	const start = (r.newsPage ?? 0) * 3;
	return {
		all,
		short: all
			.concat(all)
			.slice(
				start % all.length,
				(start % all.length) + Math.min(3, all.length),
			),
		picked: r.game?.nextNews ?? (r.game ? undefined : r.firstNews),
		page: r.newsPage ?? 0,
	};
}
export function seconds(p: Room["slots"][number]["pieces"][number]) {
	return (
		3 +
		(p.media?.kind === "video"
			? Math.ceil((p.media.ms ?? 20000) / 1000)
			: p.media
				? 8
				: Math.max(4, Math.ceil(p.body.length / 16)))
	);
}
export function workload(r: Room, id: string) {
	return r.slots
		.flatMap((s) => s.pieces)
		.filter((p) => !p.hidden && p.assignees.includes(id) && !p.reviews[id])
		.reduce((total, p) => total + seconds(p), 0);
}
