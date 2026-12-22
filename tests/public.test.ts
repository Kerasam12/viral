import { test } from "node:test";
import assert from "node:assert/strict";
import { createGame, cards, calculate, keys } from "../src/game/partida.ts";
import { message, nominees, questions, reasons } from "../src/game/public.ts";
function game() {
	const g = createGame(
		[0, 1, 2, 3].map((profile) => ({ name: `Grup ${profile}`, profile })),
		3,
		() => 0.9,
	);
	g.posts = g.teams.map(() => ({
		body: "Text personal que cal protegir",
		choice: "C",
		grades: [8, 8],
		original: [],
	}));
	return g;
}
test("Una pregunta concreta i diferent per carta del pilot", () => {
	assert.equal(new Set(cards.map((c) => questions[c.id])).size, cards.length);
	for (const c of cards) assert.ok(questions[c.id].endsWith("?"));
});
test("Públic reproduïble sense llegir textos, jugar de nou ni revelar les notes", () => {
	const g = game(),
		r = calculate(g),
		b = r.details?.[0];
	assert.ok(b);
	const m = message(b, 0, 0, 0, r.after[0], r.before[0], r.impact[0]);
	assert.match(m?.text ?? "", /canal|resposta|mur/);
	assert.deepEqual(calculate(g), r);
	assert.ok(!JSON.stringify(m).includes(g.posts[0].body));
	assert.deepEqual(
		reasons(r.before[0], r.after[0], b, false).map((x) => x.key),
		keys.slice(0, 5),
	);
	assert.equal(reasons(r.before[0], r.after[0], b, true).length, 8);
	assert.equal(
		message(undefined, 0, 0, 0, r.after[0], r.before[0], ""),
		undefined,
	);
});
test("Viralitat positiva i negativa amb probabilitats limitades i rendiments decreixents", () => {
	const g = game();
	assert.ok(g.draws);
	g.posts[0].signals = [
		{ votes: { 1: 1, 2: 1, 3: 1 }, comments: [1, 2, 3] },
		{},
		{},
	];
	g.posts[0].secondaryGrades = [
		[8, 8],
		[8, 8],
	];
	for (const d of g.draws[0][0]) {
		d.sign = 0;
		d.size = 95;
	}
	const r = calculate(g),
		p = r.details?.[0].pieces;
	assert.ok(p);
	assert.equal(p[0].sign, 1);
	assert.equal(p[0].multiplier, 10);
	assert.equal(p[0].interactions, 6);
	assert.ok(p[0].positive + p[0].negative <= 75);
	assert.equal(p[1].positive, 2 * p[2].positive);
	assert.ok(p[0].paid < p[0].likes);
	const h = game();
	assert.ok(h.draws);
	h.posts[0].grades = [1, 1];
	h.draws[0][0][0] = { sign: 10, size: 70, ads: 0 };
	const negative = calculate(h).details?.[0].pieces[0];
	assert.equal(negative?.sign, -1);
	assert.equal(negative.multiplier, 5);
	assert.equal(negative.paid, 0);
});
test("Una secundària al mateix ritme no duplica la popularitat ni el cost de vida", () => {
	const g = game();
	g.posts[0].choice = "A";
	const old = calculate(g);
	g.posts[0].secondaryGrades = [[8, 8]];
	const r = calculate(g);
	assert.ok(r.after[0].likes > old.after[0].likes);
	assert.ok(Math.abs(r.after[0].popularitat - old.after[0].popularitat) <= 1);
	assert.equal(r.after[0].salutMental, old.after[0].salutMental);
});
test("Les nominacions exclouen peces retirades i ponderen la trajectòria", () => {
	const g = game();
	g.posts[0].signals = [{ hidden: true, candidate: 2 }];
	g.posts[1].signals = [
		{ candidate: 2, original: 2, votes: { 0: 1, 2: 1, 3: 1 } },
	];
	const r = calculate(g);
	g.history.push(r);
	assert.equal(r.details?.[1].pieces[0].score, 87);
	const lists = nominees(g);
	assert.equal(lists[2][0].team, 1);
	assert.ok(!lists[2].some((x) => x.team === 0));
	for (const list of lists)
		assert.equal(new Set(list.map((x) => x.team)).size, 3);
});
test("La trajectòria només nomina canals visibles i la gala admet una ronda buida", () => {
	const g = game();
	for (const [i, post] of g.posts.entries())
		post.signals = [{ hidden: i !== 2 }];
	g.history.push(calculate(g));
	assert.deepEqual(
		nominees(g)[2].map((x) => x.team),
		[2],
	);
	g.history = [];
	for (const post of g.posts) post.choice = "";
	g.history.push(calculate(g));
	assert.ok(nominees(g).every((list) => list.length > 0));
});

import { effects, marks } from "../src/game/etiquetes.ts";
test("Etiquetes úniques, coincidències de risc i límit compartit", () => {
	assert.equal(marks({ tags: ["Original", "Original"] }), undefined);
	assert.equal(
		marks({ tags: ["Original", "Divertit", "Polèmic", "Incoherent"] }),
		undefined,
	);
	assert.deepEqual(marks({ candidate: true, original: true }), [
		"Original",
		"Candidat a premi",
	]);
	assert.equal(effects([["Desinformació"], []]).trust, 0);
	const e = effects([
		["Potencial viral", "Polèmic", "Desinformació"],
		["Potencial viral", "Polèmic", "Desinformació"],
	]);
	assert.ok(Math.abs(e.positive + e.negative - 30) < 1e-10);
	assert.equal(e.trust, -10);
	assert.equal(e.controversy, 25);
	assert.equal(effects([["Bona col·laboració"]]).popularity, 0);
	assert.equal(effects([["Bona col·laboració"]], true).popularity, 2);
});
