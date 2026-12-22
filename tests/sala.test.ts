import { acceptsUpload, settleUploads } from "../src/server/media.ts";
import { defaults } from "../src/game/regals.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import {
	command,
	create,
	enter,
	tick,
	view,
	type Room,
	type Cmd,
} from "../src/server/sala.ts";
const now = 500000;
const data = (op: string, fields: Partial<Cmd> = {}) =>
	({
		op,
		version: 0,
		item: 0,
		target: 0,
		body: "Prova",
		choice: "A",
		...fields,
	}) as Cmd;
function run(
	r: Room,
	k: string,
	op: string,
	fields: Partial<Cmd> = {},
	time = now,
) {
	return command(
		r,
		k,
		data(op, { epoch: r.epoch, round: r.game?.round ?? -1, ...fields }),
		time,
		Object.keys(r.members),
	);
}
function setup() {
	const r = create(
		"ABC234",
		"a",
		data("create", { name: "Cap1", count: 3 }),
		now,
	);
	const ticket = run(r, "a", "invite", { choice: "cap" });
	enter(r, "b", data("enter", { ticket, name: "Cap2" }), now);
	for (const name of ["Groc", "Rosa"])
		enter(r, name, data("join", { name, profile: 0 }), now);
	return r;
}
test("El perfil és exclusiu i el QR caduca als 120 segons", () => {
	const r = setup();
	assert.notEqual(r.teams[0].profile, r.teams[1].profile);
	const ticket = run(r, "Groc", "invite", { choice: "ajudant" });
	assert.throws(() => enter(r, "c", data("enter", { ticket }), now + 120000));
	run(r, "a", "remove", { target: 0, name: "Groc" });
	assert.equal(r.members.Rosa.team, 0);
	assert.throws(() => view(r, "Groc", now, []));
});
test("El termini del servidor preval sobre una pantalla antiga", () => {
	const r = setup();
	run(r, "a", "start");
	const epoch = r.epoch;
	run(r, "a", "pause", {}, now + 20000);
	assert.equal(r.paused, 220000);
	tick(r, now + 300000, []);
	assert.equal(r.phase, "creacio");
	run(r, "b", "resume", {}, now + 300000);
	assert.equal(r.deadline, now + 520000);
	assert.throws(() => run(r, "Groc", "send", { epoch }, now + 301000));
	assert.throws(() => run(r, "Groc", "send", {}, r.deadline));
	tick(r, r.deadline, []);
	assert.equal(r.phase, "revisio");
	run(r, "a", "resolve");
	assert.equal(r.game?.history.length, 1);
	assert.throws(() => run(r, "b", "resolve"));
});
test("Notes cegues, reassignació, substitució i dues secundàries", () => {
	const r = setup();
	run(r, "a", "start");
	run(r, "Groc", "send");
	run(r, "a", "grade", { grade: 6 });
	assert.throws(() => run(r, "a", "grade", { grade: 7 }));
	assert.ok(!JSON.stringify(view(r, "b", now, [])).includes('"grade":6'));
	const ticket = run(r, "a", "invite", { choice: "cap" });
	enter(r, "c", data("enter", { ticket, name: "Cap3" }), now);
	tick(r, now + 31000, ["a", "c"]);
	run(r, "c", "grade", { grade: 8 });
	run(r, "a", "reopen");
	assert.throws(() => run(r, "Groc", "send"));
	run(r, "Groc", "send", { version: 1 });
	for (const item of [1, 2]) run(r, "Groc", "extra", { item, version: 1 });
	assert.throws(() => run(r, "Groc", "extra", { item: 3, version: 1 }));
	run(r, "b", "close");
	assert.throws(() => run(r, "a", "resolve"));
	for (const [item, p] of r.slots[0].pieces.entries()) {
		for (const k of p.assignees)
			run(r, k, "grade", { version: 1, item, grade: 8 });
	}
	run(r, "a", "resolve");
	assert.equal(r.game?.history[0].posts[0].secondaryGrades?.length, 2);
	assert.equal(r.game?.teams[0].quality.length, 1);
	assert.throws(() => run(r, "Groc", "react", { version: 1, grade: 1 }));
	run(r, "Rosa", "react", { version: 1, grade: 1 });
	run(r, "Rosa", "react", { version: 1, grade: -1 });
	assert.deepEqual(Object.values(r.reactions["0-0"]), [-1]);
});
test("PostgreSQL local conserva la sala després de reiniciar, denega la lectura directa i elimina en cascada", async () => {
	const path = mkdtempSync(join(tmpdir(), "viral-pg-"));
	let db = new PGlite(path);
	try {
		await db.exec(
			readFileSync("supabase/migrations/202612180001_sala.sql", "utf8"),
		);
		await db.query("insert into viral.rooms values('ABC234',12345,$1::jsonb)", [
			JSON.stringify(setup()),
		]);
		await db.exec(
			"insert into viral.devices values ('test','ABC234',0);insert into viral.results values('ABC234',1,'{}');",
		);
		await assert.rejects(
			db.exec("insert into viral.results values('ABC234',1,'{}')"),
		);
		await db.close();
		db = new PGlite(path);
		assert.equal(
			(await db.query("select state from viral.rooms")).rows.length,
			1,
		);
		await db.exec(
			"create role lector;grant usage on schema viral to lector;grant select on all tables in schema viral to lector;set role lector",
		);
		for (const table of ["rooms", "devices", "results"])
			assert.equal(
				(await db.query(`select * from viral.${table}`)).rows.length,
				0,
			);
		await db.exec("reset role;delete from viral.rooms");
		assert.equal(
			(await db.query("select * from viral.devices")).rows.length,
			0,
		);
		assert.equal(
			(await db.query("select * from viral.results")).rows.length,
			0,
		);
	} finally {
		await db.close();
		rmSync(path, { recursive: true, force: true });
	}
});
test("El mur separa comentaris, avisos i la reacció única del canal", () => {
	const r = setup();
	assert.equal(r.media, false);
	run(r, "a", "start");
	run(r, "Groc", "send");
	assert.throws(() => run(r, "Rosa", "comment"));
	run(r, "a", "close");
	for (const cap of ["a", "b"]) run(r, cap, "grade", { grade: 7 });
	run(r, "a", "resolve");
	assert.throws(() => run(r, "Rosa", "comment", { body: "a".repeat(181) }));
	run(r, "Rosa", "comment", { body: "Pregunta de prova" });
	run(r, "Groc", "flagComment", { comment: 0 });
	const see = (id: string) => view(r, id, now, []).teams[0].posts[0];
	assert.ok(see("a").comments[0].reported);
	assert.ok(!see("Rosa").comments[0].reported);
	assert.throws(() => run(r, "Groc", "hideComment", { comment: 0 }));
	run(r, "a", "hideComment", { comment: 0 });
	assert.equal(see("Rosa").comments.length, 0);
	for (const grade of [1, -1, 2, 3, 4, 5, 6])
		run(r, "Rosa", "react", { grade });
	assert.equal(
		see("Groc").totals.reduce((a, b) => a + b),
		1,
	);
	assert.equal(see("Rosa").mine, 6);
	run(r, "a", "hide");
	assert.throws(() => run(r, "Rosa", "comment"));
});
test("El mur substitueix la previsió i només liquida un cop sense comptar el públic fictici", () => {
	const r = setup();
	run(r, "a", "start");
	assert.ok(r.game?.draws);
	Object.assign(r.game.teams[0].stats, { popularitat: 45, polemica: 40 });
	for (const row of r.game.draws[0]) for (const d of row) d.sign = 99;
	run(r, "Groc", "send");
	run(r, "a", "close");
	for (const cap of ["a", "b"]) run(r, cap, "grade", { grade: 6 });
	run(r, "a", "resolve");
	const read = () => view(r, "Rosa", now, []);
	assert.equal(read().categories, undefined);
	assert.equal(read().teams[0].explanations?.length, 5);
	assert.equal(read().teams[1].explanations?.length, 8);
	assert.ok(read().teams[0].posts[0].audience);
	assert.equal(read().teams[0].posts[0].comments.length, 0);
	const stats = () => ({ ...r.game?.teams[0].stats });
	const start = stats();
	run(r, "Rosa", "comment");
	const once = stats();
	assert.equal(once.popularitat, Number(start.popularitat) + 4);
	run(r, "Rosa", "comment");
	assert.deepEqual(stats(), once);
	run(r, "Rosa", "react", { grade: 5 });
	run(r, "Rosa", "react", { grade: 4 });
	assert.equal(stats().polemica, Number(start.polemica) + 2);
	run(r, "Rosa", "react", { grade: 1 });
	assert.equal(stats().polemica, start.polemica);
	assert.equal(stats().diners, start.diners);
	run(r, "a", "hide");
	const hidden = stats();
	assert.equal(hidden.likes, 0);
	assert.equal(hidden.diners, 1008);
	assert.equal(read().teams[0].posts.length, 0);
	run(r, "a", "next");
	assert.throws(() => run(r, "b", "next"));
	assert.deepEqual(stats(), hidden);
});
test("La partida sencera conserva les missions en recalcular el mur i protegeix la bústia", () => {
	const r = setup();
	r.count = 6;
	run(r, "a", "start");
	assert.throws(() => run(r, "a", "buy", { choice: "camera" }));
	assert.equal(view(r, "a", now, []).box, undefined);
	assert.throws(() => run(r, "Groc", "send", { plan: { partner: 0 } }));
	run(r, "Groc", "send", { plan: { partner: 1 } });
	run(r, "Rosa", "send", { plan: { partner: 0 } });
	assert.throws(() =>
		run(r, "Rosa", "cooperation", { accept: true, partnerVersion: 0 }),
	);
	assert.throws(() =>
		run(r, "a", "cooperation", { accept: true, partnerVersion: 1 }),
	);
	run(r, "a", "cooperation", { accept: true, partnerVersion: 0 });
	assert.equal(view(r, "Groc", now, []).teams[0].cooperation, undefined);
	run(r, "a", "close");
	for (const target of [0, 1])
		for (const cap of ["a", "b"]) run(r, cap, "grade", { grade: 8, target });
	run(r, "a", "resolve");
	const done = [...(r.game?.teams[0].done ?? [])];
	assert.ok(done.includes(1));
	for (const grade of [1, -1, 2, 4, 5]) {
		run(r, "Rosa", "react", { grade });
		assert.deepEqual(r.game?.teams[0].done, done);
	}
	run(r, "a", "next");
	assert.deepEqual(r.game?.teams[0].done, done);
});
test("Rebutjar l’oferta és privat i gratuït, i un ajudant no pot comprar", () => {
	const r = setup();
	r.count = 6;
	const ticket = run(r, "Groc", "invite", { choice: "ajudant" });
	enter(r, "aux", data("enter", { ticket }), now);
	run(r, "a", "start");
	assert.ok(r.game?.season);
	assert.throws(() => run(r, "aux", "buy", { choice: "radar1" }));
	const a = r.game.season.channels[0];
	a.offers.push({
		id: "oferta-privada",
		equip: "0",
		marca: {
			id: "m",
			empresa: "Marca Arrels",
			sector: "aigua",
			baseEUR: 500,
			preferits: [],
			format: "Tuit",
			encarrec: "Cita la marca",
			intern: { risc: "alt", credibilitat: -8, polemica: 7 },
		},
		rebuda: 1,
		importCentims: 50000,
		estat: "pendent",
	});
	const balance = r.game.teams[0].stats.diners;
	assert.ok(
		!JSON.stringify(view(r, "Rosa", now, [])).includes("oferta-privada"),
	);
	assert.throws(() => run(r, "Rosa", "decline", { choice: "oferta-privada" }));
	run(r, "Groc", "decline", { choice: "oferta-privada" });
	assert.equal(r.game.teams[0].stats.diners, balance);
	assert.throws(() =>
		run(r, "Groc", "send", {
			body: "Marca Arrels",
			plan: { offer: "oferta-privada" },
		}),
	);
});
test("El cap reparteix i només el principal destinatari pot activar", () => {
	const r = setup();
	r.count = 6;
	run(r, "a", "start");
	const gift = {
		to: [0],
		round: 0,
		code: "V04",
		sender: "Arrels",
		message: "Hola",
		reason: "nota-interna",
	};
	assert.throws(() => run(r, "Rosa", "grant", { gift }));
	run(r, "a", "grant", { gift });
	assert.equal(view(r, "b", now, []).gifts?.records[0].author, "Cap1");
	assert.ok(!JSON.stringify(view(r, "Groc", now, [])).includes("nota-interna"));
	assert.equal(view(r, "Rosa", now, []).inventory?.bag.length, 0);
	const activation = { id: 1, target: 1 };
	assert.throws(() => run(r, "Rosa", "activate", { activation }));
	assert.throws(() => run(r, "Groc", "activate", { activation, version: 4 }));
	run(r, "Groc", "activate", { activation });
	assert.throws(() => run(r, "b", "withdraw", { item: 1 }));
	assert.equal(view(r, "Groc", now, []).inventory?.used, true);
});
test("El servidor comprova les rareses i aplica la durada configurada", () => {
	const config = structuredClone(defaults);
	config.minutes = 2;
	config.weights.cap = [0, 0, 0, 101];
	const room = () =>
		create(
			"ABC234",
			"a",
			data("create", { name: "Cap1", count: 6, config }),
			now,
		);
	assert.throws(room);
	config.weights.cap = [0, 0, 0, 100];
	const r = room();
	const ticket = run(r, "a", "invite", { choice: "cap" });
	enter(r, "b", data("enter", { ticket, name: "Cap2" }), now);
	for (const name of ["Groc", "Rosa"])
		enter(r, name, data("join", { name, profile: 0 }), now);
	run(r, "a", "start");
	assert.equal(r.deadline, now + 120000);
	const gift = {
		to: [0],
		round: 0,
		code: "random",
		sender: "Arrels",
		message: "Hola",
		reason: "nota",
	};
	assert.throws(() => run(r, "a", "grant", { gift }, r.deadline + 1));
});
test("Gala amb dos vots vàlids i un tercer cap desconnectat, sense duplicar premis", () => {
	const r = setup();
	const ticket = run(r, "a", "invite", { choice: "cap" });
	enter(r, "c", data("enter", { ticket, name: "Cap3" }), now);
	run(r, "a", "start");
	const g = r.game;
	assert.ok(g);
	r.phase = "gala";
	g.phase = "gala";
	run(r, "a", "award", { ids: [0, 1, 0] });
	tick(r, now + 31000, ["a"]);
	assert.equal(r.phase, "gala");
	run(r, "b", "award", { ids: [0, 1, 0] });
	assert.equal(r.phase, "gala");
	tick(r, now + 32000, ["a", "b"]);
	assert.equal(r.phase, "final");
	tick(r, now + 33000, ["a", "b", "c"]);
	assert.deepEqual(
		r.game?.teams.map((t) => t.stats.premis),
		[2, 1],
	);
});
test("Un cap només pot abstenir un equip absent i sense vot", () => {
	const r = setup();
	enter(r, "Verd", data("join", { name: "Verd", profile: 2 }), now);
	run(r, "a", "start");
	const g = r.game;
	assert.ok(g);
	g.teams[0].done = [0];
	g.teams[1].done = [0];
	g.teams[1].stats = { ...g.teams[0].stats };
	g.phase = "vote";
	r.phase = "vot";
	assert.throws(() => run(r, "a", "abstain", { target: 2 }));
	const abstain = (k: string, target: number) =>
		command(r, k, data("abstain", { epoch: r.epoch, round: 0, target }), now, [
			"a",
			"b",
			"Groc",
			"Rosa",
		]);
	assert.throws(() => abstain("Groc", 2));
	assert.throws(() => abstain("a", 1));
	abstain("a", 2);
	assert.equal(r.phase, "final");
	assert.deepEqual(view(r, "a", now, []).winners, [0, 1]);
});
test("Rectificació privada, sense tercera nota i només abans del mur", () => {
	const r = setup();
	run(r, "a", "start");
	run(r, "Groc", "send");
	run(r, "a", "grade", { grade: 6 });
	assert.throws(() => run(r, "b", "correct", { previous: 6, grade: 9 }));
	assert.equal(view(r, "b", now, []).teams[0].posts[0].myGrade, undefined);
	run(r, "a", "correct", { previous: 6, grade: 9 });
	assert.throws(() => run(r, "a", "correct", { previous: 6, grade: 7 }));
	run(r, "b", "grade", { grade: 7 });
	run(r, "a", "close");
	run(r, "a", "resolve");
	assert.equal(r.game?.teams[0].quality[0], 8);
	assert.throws(() => run(r, "a", "correct", { previous: 9, grade: 1 }));
});
test("Reobrir una de les peces invalida l’acreditació de la parella", () => {
	const r = setup();
	r.count = 6;
	run(r, "a", "start");
	run(r, "Groc", "send", { plan: { partner: 1 } });
	run(r, "Rosa", "send", { plan: { partner: 0 } });
	run(r, "a", "cooperation", { accept: true, partnerVersion: 0 });
	run(r, "a", "reopen", { target: 1 });
	run(r, "Rosa", "send", { version: 1, plan: { partner: 0 } });
	assert.equal(view(r, "a", now, []).teams[0].cooperation?.checked, false);
});
test("Marge limitat a l’adjunt confirmat, sense publicació tàcita ni duplicats", async () => {
	for (const fallback of [false, true]) {
		const r = setup();
		run(r, "a", "start");
		run(r, "Groc", "send");
		const slot = r.slots[0],
			piece = slot.pieces.pop();
		assert.ok(piece);
		piece.media = { id: "test", kind: "video" };
		slot.pending = { piece, file: "test", owner: "Groc", fallback };
		assert.throws(() => run(r, "Groc", "skip"));
		run(r, "a", "close");
		assert.ok(acceptsUpload(r, 0, "Groc", "test", "finish", now + 29999));
		assert.ok(!acceptsUpload(r, 0, "Groc", "test", "finish", now + 30000));
		assert.ok(!acceptsUpload(r, 0, "Groc", "altre", "chunk", now + 2));
		assert.ok(!acceptsUpload(r, 0, "Groc", "test", "begin", now + 2));
		assert.ok(!acceptsUpload(r, 0, "Rosa", "test", "finish", now + 2));
		assert.throws(() => run(r, "a", "resolve"));
		const query = async <T extends Record<string, unknown>>() =>
			[{ stage: "upload" }] as unknown as T[];
		await settleUploads(query, r, now + 29999);
		assert.ok(slot.pending);
		await settleUploads(query, r, now + 30000);
		await settleUploads(query, r, now + 30001);
		assert.equal(slot.pending, undefined);
		assert.equal(slot.pieces.length, Number(fallback));
		assert.equal(slot.pieces[0]?.media, undefined);
	}
});

