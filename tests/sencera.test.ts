import { test } from "node:test";
import assert from "node:assert/strict";
import {
	advance,
	createGame,
	calculate,
	choices,
	option,
	current,
	unlocked,
	perfils,
} from "../src/game/partida.ts";
import {
	buy,
	mailbox,
	crisis,
	prepare,
	validPlan,
	modifiers,
} from "../src/game/sencera.ts";
import { questions } from "../src/game/public.ts";
import globals from "../content/situacions-globals.json" with { type: "json" };
import personals from "../content/situacions-individuals.json" with {
	type: "json",
};
import events from "../content/esdeveniments.json" with { type: "json" };
function game() {
	const g = createGame(
		perfils.map((x, profile) => ({ name: x.id, profile })),
		6,
		() => 0.95,
		true,
	);
	g.posts = g.teams.map(() => ({
		choice: "A",
		body: "Text de prova",
		grades: [8, 8],
		original: [],
	}));
	g.phase = "check";
	if (!g.season) throw Error();
	return { ...g, season: g.season };
}
test("50 globals, 30 individuals i 20 intervals resolubles amb text", () => {
	const g = game();
	for (const x of globals.cartes) {
		g.deck[0] = x.id;
		assert.ok(questions[x.id]);
		for (const p of choices(g, 0)) {
			g.posts[0].choice = p.id;
			assert.ok(
				calculate(g).after.every((s) =>
					Object.values(s).every(Number.isFinite),
				),
			);
		}
	}
	g.deck[0] = "G14";
	g.posts[0].choice = "A";
	for (const x of personals.cartes) {
		const a = g.season.channels[0];
		a.inbox = x.id;
		for (const o of x.vista.opcions) {
			a.plan = { reply: o.id, note: "Resposta" };
			assert.ok(validPlan(g, 0, a.plan, "Text"));
			assert.ok(Object.values(calculate(g).after[0]).every(Number.isFinite));
		}
	}
	for (const e of events.cartes) {
		g.season.event = e.id;
		g.posts[0].eventProof = true;
		assert.ok(Object.values(calculate(g).after[0]).every(Number.isFinite));
	}
});
test("La quarta opció depèn de l’equip i dels antecedents executats", () => {
	const g = game();
	g.deck[0] = "G02";
	g.season.channels[1].seen.push("G01-A");
	assert.equal(choices(g, 0).length, 3);
	assert.equal(choices(g, 1).length, 4);
	assert.throws(() => option(current(g), g.teams[0].stats, "D", g, 0));
	g.posts[1].choice = "D";
	assert.ok(calculate(g).after[1].credibilitat > g.teams[1].stats.credibilitat);
});
test("Botiga privada, límits i radar diferit", () => {
	const g = game();
	g.teams[0].stats.diners = 5000;
	for (const id of ["camera", "llum", "micro", "radar1"])
		assert.ok(buy(g, 0, id));
	assert.ok(!buy(g, 0, "tripode"));
	assert.ok(!buy(g, 0, "radar1"));
	assert.equal(mailbox(g, 0)?.radar, false);
	g.round++;
	assert.equal(mailbox(g, 0)?.radar, true);
	assert.equal(mailbox(g, 1)?.radar, false);
	g.round++;
	assert.equal(mailbox(g, 0)?.radar, false);
	g.teams[0].stats.diners = 400;
	assert.equal(buy(g, 0, "cartell"), false);
});
test("Col·laboracions recíproques, missions, afinitats i regals reproduïbles", () => {
	const g = game();
	g.season.channels[0].plan.partner = 1;
	assert.ok(!calculate(g).earned[0].includes(1));
	g.season.channels[1].plan.partner = 0;
	g.posts[0].body = g.posts[1].body = "Hola";
	assert.ok(!calculate(g).earned[0].includes(1));
	g.posts[0].cooperation = true;
	assert.ok(!calculate(g).earned[1].includes(1));
	const moderated = structuredClone(g);
	moderated.posts[1].signals = [{ hidden: true }];
	assert.ok(!calculate(moderated).earned[0].includes(1));
	const r = calculate(g);
	assert.ok(r.earned[0].includes(1));
	assert.ok(r.earned.every((x) => x.length <= 2));
	assert.deepEqual(calculate(g), r);
	assert.ok(r.outcome?.channels[0].seen.includes("partner1"));
	assert.equal(unlocked(g), 3);
	g.round = 2;
	assert.equal(unlocked(g), 4);
	g.round = 4;
	assert.equal(unlocked(g), 5);
	assert.ok(calculate(g).outcome?.channels[0].gifts);
});
test("Una oferta es manté privada i no es pot cobrar dues vegades", () => {
	const g = game(),
		a = g.season.channels[0];
	a.special = 0;
	prepare(g);
	const offer = a.offers[0];
	assert.ok(offer);
	assert.ok(!JSON.stringify(mailbox(g, 0)).includes("risc"));
	a.plan.offer = offer.id;
	assert.equal(validPlan(g, 1, a.plan, "Inventat"), false);
	g.posts[0].body = offer.marca.empresa;
	assert.equal(
		calculate(g).outcome?.channels[0].offers[0].estat,
		"incomplerta",
	);
	g.posts[0].sponsor = true;
	assert.ok(validPlan(g, 0, a.plan, g.posts[0].body));
	const r = calculate(g);
	assert.equal(r.outcome?.channels[0].offers[0].estat, "complerta");
	g.posts[0].grades = [2, 2];
	assert.equal(
		calculate(g).outcome?.channels[0].offers[0].estat,
		"incomplerta",
	);
});
test("Salut, descans, patrocini i recuperació conjunta en dos torns", () => {
	const g = game(),
		a = g.season.channels[0],
		s = g.teams[0].stats;
	g.posts[0].signals = [{ format: "video" }];
	assert.equal(modifiers(g, 0, 0, 8).cost, 8);
	s.salutMental = 0;
	crisis(s, a, true);
	assert.equal(a.crisis, "doble");
	assert.equal(s.seguidors, 28800);
	g.posts[0].choice = "";
	const wait = advance(g, { type: "resolve" }, 0);
	const next = advance(wait, { type: "next" }, wait.revision);
	assert.equal(next.season?.channels[0].crisis, "retorn");
	next.posts = g.posts;
	assert.equal(calculate(next).outcome?.channels[0].crisis, "retorn");
	next.posts[0].choice = "A";
	const recovered = calculate(next);
	assert.equal(recovered.after[0].seguidors, 30600);
	assert.equal(recovered.after[0].salutMental, 30);
	a.crisis = "confiança";
	const trust = calculate(g).after[0];
	assert.equal(trust.credibilitat, 26);
	assert.equal(trust.diners, 173.2);
	a.crisis = "saldo";
	s.diners = 0;
	assert.ok(calculate(g).after[0].diners >= 1700);
	a.crisis = undefined;
	a.plan.rest = true;
	g.posts[0].choice = "";
	assert.equal(calculate(g).after[0].salutMental, 30);
});
test("Un seguiment entre rondes necessita la prova de l’equip que va fer l’acció", () => {
	const g = game();
	g.deck[0] = "G01";
	g.posts[0].choice = "C";
	assert.ok(!calculate(g).outcome?.channels[0].seen.includes("proof-E01-0"));
	g.posts[0].verified = true;
	const r = calculate(g);
	assert.ok(r.outcome?.channels[0].seen.includes("proof-E01-0"));
	assert.ok(!r.outcome?.channels[1].seen.includes("proof-E01-0"));
});
test("Els objectes de producció, promoció i descans s’apliquen una sola vegada", () => {
	const g = game(),
		a = g.season.channels[0];
	g.posts[0].secondaryGrades = [[8, 8]];
	const old = calculate(g).details?.[0].pieces[0];
	assert.ok(old);
	a.items = ["O20", "O04", "O10"].map((id) => ({ id, start: 0, end: 5 }));
	const r = calculate(g);
	assert.equal(modifiers(g, 0, 1, 8).cost, 0);
	assert.ok((r.details?.[0].pieces[0].likes ?? 0) > old.likes);
	assert.ok(!r.outcome?.channels[0].items.some((x) => x.id === "O20"));
	g.posts[0].choice = "";
	g.teams[0].stats.salutMental = 10;
	a.plan.rest = true;
	assert.equal(calculate(g).after[0].salutMental, 60);
});
test("Les 24 opcions especials s’obren només quan s’acredita el requisit", () => {
	let n = 0;
	for (const c of globals.cartes) {
		const x = c.intern.opcioSecreta;
		if (!x) continue;
		const g = game();
		g.deck[0] = c.id;
		const a = g.season.channels[0];
		const [key, value] = x.condicio.split(":");
		if (x.tipus === "perfil")
			g.teams[0].profile = perfils.findIndex((t) => t.id === key);
		if (x.tipus === "objecte") a.items.push({ id: key, start: 0, end: 2 });
		if (x.tipus === "afinitat") a.affinity[key] = Number(value);
		if (x.tipus === "historial") a.seen.push(`${key}-${value}`);
		assert.equal(choices(g, 0).at(-1)?.id, "D");
		g.posts[0].choice = "D";
		assert.ok(Object.values(calculate(g).after[0]).every(Number.isFinite));
		n++;
	}
	assert.equal(n, 24);
});
test("El pic de polèmica respecta les proteccions abans de restar els deu punts", () => {
	const g = game(),
		t = g.teams[0],
		a = g.season.channels[0];
	g.posts[0].choice = "C";
	t.stats.polemica = 95;
	t.stats.credibilitat = 50;
	assert.equal(calculate(g).outcome?.channels[0].crisis, "polèmica");
	a.items.push({ id: "gabinet", start: 0, end: 1 });
	assert.equal(calculate(g).outcome?.channels[0].crisis, undefined);
	a.items = [];
	t.stats.credibilitat = 90;
	assert.equal(calculate(g).outcome?.channels[0].crisis, undefined);
});
test("Una disculpa retirada no recupera credibilitat ni cobra la donació", () => {
	const g = game();
	g.season.channels[0].crisis = "confiança";
	g.teams[0].stats.credibilitat = 0;
	g.posts[0].signals = [{ hidden: true }];
	const r = calculate(g);
	assert.deepEqual(r.after[0], {
		...g.teams[0].stats,
		diners: 908,
		polemica: 18,
	});
	assert.equal(r.outcome?.channels[0].crisis, "confiança");
});

