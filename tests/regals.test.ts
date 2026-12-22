import { test } from "node:test";
import assert from "node:assert/strict";
import { advance, createGame, type Game } from "../src/game/partida.ts";
import {
	activate,
	answer,
	grant,
	withdraw,
	personal,
	highlights,
	defaults,
	settings,
	weighted,
	catalog,
} from "../src/game/regals.ts";
function game() {
	const g = createGame(
		[0, 1, 2].map((profile) => ({ name: `Equip ${profile}`, profile })),
		6,
		() => 0.5,
		true,
	);
	assert.ok(g.season?.exchange);
	return g;
}
const gift = (code: string, round = 0, to = [0]) => ({
	to,
	code,
	round,
	sender: "Arrels",
	message: "Prova",
	reason: "intern",
});
function posts(g: Game) {
	g.posts = g.teams.map((_x, i) => ({
		choice: "B",
		body: `Peça ${i}`,
		grades: [7, 7],
		original: [],
	}));
}
function cycle(g: Game) {
	posts(g);
	g.phase = "check";
	const wall = advance(g, { type: "resolve" }, g.revision);
	return advance(wall, { type: "next" }, wall.revision);
}
test("Configuració estricta i preferència dels personatges", () => {
	assert.deepEqual(settings(), defaults);
	for (const field of [
		{ minutes: 0 },
		{ difficulty: [] },
		{ limit: -1 },
		{ campaign: 101 },
		{ weights: {} },
		{ bases: {} },
		{ manual: 1 },
	])
		assert.throws(() => settings({ ...defaults, ...field } as typeof defaults));
	assert.equal(
		weighted(defaults, "personatge", catalog, () => 0, ["V04"])?.fitxa,
		"V04",
	);
});
test("Repartiment indivisible, límit, programació i retirada", () => {
	const g = game();
	const b = g.season?.exchange;
	assert.ok(b);
	b.config.limit = 1;
	assert.ok(!grant(g, gift("V01", 0, [1, 0]), "cap", [true]));
	assert.ok(!grant(g, gift("V01", 5), "cap"));
	assert.ok(!grant(g, gift("O07", 0, [0, 0]), "cap"));
	assert.equal(b.entries.length, 0);
	assert.ok(grant(g, gift("O19", 1), "cap"));
	assert.ok(!grant(g, gift("O07", 0, [1, 0]), "cap"));
	assert.equal(personal(g, 0)?.bag.length, 0);
	assert.ok(withdraw(g, 1, "segon"));
	assert.ok(grant(g, gift("O07", 1), "cap"));
	const next = cycle(g);
	assert.deepEqual(
		personal(next, 0)
			?.bag.filter((x) => x.id <= 2)
			.map((x) => x.code),
		["O07"],
	);
	assert.ok(withdraw(next, 2, "segon"));
	assert.ok(!withdraw(next, 2, "segon"));
});
test("Una activació manual per torn i cap retirada després de consumir", () => {
	const g = game();
	g.teams[0].stats.salutMental = 35;
	for (const code of ["O19", "O07"]) assert.ok(grant(g, gift(code), "cap"));
	assert.ok(!activate(g, 1, { id: 1 }));
	assert.ok(activate(g, 0, { id: 1 }));
	assert.equal(g.teams[0].stats.salutMental, 55);
	assert.ok(!activate(g, 0, { id: 2 }));
	assert.ok(!withdraw(g, 1, "cap"));
	assert.ok(activate(cycle(g), 0, { id: 2 }));
});
test("Escut només davant una proposta vàlida", () => {
	const g = game();
	grant(g, gift("V05", 0, [1]), "cap");
	grant(g, gift("V02"), "cap");
	grant(g, gift("V04"), "cap");
	assert.ok(!activate(g, 0, { id: 2, target: 1, source: 0 }));
	assert.ok(!activate(g, 0, { id: 3, target: 0 }));
	assert.equal(personal(g, 1)?.bag.length, 1);
	assert.ok(activate(g, 0, { id: 3, target: 1 }));
	assert.equal(personal(g, 1)?.bag.length, 0);
	assert.equal(personal(g, 0)?.challenges[0].status, "bloquejat");
	assert.ok(!answer(cycle(g), 1, true));
});
for (const code of ["V01", "V02", "V03", "V04"])
	test(`${code} · consentiment, fonts i moderació`, () => {
		const g = cycle(game());
		assert.ok(grant(g, gift(code, 1), "cap"));
		const id = g.season?.exchange?.entries.at(-1)?.id;
		assert.ok(id);
		assert.ok(activate(g, 0, { id, target: 1, source: 0 }));
		assert.ok(!answer(g, 1, true));
		const n = cycle(g);
		posts(n);
		const declined = structuredClone(n);
		assert.ok(answer(declined, 1, false));
		assert.deepEqual(highlights(declined), []);
		assert.ok(!answer(declined, 1, true));
		assert.ok(!answer(n, 2, true));
		assert.ok(answer(n, 1, true));
		const [h] = highlights(n);
		assert.deepEqual(h.people, [0, 1]);
		assert.deepEqual(
			h.refs.map((x) => x.body),
			code === "V03" ? ["Peça 0", "Peça 1"] : code === "V02" ? ["Peça 1"] : [],
		);
		n.posts[1].signals = [{ hidden: true }];
		assert.deepEqual(highlights(n), []);
		n.posts[1].signals = [];
		n.posts[1].choice = "";
		assert.deepEqual(highlights(n), []);
	});
test("Cap peça amagada pot servir de font per a una hemeroteca", () => {
	const g = cycle(game());
	g.history[0].posts[1].signals = [{ hidden: true }];
	assert.ok(grant(g, gift("V02", 1), "cap"));
	const id = g.season?.exchange?.entries.at(-1)?.id;
	assert.ok(id);
	assert.ok(!activate(g, 0, { id, target: 1, source: 0 }));
	assert.equal(personal(g, 0)?.used, false);
});
test("Sorteig múltiple reproduïble amb raresa fixada i sense variants", () => {
	const g = game(),
		copy = structuredClone(g);
	for (const n of [g, copy]) {
		assert.ok(grant(n, gift("èpic", 0, [0, 1, 2]), "cap"));
		for (const i of [0, 1, 2]) {
			const code = personal(n, i)?.bag[0].code;
			assert.ok(code?.startsWith("O"));
			assert.equal(catalog.find((x) => x.fitxa === code)?.raresa, "èpic");
		}
	}
	assert.deepEqual(g.season, copy.season);
});