import { position } from "../src/game/rellotge.ts";
test("Comandament compartit, pausa independent, tall, rectificació privada i cua", () => {
	const r = setup();
	const ticket = run(r, "a", "invite", { choice: "pantalla" });
	enter(r, "screen", data("enter", { ticket, name: "TV" }), now);
	run(r, "a", "start");
	for (const [target, key] of ["Groc", "Rosa"].entries()) {
		run(r, key, "send");
		for (const k of ["a", "b"])
			run(r, k, "grade", {
				grade: 7,
				target,
				tags: ["Divertit", "Potencial viral"],
			});
	}
	run(r, "a", "close");
	run(r, "a", "resolve");
	const remoteRev = r.remote?.rev;
	assert.throws(() => run(r, "Groc", "remote", { choice: "pause", remoteRev }));
	run(r, "a", "remote", { choice: "pause", remoteRev }, now + 1200);
	assert.throws(() => run(r, "b", "remote", { choice: "mute", remoteRev }));
	const tv = () => view(r, "screen", now, []);
	assert.equal(position(tv().playlist, r.remote, now + 9000).elapsed, 1200);
	run(
		r,
		"a",
		"remote",
		{ choice: "auto", remoteRev: r.remote?.rev },
		now + 9000,
	);
	assert.equal(position(tv().playlist, r.remote, now + 9100).elapsed, 1300);
	assert.equal(tv().playlist.length, 2);
	const previous = view(r, "a", now, []).teams[0].posts[0].intensity;
	run(r, "b", "viral", {
		grade: previous === -5 ? 2 : -5,
		previous,
		body: "Motiu reservat",
	});
	assert.equal(r.changes?.length, 1);
	assert.equal(
		view(r, "a", now, []).teams[0].posts[0].intensity,
		previous === -5 ? 2 : -5,
	);
	assert.doesNotMatch(
		JSON.stringify(tv()),
		/Motiu reservat|Potencial viral|Divertit|myGrade":/,
	);
	run(r, "a", "hide", {}, now + 9200);
	assert.equal(tv().playlist.length, 1);
	assert.equal(tv().playlist[0].target, 1);
	assert.equal(position(tv().playlist, r.remote, now + 9200).elapsed, 0);
});
test("Notícia compatible a l'inici i a la ronda següent", () => {
	const r = setup();
	r.count = 6;
	const choices = () => view(r, "a", now, []).news;
	const first = choices()?.short[0].id;
	assert.ok(first);
	assert.throws(() => run(r, "Groc", "news", { choice: first }));
	run(r, "a", "news", { choice: first });
	run(r, "a", "start");
	assert.equal(r.game?.deck[0], first);
	run(r, "a", "close");
	run(r, "a", "resolve");
	const n = choices();
	assert.ok(n);
	assert.ok(!n.all.some((x) => x.id === first));
	run(r, "a", "news", { choice: n.short[1].id, version: n.page });
	run(r, "a", "next");
	assert.equal(r.game?.deck[1], n.short[1].id);
});
test("Només es pot cedir una revisió pendent a un tercer cap", () => {
	const r = setup();
	const ticket = run(r, "a", "invite", { choice: "cap" });
	enter(r, "c", data("enter", { ticket, name: "Cap3" }), now);
	run(r, "a", "start");
	run(r, "Groc", "send");
	const p = r.slots[0].pieces[0],
		[k, l] = p.assignees;
	const third = ["a", "b", "c"].find((x) => !p.assignees.includes(x));
	assert.ok(third);
	run(r, k, "grade", { grade: 8 });
	const name = r.members[third].name;
	assert.throws(() =>
		run(r, "a", "assign", { choice: r.members[k].name, name }),
	);
	run(r, "a", "assign", { choice: r.members[l].name, name });
	assert.ok(p.assignees.includes(third));
	assert.equal(p.reviews[k].grade, 8);
});
test("Reobrir una peça manté les germanes, conserva l’original i invalida enviaments antics", () => {
	const r = setup();
	run(r, "a", "start");
	run(r, "Groc", "send");
	run(r, "Groc", "extra", { item: 1 });
	run(r, "Groc", "extra", { item: 2 });
	for (const item of [0, 1, 2]) run(r, "a", "grade", { item, grade: 9 });
	run(r, "a", "reopenPiece", { item: 1 });
	assert.throws(() => run(r, "Rosa", "replace", { item: 1, version: 1 }));
	assert.throws(() => run(r, "Groc", "replace", { item: 0, version: 1 }));
	assert.equal(r.slots[0].pieces[1].reviews.a.grade, 9);
	run(r, "Groc", "replace", { item: 1, version: 1, body: "Rectificació" });
	assert.throws(() => run(r, "a", "grade", { item: 1, version: 1, grade: 1 }));
	assert.deepEqual(
		r.slots[0].pieces.map((p) => p.reviews.a?.grade),
		[9, undefined, 9],
	);
	assert.equal(r.slots[0].pieces[1].body, "Rectificació");
	run(r, "a", "reopenPiece", { item: 0, version: 2 });
	run(r, "Groc", "keep", { item: 0, version: 3 });
	assert.equal(r.slots[0].pieces[0].reviews.a.grade, 9);
});

