import test from "node:test";
import assert from "node:assert/strict";
import actors from "../content/personatges.json" with { type: "json" };
import publicActors from "../content/personatges-publics.json" with {
	type: "json",
};
import cards from "../content/situacions-globals.json" with { type: "json" };
import catalog from "../content/veus.json" with { type: "json" };
import { cast, profiles, script, relationship } from "../src/game/veus.ts";
import { createGame } from "../src/game/partida.ts";

test("Les 50 entrades són contextuals i el catàleg públic exclou els guions", () => {
	assert.deepEqual(
		publicActors.personatges,
		actors.personatges.map(({ id, perfil }) => ({ id, perfil })),
	);
	assert.deepEqual(
		publicActors.regles.afinitat.canvis,
		actors.regles.afinitat.canvis,
	);
	assert.equal(profiles.length, 28);
	const g = createGame(
		[
			{ name: "Rosa", profile: 0 },
			{ name: "Groc", profile: 1 },
		],
		6,
		() => 0.5,
		true,
	);
	g.posts = g.teams.map(() => ({
		choice: "B",
		grades: [6, 6],
		body: "Text",
		original: [],
	}));
	for (const c of cards.cartes) {
		g.deck[0] = c.id;
		assert.equal(cast(g).length, 8);
		assert.ok(c.personatges.every((id) => cast(g).includes(id)));
		const result = script(g);
		assert.deepEqual(result, script(g));
		assert.ok(c.personatges.includes(result[0].actor));
		assert.ok(
			result.every(
				(n) =>
					n.body &&
					n.body.length <= 180 &&
					profiles.some((x) => x.id === n.actor),
			),
		);
	}
	g.deck[0] = "G14";
	assert.equal(script(g)[1].body, catalog.variants.G14.B);
	g.posts[0].signals = [{ hidden: true }];
	assert.ok(script(g).every((n) => n.target !== 0));
	g.posts[1].signals = [{ hidden: true }];
	assert.deepEqual(script(g), []);
	assert.equal(relationship(10), "Neutral");
	assert.equal(relationship(11), "Bona relació");
});
