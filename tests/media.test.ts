import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
	mkdtempSync,
	writeFileSync,
	rmSync,
	readFileSync,
	mkdirSync,
	existsSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PGlite } from "@electric-sql/pglite";
import sharp from "sharp";
import { convert } from "../src/server/convert.ts";
import { collect, folder } from "../src/server/storage.ts";
const tmp = () => mkdtempSync(join(tmpdir(), "viral-media-"));
test("Fotos sense EXIF i miniatura independent", async () => {
	const dir = tmp();
	try {
		await sharp({
			create: { width: 800, height: 500, channels: 3, background: "red" },
		})
			.withExif({ IFD0: { Artist: "Àlies de prova" } })
			.jpeg()
			.toFile(join(dir, "original"));
		assert.ok((await sharp(join(dir, "original")).metadata()).exif);
		await convert(dir, "foto");
		assert.equal((await sharp(join(dir, "clean")).metadata()).exif, undefined);
		assert.equal((await sharp(join(dir, "thumb.jpg")).metadata()).width, 480);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
test("Rebutja formats falsos i vídeos de més de vint segons", async (t) => {
	const dir = tmp();
	try {
		writeFileSync(join(dir, "original"), "fals");
		await assert.rejects(convert(dir, "foto"));
		await assert.rejects(convert(dir, "video"));
		try {
			execFileSync("ffmpeg", ["-version"]);
		} catch {
			t.skip("Cal FFmpeg per comprovar la durada");
			return;
		}
		execFileSync("ffmpeg", [
			"-y",
			"-v",
			"error",
			"-f",
			"lavfi",
			"-i",
			"color=size=64x64:rate=5",
			"-t",
			"21",
			"-c:v",
			"libx264",
			"-f",
			"mp4",
			join(dir, "original"),
		]);
		await assert.rejects(convert(dir, "video"), /20 segons/);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
test("La neteja elimina un original parcial caducat i conserva els vigents fins a tancar", async () => {
	const dir = tmp(),
		old = process.env.VIRAL_MEDIA_DIR;
	process.env.VIRAL_MEDIA_DIR = dir;
	const db = new PGlite();
	try {
		for (const file of ["202612180001_sala", "202612180002_media"])
			await db.exec(readFileSync(`supabase/migrations/${file}.sql`, "utf8"));
		await db.exec(
			"insert into viral.rooms values('ABC234',9999999999999,'{}')",
		);
		const ids = ["a".repeat(48), "b".repeat(48)];
		for (const [i, id] of ids.entries()) {
			await db.query(
				"insert into viral.media(id,room,owner_hash,round_no,slot_version,item,kind,stage,total,expires) values ($1,'ABC234','owner',0,0,0,'foto','upload',250,$2)",
				[id, i ? Date.now() + 60000 : 0],
			);
			mkdirSync(folder(id));
			writeFileSync(join(folder(id), "original"), "fragment");
		}
		const clean = () =>
			db.transaction((tx) =>
				collect(
					async <T extends Record<string, unknown>>(
						sql: string,
						args?: Array<string | number>,
					) => (await tx.query<T>(sql, args)).rows,
				),
			);
		await clean();
		assert.equal(existsSync(folder(ids[0])), false);
		assert.ok(existsSync(folder(ids[1])));
		await db.exec("delete from viral.rooms");
		// A temporarily inaccessible media root must not clear the cleanup queue.
		const unavailable = join(dir, "unavailable");
		writeFileSync(unavailable, "test");
		process.env.VIRAL_MEDIA_DIR = unavailable;
		await clean();
		assert.equal((await db.query("select * from viral.media")).rows.length, 1);
		process.env.VIRAL_MEDIA_DIR = dir;
		assert.ok(existsSync(folder(ids[1])));
		await clean();
		assert.equal(existsSync(folder(ids[1])), false);
		assert.equal((await db.query("select * from viral.media")).rows.length, 0);
	} finally {
		await db.close();
		if (old === undefined) delete process.env.VIRAL_MEDIA_DIR;
		else process.env.VIRAL_MEDIA_DIR = old;
		rmSync(dir, { recursive: true, force: true });
	}
});
