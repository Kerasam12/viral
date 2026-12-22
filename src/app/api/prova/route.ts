import { randomInt } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { transaction } from "../../../server/db.ts";
import {
	deviceCookie,
	localTestHost,
	testCookie,
	testEnabled,
} from "../../../server/prova.ts";
import {
	type Cmd,
	command,
	create,
	digest,
	ensure,
	enter,
	Invalid,
	type Room,
	secret,
} from "../../../server/sala.ts";
import { collect } from "../../../server/storage.ts";
import { testRoles } from "../../prova/rols";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store" };
const options = {
	httpOnly: true,
	sameSite: "strict",
	maxAge: 14400,
	path: "/",
} as const;

const tokenFor = (key: string, role: string) => digest(`prova:${key}:${role}`);
const roomKey = (key: string) => digest(tokenFor(key, "cap1"));
const instruction = (op: string, fields: Partial<Cmd> = {}) =>
	({ op, epoch: 0, round: -1, ...fields }) as Cmd;

export async function POST(req: NextRequest) {
	const host = req.headers.get("host") ?? "";
	const [hostname, port, ...extra] = host.split(":");
	if (
		!testEnabled() ||
		hostname !== localTestHost ||
		!/^\d+$/.test(port ?? "") ||
		extra.length
	)
		return NextResponse.json(
			{ error: "El mode de prova està desactivat." },
			{ status: 404, headers },
		);
	try {
		ensure(
			req.headers.get("origin") === `http://${host}` &&
				req.headers.get("content-type") === "application/json" &&
				Number(req.headers.get("content-length")) > 0 &&
				Number(req.headers.get("content-length")) <= 1024,
		);
		const { op, role, count } = await req.json();
		const previous = req.cookies.get(testCookie)?.value;
		const now = Date.now();
		if (op === "create") {
			ensure([2, 3, 5, 6, 8].includes(count), "Tria una durada de la llista.");
			const key = secret();
			const [cap, second, groc, rosa] = testRoles.map(({ id }) =>
				digest(tokenFor(key, id)),
			);
			const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
			const code = Array.from(
				{ length: 6 },
				() => alphabet[randomInt(alphabet.length)],
			).join("");
			const r = create(
				code,
				cap,
				instruction("create", { name: "Cap 1", media: true, count }),
				now,
			);
			const ticket = command(
				r,
				cap,
				instruction("invite", { choice: "cap" }),
				now,
				[cap],
			);
			ensure(ticket);
			enter(r, second, instruction("enter", { ticket, name: "Cap 2" }), now);
			enter(
				r,
				groc,
				instruction("join", { name: "Equip Groc", profile: 0, avatar: 2 }),
				now,
			);
			enter(
				r,
				rosa,
				instruction("join", { name: "Equip Rosa", profile: 1, avatar: 4 }),
				now,
			);
			r.practice = [cap, second, groc, rosa];
			await transaction(async (q) => {
				if (previous)
					await q(
						"delete from viral.rooms where code in (select room from viral.devices where digest=$1) and state ? 'practice'",
						[roomKey(previous)],
					);
				await q(
					"insert into viral.rooms(code,expires,state) values($1,$2,$3::jsonb)",
					[code, r.expires, JSON.stringify(r)],
				);
				for (const id of r.practice ?? [])
					await q(
						"insert into viral.devices(digest,room,seen) values($1,$2,$3)",
						[id, code, now],
					);
			});
			if (previous) await transaction(collect).catch(() => {});
			const res = NextResponse.json({ ok: true }, { headers });
			res.cookies.set(testCookie, key, options);
			res.cookies.set(deviceCookie(), tokenFor(key, "cap1"), options);
			return res;
		}
		ensure(
			(op === "switch" || op === "resume") && previous,
			"Crea una sala de prova per començar.",
		);
		const target = op === "resume" ? "cap1" : role;
		ensure(
			testRoles.some(({ id }) => id === target),
			"Rol de prova desconegut.",
		);
		const token = tokenFor(previous, target);
		const found = await transaction(async (q) => {
			const [row] = await q<{ state: Room }>(
				"select r.state from viral.rooms r join viral.devices owner on owner.room=r.code join viral.devices member on member.room=r.code where owner.digest=$1 and member.digest=$2 and r.expires>$3",
				[roomKey(previous), digest(token), now],
			);
			return row?.state.practice?.includes(digest(token));
		});
		ensure(
			found,
			"La sala de prova ha caducat o s’ha esborrat. Crea’n una de nova.",
		);
		const res = NextResponse.json({ ok: true }, { headers });
		res.cookies.set(deviceCookie(), token, options);
		return res;
	} catch (e) {
		return NextResponse.json(
			{
				error:
					e instanceof Invalid
						? e.message
						: "No s’ha pogut obrir la sala de prova.",
			},
			{ status: 403, headers },
		);
	}
}
