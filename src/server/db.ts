import { collect } from "./storage.ts";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import postgres from "postgres";

type Row = Record<string, unknown>;
export type Query = <T extends Row = Row>(
	sql: string,
	args?: Array<string | number>,
) => Promise<T[]>;
type Transaction = <T>(fn: (q: Query) => Promise<T>) => Promise<T>;
async function connect(): Promise<Transaction> {
	const url = process.env.VIRAL_DATABASE_URL;
	if (url) {
		const pool = postgres(url, { max: 4, prepare: false });
		return (fn) =>
			pool.begin((tx) =>
				fn((async (sql, args = []) => tx.unsafe(sql, args)) as Query),
			) as ReturnType<typeof fn>;
	}
	const dir = resolve(process.env.VIRAL_DATA_DIR || ".cache-viral/db");
	mkdirSync(dir, { recursive: true, mode: 0o700 });
	const pg = new PGlite(dir);

	await pg.exec(
		readFileSync(resolve("supabase/migrations/202612180001_sala.sql"), "utf8"),
	);
	await pg.exec(
		readFileSync(resolve("supabase/migrations/202612180002_media.sql"), "utf8"),
	);
	return (fn) =>
		pg.transaction((tx) =>
			fn(
				async <T extends Row>(sql: string, args: Array<string | number> = []) =>
					(await tx.query<T>(sql, args)).rows,
			),
		);
}
const cache = globalThis as typeof globalThis & {
	viralDB?: Promise<Transaction>;
};
export async function transaction<T>(fn: (q: Query) => Promise<T>) {
	cache.viralDB ??= connect()
		.then((run) => {
			const timer = setInterval(() => {
				run(async (q) => {
					await q("delete from viral.rooms where expires <= $1", [Date.now()]);
					await collect(q);
				}).catch(() => console.error("Neteja de sales pendent"));
			}, 60000);
			timer.unref();
			return run;
		})
		.catch((err) => {
			cache.viralDB = undefined;
			throw err;
		});
	const run = await cache.viralDB;
	return run(fn);
}