test("Comptes de ficció amb control exclusiu, moderació i afinitat privada", () => {
	const r = setup();
	r.count = 6;
	const ticket = run(r, "a", "invite", { choice: "pantalla" });
	enter(r, "tv", data("enter", { ticket, name: "TV" }), now);
	run(r, "a", "start");
	const name = "PS07";
	run(r, "a", "voiceTake", { name });
	assert.throws(() => run(r, "b", "voiceTake", { name }));
	assert.throws(() => run(r, "Groc", "voiceTake", { name }));
	assert.equal(view(r, "Groc", now, []).voices, undefined);
	run(r, "Groc", "send", { choice: "B" });
	run(r, "a", "grade", { grade: 6 });
	run(r, "b", "grade", { grade: 6 });
	run(r, "a", "close");
	run(r, "a", "resolve");
	const get = (id: string) => view(r, id, now, Object.keys(r.members)).voices;
	assert.ok(!get("a")?.notes.some((n) => n.actor === name));
	assert.equal(get("tv"), undefined);
	const count = get("a")?.count;
	const post = {
		name,
		target: -1,
		choice: "Publicació",
		version: count,
		body: "Una notícia manual",
	};
	assert.throws(() => run(r, "b", "voicePost", post));
	run(r, "a", "voicePost", post);
	assert.throws(() => run(r, "a", "voicePost", post));
	const n = get("Groc")?.notes.find((n) => n.actor === name);
	assert.ok(n);
	const note = { name, target: n.index, version: n.revision };
	assert.equal(n.by, undefined);
	assert.ok(
		get("Groc")?.roster.every(
			(p) => p.control === undefined && p.exact === undefined,
		),
	);
	assert.equal(get("a")?.notes.find((n) => n.actor === name)?.by, "Cap1");
	const ch = r.game?.season?.channels[0];
	assert.ok(ch);
	ch.items.push({ id: "radar1", start: 0, end: 0 });
	const value = () => get("Groc")?.roster.find((p) => p.id === name)?.exact;
	const old = value();
	assert.equal(typeof old, "number");
	run(r, "Groc", "voiceVote", { ...note, previous: 0, grade: 1 });
	assert.throws(() =>
		run(r, "Groc", "voiceVote", { ...note, previous: 0, grade: -2 }),
	);
	run(r, "Groc", "voiceVote", { ...note, previous: 1, grade: -2 });
	assert.equal(value(), Number(old) - 2);
	assert.equal(
		get("Rosa")?.roster.find((p) => p.id === name)?.exact,
		undefined,
	);
	run(r, "Rosa", "voiceReply", { ...note, body: "Resposta al compte" });
	assert.throws(() =>
		run(r, "Rosa", "voiceReply", { ...note, body: "Duplicada" }),
	);
	run(r, "Rosa", "voiceFlag", note);
	assert.equal(get("a")?.notes.find((n) => n.actor === name)?.flagged, true);
	run(r, "a", "voiceRemoveReply", { ...note, item: 0 });
	assert.deepEqual(
		get("Groc")?.notes.find((n) => n.actor === name)?.replies,
		[],
	);
	run(r, "a", "voiceRelease", { name });
	assert.equal(get("Groc")?.notes.filter((n) => n.actor === name).length, 1);
	const reply = get("a")?.notes.find((n) => n.target === 0);
	assert.ok(reply);
	run(r, "a", "hide");
	assert.ok(!get("Groc")?.notes.some((n) => n.index === reply.index));
	const baseline = r.game?.history[0].outcome?.channels[0].affinity[name] ?? 0;
	run(r, "a", "next");
	assert.equal(r.game?.season?.channels[0].affinity[name], baseline - 2);
});

