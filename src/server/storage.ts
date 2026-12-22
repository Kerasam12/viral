import { resolve, join } from "node:path";
import { rm, lstat } from "node:fs/promises";
import type { Query } from "./db.ts";
export function folder(id: string) {
	if (!/^[a-f0-9]{48}$/.test(id)) throw Error("Identificador invàlid");
	return join(resolve(process.env.VIRAL_MEDIA_DIR || ".cache-viral/media"), id);
}
export async function collect(q: Query) {
	const stale = await q<{ id: string }>(
		"select id from viral.media where room is null or stage='trash' or expires<=$1 for update skip locked",
		[Date.now()],
	);
	for (const { id } of stale) {
		try {
			await rm(folder(id), { recursive: true, force: true });
			const gone = await lstat(folder(id)).then(
				() => false,
				(e: NodeJS.ErrnoException) => e.code === "ENOENT",
			);
			if (!gone) continue;
		} catch {
			console.error("Neteja de fitxers pendent. Es tornarà a intentar.");
			continue;
		}
		await q("delete from viral.media where id=$1", [id]);
	}
}
