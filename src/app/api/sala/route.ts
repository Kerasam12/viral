import {
	avatarRequest,
	mediaRequest,
	publish,
	settleUploads,
} from "../../../server/media.ts";
import { collect } from "../../../server/storage.ts";
import { current } from "../../../game/partida.ts";
import { randomInt, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { deviceCookie, testEnabled } from "../../../server/prova.ts";
import { transaction } from "../../../server/db.ts";
import {
	create,
	command,
	digest,
	ensure,
	enter,
	Invalid,
	secret,
	tick,
	view,
	type Cmd,
	type Room,
} from "../../../server/sala.ts";
export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store" };
const attempts = new Map<string, number[]>();
function limit(key: string, max: number) {
	const now = Date.now(),
		list = (attempts.get(key) ?? []).filter((t) => t > now - 60000);
	ensure(list.length < max, "Massa intents. Espera un minut.");
	attempts.set(key, [...list, now]);
	if (attempts.size > 5000)
		attempts.delete(attempts.keys().next().value as string);
}
export async function POST(req: NextRequest) {
	const projector = req.nextUrl.searchParams.get("projector") === "1";
	const cookieName = deviceCookie(projector);
	try {
		ensure(
			req.headers.get("origin") ===
				`${new URL(req.url).protocol}//${req.headers.get("host")}`,
		);
		if (req.headers.has("x-viral-media")) {
			const cookie = req.cookies.get(cookieName)?.value;
			ensure(!projector || req.headers.get("x-viral-media") === "read");
			ensure(cookie);
			const id = digest(cookie);
			if (req.headers.get("x-viral-media") === "avatar") {
				limit(`avatar-${id}`, 8);
				return await avatarRequest(req, id);
			}
			return await mediaRequest(req, id);
		}
		ensure(
			req.headers.get("content-type") === "application/json" &&
				req.headers.has("content-length") &&
				Number(req.headers.get("content-length")) <= 8192,
		);
		const c: Cmd = await req.json();
		ensure(c && typeof c.op === "string");
		ensure(!projector || ["sync", "enter", "remote"].includes(c.op));
		const old =
				projector && c.op === "enter"
					? undefined
					: req.cookies.get(cookieName)?.value,
			token = old || secret(),
			id = digest(token);
		ensure(
			old || c.op === "sync" || (projector && c.op === "enter"),
			"Actualitza abans de continuar.",
		);
		if (["join", "enter", "create"].includes(c.op)) {
			limit(id, 12);
			limit("global", 180);
		}
		const data = await transaction(async (q) => {
			const now = Date.now();
			await q("delete from viral.rooms where expires <= $1", [now]);
			const [device] = await q<{ room: string }>(
				"select room from viral.devices where digest=$1",
				[id],
			);
			let r: Room,
				changed = false,
				invite: string | undefined;
			if (!device && c.op === "create") {
				const key = process.env.VIRAL_HOST_KEY;
				ensure(
					key &&
						typeof c.key === "string" &&
						timingSafeEqual(
							Buffer.from(digest(key)),
							Buffer.from(digest(c.key)),
						),
					"Clau d’organització incorrecta o sense configurar.",
				);
				const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
				const code = Array.from(
					{ length: 6 },
					() => chars[randomInt(chars.length)],
				).join("");
				r = create(code, id, c, now);
				await q(
					"insert into viral.rooms(code,expires,state) values($1,$2,$3::jsonb)",
					[code, r.expires, JSON.stringify(r)],
				);
			} else {
				if (!device && c.op === "sync") return { room: null };
				ensure(
					device || c.op === "join" || c.op === "enter",
					"Sessió caducada. Torna a entrar.",
				);
				const code = device?.room ?? c.code;
				ensure(
					typeof code === "string" && /^[A-Z2-9]{6}$/.test(code),
					"Codi no vàlid.",
				);
				ensure(!device || !c.code || c.code === code);
				const [row] = await q<{ state: Room }>(
					"select state from viral.rooms where code=$1 for update",
					[code],
				);
				ensure(row, "Sala inexistent o caducada.");
				r = row.state;
				if (!device) {
					if (projector) {
						ensure(
							typeof c.ticket === "string" &&
								r.tickets[digest(c.ticket)]?.role === "pantalla",
							"Cal una invitació d’ArrelsLive vàlida.",
						);
					}
					enter(r, id, c, now);
					changed = true;
				}
			}
			ensure(
				r.members[id] && (!projector || r.members[id].role === "pantalla"),
			);
			if (!device)
				await q(
					"insert into viral.devices(digest,room,seen) values($1,$2,$3)",
					[id, r.code, now],
				);
			else
				await q(
					"update viral.devices set seen=$1 where digest=$2 and seen<$3",
					[now, id, now - 5000],
				);
			const online = (
				await q<{ digest: string }>(
					"select digest from viral.devices where room=$1 and seen>$2",
					[r.code, now - 30000],
				)
			).map((x) => x.digest);
			if (testEnabled() && r.practice)
				for (const member of r.practice)
					if (r.members[member] && !online.includes(member))
						online.push(member);
			const time = Date.now();
			ensure(time < r.expires);
			const previous = JSON.stringify(r);
			await settleUploads(q, r, time);
			tick(r, time, online);
			if (device && c.op === "erase") {
				ensure(r.members[id].role === "cap" && c.epoch === r.epoch);
				const files = await q<{ id: string }>(
					"select id from viral.media where room=$1",
					[r.code],
				);
				await q("delete from viral.rooms where code=$1", [r.code]);
				return { room: null, files: files.map((x) => x.id) };
			}
			if (device && !["sync", "create", "join", "enter"].includes(c.op)) {
				ensure(typeof c.id === "string" && /^[a-zA-Z0-9-]{8,80}$/.test(c.id));
				r.receipts[id] ??= [];
				const list = r.receipts[id];
				if (!list.includes(c.id)) {
					const attachment =
						c.file && ["send", "extra", "replace"].includes(c.op)
							? await publish(q, r, id, c)
							: undefined;
					if (c.op === "replace")
						ensure(
							!attachment?.pending,
							"Espera que el nou adjunt estigui validat.",
						);
					const finalSlots = c.op === "next" ? r.slots : undefined;
					invite = command(r, id, c, time, online, attachment?.media);
					if (c.op === "send" || c.op === "extra") {
						const slot = r.slots[r.members[id].team];
						delete slot.notice;
						if (attachment?.pending) {
							const piece = slot.pieces.pop();
							ensure(piece);
							slot.pending = {
								piece,
								file: attachment.media.id,
								owner: id,
								fallback: c.fallback === true,
							};
						}
					}
					if (finalSlots && r.game) {
						for (const slot of finalSlots) {
							for (const post of slot.pieces) {
								if (post.story && post.media)
									await q(
										"update viral.media set stage='trash' where room=$1 and id=$2",
										[r.code, post.media.id],
									);
							}
						}
						const [saved] = await q(
							"update viral.results set snapshot=snapshot || $1::jsonb where room=$2 and round_no=$3 returning round_no",
							[
								JSON.stringify({
									result: r.game.history[c.round],
									slots: finalSlots,
									closed: true,
								}),
								r.code,
								c.round,
							],
						);
						ensure(saved);
					}
					list.push(c.id);
					if (list.length > 200) list.shift();
					if (c.op === "resolve" && r.game)
						await q(
							"insert into viral.results(room,round_no,snapshot) values($1,$2,$3::jsonb)",
							[
								r.code,
								r.game.round,
								JSON.stringify({
									card: current(r.game),
									result: r.game.history.at(-1),
									slots: r.slots,
								}),
							],
						);
				}
			}
			if (changed || previous !== JSON.stringify(r)) {
				await q(
					"update viral.rooms set state=$1::jsonb,version=version+1 where code=$2",
					[JSON.stringify(r), r.code],
				);
				await q(
					"delete from viral.devices where room=$1 and not (digest=any(string_to_array($2,',')))",
					[r.code, Object.keys(r.members).join(",")],
				);
			}
			return { room: view(r, id, time, online), invite, receipt: c.id };
		});
		if ("files" in data && data.files) {
			const ids = data.files;
			const cleaned = await transaction(async (q) => {
				await collect(q);
				const [left] = await q(
					"select id from viral.media where id=any(string_to_array($1,',')) limit 1",
					[ids.join(",")],
				);
				return !left;
			}).catch(() => false);
			return NextResponse.json({ room: null, cleaned }, { headers });
		}
		const res = NextResponse.json(data, { headers });
		if (!old)
			res.cookies.set(cookieName, token, {
				httpOnly: true,
				sameSite: "strict",
				secure: req.nextUrl.protocol === "https:",
				maxAge: 86400,
				path: "/",
			});
		return res;
	} catch (e) {
		if (!(e instanceof Invalid))
			console.error(
				"Error intern de sala",
				e instanceof Error ? e.name : "error",
			);
		return NextResponse.json(
			{
				error:
					e instanceof Invalid
						? e.message
						: "No s’ha pogut completar l’operació.",
			},
			{ status: e instanceof Invalid ? 403 : 500, headers },
		);
	}
}