test("El projector i els equips reben el seguiment resolt sense les tirades ni els pendents", () => {
	const r = setup();
	r.count = 6;
	const ticket = run(r, "a", "invite", { choice: "pantalla" });
	enter(r, "tv", data("enter", { ticket, name: "TV" }), now);
	run(r, "a", "start");
	run(r, "a", "close");
	run(r, "a", "resolve");
	const season = r.game?.history[0].outcome;
	assert.ok(season);
	const first = {
		root: "origen",
		team: 0,
		source: 0,
		actor: "PS07",
		card: "G14",
		depth: 1 as const,
		odds: 40,
		roll: 1,
		timeRoll: 10,
		due: 1,
		delta: 2,
		body: "La ràdio recupera el cartell.",
	};
	season.stories = [
		first,
		{ ...first, team: 1, root: "pendent", due: 3, body: "Encara és privat." },
	];
	run(r, "a", "next");
	const v = view(r, "tv", now, []);
	assert.equal(v.developments.length, 1);
	assert.equal(v.developments[0].body, first.body);
	assert.deepEqual(v.developments, view(r, "Groc", now, []).developments);
	assert.doesNotMatch(
		JSON.stringify(v.developments),
		/roll|timeRoll|odds|due|root|Encara és privat/,
	);
});

test("Retirar la principal sense notes no bloqueja la secundària ni el tancament", () => {
	const r = setup();
	r.count = 6;
	run(r, "a", "start");
	run(r, "Groc", "send", { plan: {} });
	run(r, "Groc", "extra", { item: 1 });
	run(r, "a", "close");
	run(r, "a", "hide");
	assert.equal(view(r, "a", now, []).teams[0].posts[0].assigned, false);
	for (const id of ["a", "b"]) run(r, id, "grade", { item: 1, grade: 8 });
	run(r, "a", "resolve");
	const pieces = r.game?.history[0].details?.[0].pieces;
	assert.equal(pieces?.[0].likes, 0);
	assert.ok((pieces?.[1].likes ?? 0) > 0);
	assert.deepEqual(
		view(r, "Rosa", now, []).teams[0].posts.map((p) => p.item),
		[1],
	);
});
test("La gala rebutja un canal fora de la terna pública", () => {
	const r = setup();
	for (const name of ["Blau", "Verd"])
		enter(r, name, data("join", { name, profile: 0 }), now);
	run(r, "a", "start");
	for (let j = 0; j < r.count; j++) {
		run(r, "a", "close");
		run(r, "a", "resolve");
		run(r, "a", "next");
	}
	const { nominations, proposed } = view(r, "a", now, []);
	assert.ok(nominations && proposed);
	const outsider = r.teams.findIndex(
		(_, i) => !nominations[0].some((n) => n.team === i),
	);
	assert.ok(outsider >= 0);
	assert.throws(() =>
		run(r, "a", "award", { ids: [outsider, ...proposed.slice(1)] }),
	);
	for (const id of ["a", "b"]) run(r, id, "award", { ids: proposed });
	assert.deepEqual(r.game?.awards, proposed);
});

