import sharp from "sharp";
import { randomBytes } from "node:crypto";
import { mkdir, open, readFile, rm } from "node:fs/promises";
import { highlights } from "../game/regals.ts";
import { convert } from "./convert.ts";
import { type Query, transaction } from "./db.ts";
import {
	access,
	type Cmd,
	ensure,
	Invalid,
	type Room,
	usedSlots,
} from "./sala.ts";
import { collect, folder } from "./storage.ts";

type Upload = {
	id: string;
	stage: string;
	kind: "foto" | "video";
	received: number;
	total: number;
	round_no: number;
	slot_version: number;
	item: number;
	owner_hash: string;
};
const headers = {
	"Cache-Control": "private, no-store",
	"X-Content-Type-Options": "nosniff",
};
async function duration(file: string) {
	return Number(
		await readFile(`${folder(file)}/ms`, "utf8").catch(() => "20000"),
	);
}
export async function publish(q: Query, r: Room, id: string, c: Cmd) {
	const slot = r.slots[r.members[id].team];
	ensure(
		r.media &&
			r.members[id].role === "principal" &&
			slot &&
			typeof c.file === "string",
	);
	const [row] = await q<Upload>(
		"select kind,stage from viral.media where id=$1 and room=$2 and owner_hash=$3 and round_no=$4 and slot_version=$5 and item=$6 and stage in ('upload','checking','ready') and expires>$7 for update",
		[
			c.file,
			r.code,
			id,
			r.game?.round ?? -1,
			slot.version,
			slot.replacing ?? slot.pieces.length,
			Date.now(),
		],
	);
	ensure(row, "Adjunt no disponible. Torna a pujar-lo o envia només el text.");
	if (row.stage === "ready") await commitFile(q, r, c.file);
	return {
		media: {
			id: c.file,
			kind: row.kind,
			ms:
				row.kind === "video" && row.stage === "ready"
					? await duration(c.file)
					: undefined,
		},
		pending: row.stage !== "ready",
	};
}
async function commitFile(q: Query, r: Room, file: string) {
	const [saved] = await q(
		"update viral.media set stage='published', expires=$1 where id=$2 and room=$3 and stage='ready' returning id",
		[r.expires, file, r.code],
	);
	ensure(saved);
}
export function acceptsUpload(
	r: Room,
	k: number,
	owner: string,
	file: string,
	op: string,
	now: number,
) {
	const pending = r.slots[k]?.pending;
	if (r.paused) return false;
	if (!pending) return r.phase === "creacio" && now < r.deadline;
	return (
		(r.phase === "creacio" || r.phase === "revisio") &&
		op !== "begin" &&
		pending.file === file &&
		pending.owner === owner &&
		now < r.deadline + 30000
	);
}
// Only the confirmed piece can cross the deadline. The room row is locked.
export async function settleUploads(q: Query, r: Room, now: number) {
	for (const [k, slot] of r.slots.entries()) {
		const job = slot.pending;
		if (!job) continue;
		const [row] = await q<Upload>(
			"select stage from viral.media where id=$1 and room=$2 and owner_hash=$3 and expires>$4 for update",
			[job.file, r.code, job.owner, now],
		);
		const owner = r.members[job.owner];
		const valid = owner?.role === "principal" && owner.team === k;
		if (valid && row?.stage === "ready") {
			await commitFile(q, r, job.file);
			if (job.piece.media?.kind === "video")
				job.piece.media.ms = await duration(job.file);
			slot.pieces.push(job.piece);
			slot.notice = "Publicació rebuda amb l’adjunt.";
		} else {
			if (
				valid &&
				row &&
				["checking", "upload"].includes(row.stage) &&
				(r.paused || now < r.deadline + 30000)
			)
				continue;
			if (row)
				await q("update viral.media set stage='trash' where id=$1", [job.file]);
			if (valid && job.fallback) {
				delete job.piece.media;
				delete job.piece.story;
				delete job.piece.editorial;
				delete job.piece.overlay;
				slot.pieces.push(job.piece);
				slot.notice =
					"No s’ha pogut validar l’adjunt. S’ha enviat el text autoritzat.";
			} else {
				slot.notice = "Incidència de càrrega. La peça no s’ha publicat.";
				if (!slot.pieces.length && r.game?.season)
					r.game.season.channels[k].plan = {};
			}
		}
		delete slot.pending;
	}
}
export async function mediaRequest(req: Request, id: string) {
	const op = req.headers.get("x-viral-media") ?? "";
	const size = Number(req.headers.get("content-length"));
	ensure(
		size >= 0 &&
			size <= 1048576 &&
			(!req.body || req.headers.has("content-length")),
	);
	const data = Buffer.from(await req.arrayBuffer());
	ensure(data.length === size);
	const file = req.headers.get("x-file") || "";
	const n = (name: string) => Number(req.headers.get(name) ?? "-1");
	const result = await transaction(async (q) => {
		const [row] = await q<{ state: Room }>(
			"select state from viral.rooms r join viral.devices d on d.room=r.code where d.digest=$1 and r.expires>$2 for update of r",
			[id, Date.now()],
		);
		const r = row?.state,
			m = r?.members[id];
		ensure(m && r.media);
		if (op === "read") {
			const target = n("x-team"),
				item = n("x-item"),
				p =
					item === -2 && r.phase === "mur" && r.game
						? {
								hidden: false,
								media: highlights(r.game)
									.flatMap((x) => x.refs)
									.find((x) => x.team === target && x.media?.id === file)
									?.media,
							}
						: r.slots[target]?.pieces[item],
				expires = n("x-expires");
			ensure(
				p?.media &&
					(!("story" in p) ||
						!p.story ||
						["creacio", "revisio", "mur"].includes(r.phase)) &&
					p.media.id === file &&
					!p.hidden &&
					expires > Date.now() &&
					access(id, file, expires) === req.headers.get("x-access"),
			);
			ensure(
				m.role === "cap" ||
					m.team === target ||
					(m.role === "principal" &&
						(("invited" in p && p.invited === m.team) ||
							("coauthor" in p && p.coauthor === m.team))) ||
					["mur", "gala", "vot", "final"].includes(r.phase),
			);
			const thumb = req.headers.get("x-thumbnail") === "1";
			const bytes = await readFile(
				folder(file) + (thumb ? "/thumb.jpg" : "/clean"),
			);
			return {
				response: new Response(new Uint8Array(bytes), {
					headers: {
						...headers,
						"Content-Type":
							thumb || p.media.kind === "foto" ? "image/jpeg" : "video/mp4",
					},
				}),
			};
		}
		const slot = r.slots[m.team];
		ensure(
			m.role === "principal" &&
				acceptsUpload(r, m.team, id, file, op, Date.now()) &&
				slot &&
				!slot.skipped &&
				(slot.replacing !== undefined || usedSlots(r, m.team) < 3),
		);
		ensure(
			n("x-round") === r.game?.round &&
				n("x-version") === slot.version &&
				n("x-item") === (slot.replacing ?? slot.pieces.length),
		);
		if (op === "begin") {
			const kind = req.headers.get("x-kind"),
				total = n("x-total");
			ensure(
				(kind === "foto" || kind === "video") &&
					Number.isInteger(total) &&
					total > 0 &&
					total <= (kind === "foto" ? 5000000 : 15000000),
				"El fitxer supera el límit.",
			);
			const [checking] = await q(
				"select id from viral.media where room=$1 and owner_hash=$2 and stage='checking' and expires>$3",
				[r.code, id, Date.now()],
			);
			ensure(!checking, "Ja s’està comprovant un fitxer. Espera un moment.");
			const key = randomBytes(24).toString("hex");
			await q(
				"update viral.media set stage='trash' where room=$1 and owner_hash=$2 and stage in ('upload','ready')",
				[r.code, id],
			);
			await q(
				"insert into viral.media(id,room,owner_hash,round_no,slot_version,item,kind,stage,total,expires) values ($1,$2,$3,$4,$5,$6,$7,'upload',$8,$9)",
				[
					key,
					r.code,
					id,
					n("x-round"),
					slot.version,
					slot.replacing ?? slot.pieces.length,
					kind,
					total,
					Date.now() + 600000,
				],
			);
			return { json: { file: key } };
		}
		const [entry] = await q<Upload>(
			"select * from viral.media where id=$1 and room=$2 and owner_hash=$3 and expires>$4 for update",
			[file, r.code, id, Date.now()],
		);
		ensure(
			entry &&
				entry.round_no === r.game?.round &&
				entry.slot_version === slot.version &&
				entry.item === (slot.replacing ?? slot.pieces.length),
		);
		if (op === "status")
			return { json: { offset: entry.received, stage: entry.stage } };
		ensure(entry.stage === "upload");
		if (op === "chunk") {
			ensure(
				size > 0 &&
					n("x-offset") === entry.received &&
					entry.received + size <= entry.total,
			);
			await mkdir(folder(file), { recursive: true, mode: 0o700 });
			const fd = await open(
				`${folder(file)}/original`,
				entry.received ? "r+" : "w",
				0o600,
			);
			try {
				await fd.truncate(entry.received);
				const written = await fd.write(data, 0, size, entry.received);
				ensure(written.bytesWritten === size);
			} finally {
				await fd.close();
			}
			await q("update viral.media set received=received+$1 where id=$2", [
				size,
				file,
			]);
			return { json: { offset: entry.received + size } };
		}
		ensure(op === "finish" && entry.received === entry.total);
		await q("update viral.media set stage='checking' where id=$1", [file]);
		return { kind: entry.kind };
	});
	if (result.response) return result.response;
	if (result.kind) {
		try {
			await convert(folder(file), result.kind);
			await rm(`${folder(file)}/original`, { force: true });
			await transaction(async (q) => {
				const [room] = await q<{ state: Room }>(
					"select state from viral.rooms r join viral.devices d on d.room=r.code where d.digest=$1 and r.expires>$2 for update of r",
					[id, Date.now()],
				);
				const current = room?.state,
					member = current?.members[id];
				ensure(current && member && member.role === "principal");
				const waiting = current.slots[member.team]?.pending;
				ensure(
					(!waiting || waiting.file === file) &&
						(current.paused ||
							Date.now() < current.deadline + (waiting ? 30000 : 0)),
				);
				const [ok] = await q(
					"update viral.media set stage='ready' where id=$1 and room is not null and stage='checking' returning id",
					[file],
				);
				ensure(ok);
			});
			return Response.json({ stage: "ready" }, { headers });
		} catch (e) {
			await transaction(async (q) => {
				await q("update viral.media set stage='trash' where id=$1", [file]);
				await collect(q);
			});
			throw e instanceof Invalid
				? e
				: new Invalid(
						"No podem validar aquest fitxer. Canvia’l o envia el text.",
					);
		}
	}
	return Response.json(result.json, { headers });
}