import {
	delay,
	closeStories,
	updates,
	type Story,
} from "../src/game/seguiments.ts";
test("Seguiments · llindars, dues baules i tancament únic", () => {
	assert.deepEqual([0, 49, 50, 84, 85, 99].map(delay), [1, 1, 2, 2, 3, 3]);
	const g = game();
	const story: Story = {
		root: "prova",
		source: 0,
		team: 0,
		card: "G14",
		actor: "PS07",
		odds: 100,
		roll: 0,
		timeRoll: 49,
		delta: 2,
		depth: 1,
		due: 1,
		body: "El festival publica els vals.",
	};
	g.posts.forEach((p) => {
		p.choice = "";
		p.grades = [];
	});
	g.history.push(calculate(g));
	g.season.stories = [story];
	g.teams[0].stats.popularitat = 99;
	closeStories(g);
	assert.equal(g.teams[0].stats.popularitat, 100);
	assert.equal(story.applied, 1);
	assert.equal(g.season.stories.length, 2);
	const second = g.season.stories[1];
	assert.equal(second.depth, 2);
	assert.equal(second.due, g.round + 1 + delay(second.timeRoll));
	assert.equal(second.root, story.root);
	const frozen = structuredClone(g);
	closeStories(g);
	assert.deepEqual(g, frozen);
	second.roll = 0;
	second.due = 2;
	g.round = 1;
	g.history.push(calculate(g));
	closeStories(g);
	assert.equal(second.resolved, 2);
	assert.equal(g.season.stories.length, 2);
});
test("La gala recupera els venciments futurs abans de votar i conserva la privacitat", () => {
	const g = game();
	g.round = 5;
	g.deck[5] = "G14";
	g.posts.forEach((p) => {
		p.choice = "";
		p.grades = [];
	});
	g.season.stories = [
		{
			root: "origen",
			team: 0,
			source: 4,
			actor: "PS07",
			card: "G14",
			depth: 1,
			odds: 40,
			roll: 1,
			timeRoll: 90,
			due: 7,
			delta: -2,
			body: "La ràdio demana una correcció.",
		},
	];
	g.history[5] = calculate(g);
	g.phase = "reveal";
	const gala = advance(g, { type: "next" }, g.revision);
	assert.equal(gala.phase, "gala");
	assert.equal(
		gala.teams[0].stats.popularitat,
		g.teams[0].stats.popularitat - 2,
	);
	assert.equal(updates(gala).length, 1);
	assert.doesNotMatch(
		JSON.stringify(updates(gala)),
		/roll|odds|due|depth|seed/,
	);
	assert.equal(advance(gala, { type: "next" }, gala.revision), gala);
});
test("Un pressupost alternatiu o una peça retirada no generen el seguiment de la compra", () => {
	const g = game();
	g.teams[0].stats.diners = 150;
	g.posts[1].signals = [{ hidden: true }];
	for (const p of g.posts) p.signals ??= [{ forced: 0 }];
	const wall = advance(g, { type: "resolve" }, g.revision);
	const next = advance(wall, { type: "next" }, wall.revision);
	const stories = next.season?.stories ?? [];
	assert.ok(stories.length);
	assert.ok(stories.every((x) => x.team > 1));
	assert.deepEqual(
		next,
		advance(structuredClone(wall), { type: "next" }, wall.revision),
	);
});