test("Només un cap pot habilitar adjunts en una sala existent", () => {
	const r = setup();
	assert.equal(view(r, "Groc", now, []).media, false);
	assert.throws(() => run(r, "Groc", "enableMedia", { media: true }));
	run(r, "a", "start");
	assert.throws(() => run(r, "a", "enableMedia"));
	run(r, "a", "enableMedia", { media: true });
	assert.equal(view(r, "Groc", now, []).media, true);
	assert.throws(() => run(r, "Rosa", "enableMedia", { media: true }));
});

test("L’avatar es desa i només el canal rep la seva evolució", () => {
	const r = setup();
	run(r, "Groc", "edit", { name: "Groc", profile: 0, avatar: 4 });
	assert.equal(view(r, "Rosa", now, []).teams[0].avatar, 4);
	const ticket = run(r, "a", "invite", { choice: "pantalla" });
	enter(r, "tv", data("enter", { ticket, name: "TV" }), now);
	run(r, "a", "start");
	run(r, "a", "close");
	run(r, "a", "resolve");
	run(r, "a", "next");
	assert.equal(view(r, "Groc", now, []).teams[0].history?.length, 1);
	assert.equal(view(r, "Rosa", now, []).teams[0].history, undefined);
	assert.equal(view(r, "tv", now, []).teams[0].history, undefined);
});