export async function avatarRequest(req: Request, id: string) {
	const size = Number(req.headers.get("content-length"));
	ensure(
		Number.isInteger(size) && size > 0 && size <= 1048576,
		"La miniatura supera 1 MB.",
	);
	const data = Buffer.from(await req.arrayBuffer());
	ensure(data.length === size);
	await transaction(async (q) => {
		const [row] = await q<{ state: Room }>(
			"select state from viral.rooms r join viral.devices d on d.room=r.code where d.digest=$1 and r.expires>$2 for update of r",
			[id, Date.now()],
		);
		const r = row?.state,
			member = r?.members[id];
		ensure(
			r?.media &&
				member?.role === "principal" &&
				["vestibul", "creacio"].includes(r.phase),
			"Només el mòbil principal pot canviar la foto en una sala amb adjunts durant l’espera o la creació.",
		);
		let thumb: Buffer;
		try {
			const source = sharp(data, {
				limitInputPixels: 4000000,
				failOn: "error",
			});
			const meta = await source.metadata();
			if (
				!["jpeg", "png", "webp"].includes(meta.format ?? "") ||
				(meta.pages ?? 1) !== 1
			)
				throw Error();
			thumb = await source
				.rotate()
				.resize(112, 112, { fit: "cover" })
				.jpeg({ quality: 72 })
				.toBuffer();
			if (thumb.length > 12000) throw Error();
		} catch {
			throw new Invalid(
				"No podem llegir la foto. Tria una imatge JPEG, PNG o WebP.",
			);
		}
		r.teams[member.team].photo =
			`data:image/jpeg;base64,${thumb.toString("base64")}`;
		await q("update viral.rooms set state=$1::jsonb where code=$2", [
			JSON.stringify(r),
			r.code,
		]);
	});
	return Response.json({ saved: true }, { headers });
}