test("Una adaptació escrita rep el mateix bonus de carta que el format destacat", () => {
	const g = game();
	g.deck[0] = "G05";
	const plain = calculate(g).details?.[0].pieces[0].likes ?? 0;
	const submitted = advance(
		{
			...g,
			phase: "write",
			index: 0,
			choice: "A",
			draft: "Text ".repeat(80),
			writtenBonus: true,
			posts: [],
		},
		{ type: "submit" },
		g.revision,
	);
	assert.equal(submitted.posts[0].body.length, 399);
	assert.equal(submitted.posts[0].writtenBonus, true);
	assert.equal(submitted.writtenBonus, undefined);
	g.posts[0].writtenBonus = true;
	const adapted = calculate(g).details?.[0].pieces[0].likes ?? 0;
	assert.ok(plain > 0);
	assert.ok(Math.abs(adapted - 1.05 * plain) <= 1);
});
test("La polèmica decau en descans i la del rival desplaça l’atenció", () => {
	const g = game();
	g.posts.forEach((post, i) => {
		post.choice = i === 1 ? "C" : i === 0 ? "" : "B";
	});
	g.season.channels[0].plan.rest = true;
	g.teams[0].stats.polemica = 40;
	g.teams[0].stats.salutMental = 0;
	const rest = calculate(g);
	assert.equal(rest.after[0].polemica, 10);
	assert.equal(rest.after[0].diners, 908);
	g.season.channels[0].crisis = "salut";
	const enforced = calculate(g);
	assert.equal(enforced.after[0].diners, rest.after[0].diners);
	assert.equal(enforced.after[0].polemica, rest.after[0].polemica);
});
test("El balanç de campanya separa el cobrament, la nota mínima i els motius", () => {
	const g = game(),
		a = g.season.channels[0];
	a.special = 0;
	prepare(g);
	const offer = a.offers[0];
	a.plan.offer = offer.id;
	const post = g.posts[0];
	post.body = offer.marca.empresa;
	post.sponsor = true;
	post.grades = [4, 6];
	const read = () => calculate(g).outcome?.channels[0].campaignResult;
	const pass = read();
	assert.ok(pass && pass.amount > 0);
	assert.equal(pass.average, 5);
	assert.deepEqual(pass.reasons, []);
	post.grades = [4, 5];
	const fail = read();
	assert.ok(fail && fail.amount < 0);
	assert.equal(fail.average, 4.5);
	assert.equal(fail.reasons.length, 1);
	assert.match(fail.reasons[0], /mitjana/);
	post.sponsor = false;
	assert.equal(read()?.reasons.length, 2);
	post.grades = [7, 8];
	assert.match(read()?.reasons[0] ?? "", /confirmat/);
	post.signals = [{ hidden: true }];
	post.grades = [];
	assert.equal(read()?.average, null);
	assert.deepEqual(read()?.reasons, ["La publicació no era visible al mur."]);
	a.plan.offer = undefined;
	assert.equal(read(), undefined);
});