test("El cap rep una petició d’adjunts per equip i habilita la sala", () => {
	const r = setup();
	run(r, "a", "start");
	assert.throws(() => run(r, "a", "requestMedia"));
	for (let j = 0; j < 2; j++) run(r, "Groc", "requestMedia");
	assert.equal(view(r, "a", now, []).mediaRequests, 1);
	assert.equal(view(r, "Rosa", now, []).mediaRequests, undefined);
	assert.equal(view(r, "Groc", now, []).mediaRequested, true);
	run(r, "b", "enableMedia", { media: true });
	assert.equal(view(r, "Groc", now, []).mediaRequested, false);
});

test("Una enquesta és privada fins al mur i cada rival té un sol vot substituïble", () => {
	const r = setup();
	run(r, "a", "start");
	assert.throws(() => run(r, "Groc", "send", { poll: ["Igual", "igual"] }));
	run(r, "Groc", "send", { poll: ["Devolució", "Val"] });
	assert.equal(view(r, "Rosa", now, []).teams[0].posts.length, 0);
	assert.throws(() => run(r, "Rosa", "pollVote", { grade: 1 }));
	run(r, "a", "close");
	for (const cap of ["a", "b"]) run(r, cap, "grade", { grade: 7 });
	run(r, "a", "resolve");
	assert.throws(() => run(r, "Groc", "pollVote", { grade: 1 }));
	const before = r.game?.teams[0].stats;
	run(r, "Rosa", "pollVote", { grade: 0 });
	run(r, "Rosa", "pollVote", { grade: 1 });
	assert.deepEqual(
		view(r, "Rosa", now, []).teams[0].posts[0].poll?.counts,
		[0, 1],
	);
	assert.equal(view(r, "Rosa", now, []).teams[0].posts[0].poll?.mine, 1);
	assert.equal(
		view(r, "Groc", now, []).teams[0].posts[0].poll?.mine,
		undefined,
	);
	assert.deepEqual(r.game?.teams[0].stats, before);
	run(r, "a", "hide");
	assert.throws(() => run(r, "Rosa", "pollVote", { grade: 0 }));
});

