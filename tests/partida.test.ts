import test from "node:test";
import assert from "node:assert/strict";
import {
	advance,
	createGame,
	cards,
	calculate,
	standings,
	keys,
	type Game,
	type Action,
} from "../src/game/partida.ts";
const start = (n = 2) =>
	createGame(
		["A", "B", "C"].map((name, profile) => ({ name, profile })),
		n,
		() => 0.5,
	);
const act = (g: Game, type: Action["type"], data: Partial<Action> = {}) =>
	advance(g, { type, ...data }, g.revision);
test("G14 obre una baralla sense repeticions", () => {
	const g = start(8);
	assert.equal(g.deck[0], "G14");
	assert.equal(new Set(g.deck).size, 8);
	assert.throws(() =>
		createGame(
			[
				{ name: "A", profile: 1 },
				{ name: "a", profile: 0 },
			],
			2,
			Math.random,
		),
	);
});
test("Tres equips, dues notes, saturació, validació i resolució única", () => {
	let g = start();
	for (let i = 0; i < 3; i++) {
		g = act(g, "begin");
		assert.equal(act(g, "submit"), g);
		g = act({ ...g, choice: "C", draft: "text" }, "submit");
		assert.equal(g.draft, "");
		assert.equal(g.choice, "");
	}
	assert.throws(() => calculate(g));
	for (const value of [6, 9]) {
		assert.equal(g.phase, "judgeGate");
		g = act(g, "begin");
		assert.equal(act(g, "grade", { value: 11 }), g);
		for (let i = 0; i < 3; i++)
			g = act(g, "grade", { value, original: i === 1 });
	}
	const rev = g.revision;
	g = act(g, "resolve");
	assert.equal(advance(g, { type: "resolve" }, rev), g);
	assert.deepEqual(g.teams[0].quality, [7.5]);
	assert.match(g.history[0].impact[0], /10%/);
	assert.match(g.history[0].impact[1], /5%/);
	for (const ids of [[1, 1], [0, 1, 2], [4]])
		assert.equal(act(g, "confirm", { ids }), g);
	for (let i = 0; i < 3; i++)
		g = act(g, "confirm", { ids: i === 1 ? [0] : [] });
	assert.equal(g.phase, "reveal");
	assert.deepEqual(standings(g.teams).tied, [1]);
	g = act(g, "next");
	assert.equal(g.round, 1);
	assert.equal(g.posts.length, 0);
});
test("Si tothom passa, es pot acabar sense notes ni increments", () => {
	let g = start();
	const initial = g.teams;
	for (let r = 0; r < 2; r++) {
		for (let i = 0; i < 3; i++) g = act(act(g, "begin"), "skip");
		g = act(g, "resolve");
		assert.deepEqual(g.teams, initial);
		g = act(g, "next");
	}
	assert.equal(g.phase, "gala");
	g = act(g, "prizes", { ids: [0, 0, 1] });
	assert.equal(g.teams[0].stats.premis, 2);
	assert.equal(g.history[1].after[0].premis, 0);
});
test("Cada alternativa del catàleg produeix vuit valors finits i cap deute", () => {
	for (const c of cards)
		for (const o of c.vista.opcions) {
			const g = start();
			g.deck[0] = c.id;
			g.teams[0].stats.diners = 0;
			g.posts = g.teams.map(() => ({
				choice: o.id,
				body: "text",
				grades: [1, 10],
				original: [false, false],
			}));
			for (const s of calculate(g).after)
				for (const key of keys)
					assert.ok(Number.isFinite(s[key]) && s[key] >= 0, c.id + key);
		}
});
test("Desempat per màxims únics i votació dels equips aliens", () => {
	let g = start();
	g.teams[0].done = [1];
	g.teams[1].done = [0];
	g.teams[1].stats = { ...g.teams[0].stats };
	g.teams[0].stats.likes++;
	assert.deepEqual(standings(g.teams).tied, [0]);
	g.teams[0].stats.likes--;
	g = act({ ...g, phase: "gala" }, "prizes", { ids: [2, 2, 2] });
	assert.equal(g.phase, "vote");
	assert.equal(act(g, "vote", { value: 2 }), g);
	assert.equal(act(g, "vote", { value: 1 }).phase, "end");
});