test("La història exigeix un adjunt i caduca en passar a la gala", () => {
	const r = setup();
	run(r, "a", "start");
	const file = { id: "historia", kind: "foto" as const };
	const round = () => {
		run(r, "a", "close");
		run(r, "a", "resolve");
		run(r, "a", "next");
	};
	for (let j = 0; j < r.count - 1; j++) round();
	assert.throws(() => run(r, "Groc", "send", { story: true }));
	const at = r.deadline - 1;
	const story = data("send", {
		epoch: r.epoch,
		round: r.count - 1,
		story: true,
	});
	command(r, "Groc", story, at, ["a", "b"], file);
	assert.equal(view(r, "Rosa", now, []).teams[0].posts.length, 0);
	run(r, "a", "close");
	for (const cap of ["a", "b"]) run(r, cap, "grade", { grade: 7 });
	run(r, "a", "resolve");
	assert.equal(view(r, "Rosa", now, []).teams[0].posts[0].story, true);
	run(r, "a", "next");
	assert.deepEqual(view(r, "Groc", now, []).teams[0].posts, []);
	assert.equal(r.game?.history.at(-1)?.posts[0].signals?.[0]?.story, true);
});

test("Arrels Social valida comunicats i mems sense barrejar formats", () => {
	const r = setup();
	run(r, "a", "start");
	assert.throws(() =>
		run(r, "Groc", "send", { editorial: "mem", overlay: "Text" }),
	);
	assert.throws(() =>
		run(r, "Groc", "send", { editorial: "comunicat", poll: ["A", "B"] }),
	);
	run(r, "Groc", "send", {
		editorial: "comunicat",
		body: "Us expliquem el canvi.",
	});
	assert.equal(view(r, "Rosa", now, []).teams[0].posts.length, 0);
	assert.equal(view(r, "a", now, []).teams[0].posts[0].editorial, "comunicat");
	assert.equal(view(r, "a", now, []).teams[0].posts[0].sentAt, now);
	const c = data("send", {
		epoch: r.epoch,
		round: 0,
		editorial: "mem",
		overlay: " Quan plou ",
	});
	command(r, "Rosa", c, now, ["a", "b"], { id: "foto", kind: "foto" });
	assert.equal(view(r, "a", now, []).teams[1].posts[0].overlay, "Quan plou");
});

test("Coautoria amb consentiment, dos jutges i una sola peça al mur", () => {
	const r = setup();
	run(r, "a", "start");
	run(r, "Groc", "send");
	run(r, "Rosa", "send", { choice: "B" });
	run(r, "Groc", "extra", { item: 1, coauthor: 1, body: "Compartida" });
	const draws = r.game?.draws?.[0];
	assert.ok(draws);
	draws[0][1].sign = 0;
	draws[1][0].sign = 100;
	const offer = { target: 0, item: 1, accept: true };
	assert.throws(() => run(r, "Groc", "coauthorReply", offer));
	assert.equal(view(r, "Rosa", now, []).coauthorOffers.length, 1);
	run(r, "Rosa", "coauthorReply", offer);
	assert.equal(view(r, "Rosa", now, []).teams[1].usedSlots, 2);
	run(r, "a", "close");
	for (const cap of ["a", "b"]) {
		run(r, cap, "grade", { grade: 7 });
		run(r, cap, "grade", { grade: 7, target: 1 });
		run(r, cap, "grade", { grade: 8, item: 1 });
	}
	run(r, "a", "resolve");
	const h = r.game?.history[0];
	assert.ok(h);
	assert.equal(h.posts[1].choice, "B");
	const owner = h.details?.[0].pieces[1];
	const guest = h.details?.[1].pieces[1];
	assert.ok(owner && guest && owner.totalLikes);
	assert.equal(owner.likes + guest.likes, owner.totalLikes);
	assert.equal(owner.sign, 1);
	assert.equal(guest.sign, 1);
	assert.equal(h.details?.[1].streak, 0);
	assert.equal(view(r, "Rosa", now, []).teams[0].posts[1].coauthor, 1);
	assert.equal(view(r, "Rosa", now, []).teams[1].posts.length, 1);
	assert.throws(() => run(r, "Rosa", "react", { item: 1, grade: 1 }));
	assert.throws(() => run(r, "Rosa", "repost", { item: 1, accept: true }));
	const signal = () => r.game?.history[0].details?.[0].pieces[0];
	const before = signal();
	assert.ok(before);
	run(r, "Rosa", "repost", { accept: true });
	assert.deepEqual(view(r, "Groc", now, []).teams[0].posts[0].reposts, [1]);
	assert.equal(signal()?.interactions, before.interactions + 1);
	assert.ok((signal()?.positive ?? 0) > before.positive);
	run(r, "Rosa", "repost", { accept: true });
	assert.equal(signal()?.interactions, before.interactions + 1);
	run(r, "Rosa", "repost", { accept: false });
	assert.deepEqual(view(r, "Groc", now, []).teams[0].posts[0].reposts, []);
	assert.deepEqual(signal(), before);
	run(r, "a", "hide", { item: 1 });
	assert.equal(r.game?.history[0].details?.[1].pieces[1].likes, 0);
});
