import shop from "../../content/botiga.json" with { type: "json" };
import brands from "../../content/campanyes.json" with { type: "json" };
import events from "../../content/esdeveniments.json" with { type: "json" };
import profiles from "../../content/perfils.json" with { type: "json" };
import actors from "../../content/personatges-publics.json" with {
	type: "json",
};
import prizes from "../../content/premis.json" with { type: "json" };
import rewards from "../../content/recompenses.json" with { type: "json" };
import globals from "../../content/situacions-globals.json" with {
	type: "json",
};
import personals from "../../content/situacions-individuals.json" with {
	type: "json",
};
import { decideix, genera, imprevist, resol, vistaEquip } from "./campanyes.ts";
import { compra, liquida } from "./economia.ts";
import type { Game, Round, Team } from "./partida.ts";
import { baseRegal, probabilitatObjecte } from "./recompenses.ts";
import {
	catalog,
	defaults,
	dispatch,
	type Exchange,
	earned,
	exchange,
	type Settings,
	useful,
	weighted,
} from "./regals.ts";
import type { Story } from "./seguiments.ts";
import { relationship } from "./veus.ts";

type Stats = Team["stats"];
type Offer = NonNullable<ReturnType<typeof genera>>;
export type Plan = {
	partner?: number;
	offer?: string;
	reply?: string;
	note?: string;
	rest?: boolean;
};
type Crisis = "doble" | "retorn" | "salut" | "saldo" | "confiança" | "polèmica";
const tasks = {
	doble: "Pausa obligatòria. La ronda següent prepareu una disculpa.",
	retorn: "Escriviu una disculpa per tornar al joc.",
	salut: "Descans obligatori. Recuperareu 30 de salut mental.",
	saldo:
		"Escriviu un anunci de rescat per a Aigua Arrels. Expliqueu quan ompliríeu la cantimplora.",
	confiança: "Escriviu una disculpa i doneu el 50% del saldo en enviar-la.",
	polèmica: "Publiqueu una disculpa explicant com reparareu el dany.",
};
export type CampaignResult = {
	brand: string;
	amount: number;
	average: number | null;
	reasons: string[];
};
type Channel = {
	campaignResult?: CampaignResult;
	offers: Offer[];
	inbox?: string;
	seen: string[];
	items: { grant?: number; id: string; start: number; end: number }[];
	affinity: Record<string, number>;
	log: string[];
	crisis?: Crisis;
	lost: number;
	gifts: number;
	misses: number;
	special: number;
	plan: Plan;
	spent: number;
};
export type Season = {
	stories?: Story[];
	closedStoryRound?: number;
	exchange?: Exchange;
	seed: number;
	channels: Channel[];
	event?: string;
	seen: string[];
};
function rng(seed: number) {
	let n = seed;
	return () => {
		n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
		return n / 4294967296;
	};
}
const pick = <T>(a: T[], r: () => number) => a[Math.floor(r() * a.length)];
export function startSeason(g: Game, random: () => number, config?: Settings) {
	g.season = {
		exchange: exchange(config),
		seed: Math.floor(random() * 4294967296),
		seen: [],
		channels: g.teams.map(() => ({
			offers: [],
			seen: [],
			items: [],
			affinity: {},
			log: [],
			lost: 0,
			gifts: 0,
			misses: 0,
			special: Math.floor(random() * 4),
			plan: {},
			spent: 0,
		})),
	};
	prepare(g);
}
const article = (id: string) => shop.articles.find((x) => x.id === id);
const active = (a: Channel, r: number, id: string) =>
	a.items.some((x) => x.id === id && x.start <= r && x.end >= r);
export const interval = (g: Game) =>
	events.cartes.find((x) => x.id === g.season?.event);
const letter = (a: Channel) => personals.cartes.find((x) => x.id === a.inbox);
export function prepare(g: Game) {
	const s = g.season;
	if (!s) return;
	const config = s.exchange?.config ?? defaults;
	const r = g.round,
		random = rng(s.seed + 7919 * r);
	if (r) {
		const played = g.history.map((h) => h.id);
		const pool = globals.cartes.filter(
			(x) =>
				!played.includes(x.id) &&
				(!x.intern.antecedent || played.includes(x.intern.antecedent)),
		);
		const auto = pick(pool, random);
		g.deck[r] = pool.find((x) => x.id === g.nextNews)?.id ?? auto.id;
		const ev = events.cartes.filter(
			(x) =>
				!s.seen.includes(x.id) &&
				(!x.intern.requisit ||
					s.channels.some((a) => a.seen.includes(`proof-${x.id}-${r - 1}`))),
		);
		s.event = random() < config.event / 100 ? pick(ev, random)?.id : undefined;
		if (s.event) s.seen.push(s.event);
	}
	s.channels.forEach((a, i) => {
		const t = g.teams[i],
			p = profiles.perfils[t.profile];
		a.plan = {};
		a.spent = 0;
		a.inbox = undefined;
		a.items = a.items.filter((x) => x.end >= r);
		if (a.crisis)
			for (const item of a.items) {
				if (item.start >= r) item.start++;
				item.end++;
			}

		if (a.crisis) {
			if (a.special === r) a.special++;
			return;
		}
		const viral =
			g.history[r - 1]?.details?.[i]?.pieces.filter((p) => !p.hidden) ?? [];
		const impact = (sign: number) =>
			Math.max(
				0,
				...viral.filter((x) => x.sign === sign).map((x) => x.multiplier),
			);
		const boost = impact(1),
			risk = impact(-1);
		const withdrawn =
			r !== a.special && rng(s.seed + 313 * r + 123 * i)() < risk * 0.05;
		const offer = genera(
			{
				...brands,
				probabilitatExtra: Math.min(
					1,
					config.campaign / 100 + (boost === 2 ? 0.05 : boost * 0.02),
				),
			},
			{
				equip: String(i),
				perfil: p.id,
				seguidors: t.stats.seguidors,
				credibilitat: t.stats.credibilitat,
				coeficientPatrocini: p.coeficientPatrocini,
			},
			r + 1,
			a.special + 1,
			random(),
			random(),
		);
		if (active(a, r, "O02"))
			a.offers.push({
				id: `${i}-vip-${r}`,
				equip: String(i),
				marca: brands.empreses[0],
				rebuda: r + 1,
				importCentims: 80000,
				estat: "pendent",
			});
		if (offer && !withdrawn) {
			if (s.event === "E05") offer.importCentims += 20000;
			a.offers.push(offer);
		}
		const options = personals.cartes.filter((x) => {
			const req = x.intern.requisit;
			return (
				!a.seen.includes(x.id) &&
				(!req ||
					(a.seen.includes(`${req.carta}-${req.opcio}`) &&
						!req.excloureSiJugades.some((k) =>
							g.deck.slice(0, r + 1).includes(k),
						)))
			);
		});
		if (random() < config.individual / 100) {
			const x = pick(options, random);
			if (x) {
				a.inbox = x.id;
				a.seen.push(x.id);
			}
		}
	});
	dispatch(s, r);
}
export function decline(g: Game, i: number, id: string) {
	const a = g.season?.channels[i];
	if (!a || a.crisis) return false;
	const o = a.offers.find((x) => x.id === id && x.estat === "pendent");
	if (!o) return false;
	Object.assign(
		o,
		decideix(o, String(i), g.round + 1, false, g.teams[i].stats.credibilitat),
	);
	return true;
}
export function buy(g: Game, i: number, id: string) {
	const a = g.season?.channels[i],
		x = article(id),
		t = g.teams[i];
	if (
		!a ||
		!x ||
		a.crisis ||
		g.round + 1 >= g.deck.length ||
		a.items.some((v) => v.id === id && v.end > g.round)
	)
		return false;
	try {
		const b = compra(
			shop.articles,
			id,
			Math.round(t.stats.diners * 100),
			g.round,
			a.items.filter((v) => article(v.id)?.durada === "permanent").length,
		);
		t.stats.diners = b.saldo / 100;
		a.spent += x.preuEUR;
		a.items.push({
			id,
			start: b.activacio,
			end: g.round + (x.rondes ?? (x.durada === "permanent" ? 99 : 1)),
		});
		return true;
	} catch {
		return false;
	}
}
export function mailbox(g: Game, i: number) {
	const a = g.season?.channels[i];
	if (!a) return;
	const p = profiles.perfils[g.teams[i].profile],
		x = letter(a);
	return {
		balance: g.teams[i].stats.diners,
		contacts: Object.entries(a.affinity).map(([id, score]) => ({
			name: actors.personatges.find((x) => x.id === id)?.perfil.usuari ?? id,
			value: ["radar1", "radar2"].some((id) => active(a, g.round, id))
				? score
				: relationship(score),
		})),
		profile: p.passiva,
		weakness: p.debilitat,
		log: a.log,
		task: a.crisis && tasks[a.crisis],
		pause: ["salut", "doble"].includes(a.crisis ?? ""),
		offers: a.offers
			.filter((o) => o.estat === "pendent")
			.map((o) => vistaEquip(o, String(i))),
		letter: x?.vista,
		items: a.items.map((v) => ({
			name: article(v.id)?.nom ?? gifts.find((x) => x[0] === v.id)?.[1] ?? v.id,
			start: v.start + 1,
			end: Math.min(g.deck.length, v.end + 1),
		})),
		shop:
			g.round + 1 < g.deck.length && !a.crisis
				? shop.articles.map(({ id, nom, efecte, preuEUR, raresa }) => ({
						id,
						nom,
						efecte,
						preuEUR,
						raresa,
						disabled:
							preuEUR >= g.teams[i].stats.diners ||
							a.items.some((v) => v.id === id && v.end > g.round),
					}))
				: [],
		radar: ["radar1", "radar2"].some((id) => active(a, g.round, id)),
		spent: a.spent,
	};
}
export function validPlan(g: Game, i: number, p: Plan, body: string) {
	const a = g.season?.channels[i];
	if (
		!a ||
		!p ||
		typeof p !== "object" ||
		Array.isArray(p) ||
		Object.keys(p).some(
			(k) => !["reply", "offer", "partner", "note"].includes(k),
		)
	)
		return false;
	if (a.crisis)
		return !["salut", "doble"].includes(a.crisis) && !Object.keys(p).length;
	if (
		p.partner !== undefined &&
		(!Number.isInteger(p.partner) || !g.teams[p.partner] || i === p.partner)
	)
		return false;
	if (
		p.note !== undefined &&
		(typeof p.note !== "string" || p.note.length > 280)
	)
		return false;
	if (p.offer !== undefined) {
		const o = a.offers.find((x) => x.id === p.offer && x.estat === "pendent");
		if (!o || !body.toLowerCase().includes(o.marca.empresa.toLowerCase()))
			return false;
	}
	if (p.reply !== undefined) {
		const o = letter(a)?.vista.opcions.find((x) => x.id === p.reply);
		if (!o || (o.via !== "ignorar" && !p.note?.trim())) return false;
	}
	return true;
}
export function requirement(
	g: Game,
	i: number,
	key: string,
	id: string | number,
) {
	const a = g.season?.channels[i];
	if (!a) return false;
	if (key === "objecte") return active(a, g.round, String(id));
	if (key === "collaboradors")
		return (
			new Set(a.seen.filter((v) => v.startsWith("partner"))).size >= Number(id)
		);
	return (a.affinity[key.replace("afinitat_", "")] ?? 0) >= Number(id);
}
export function pair(g: Game, i: number) {
	const j = g.season?.channels[i].plan.partner;
	return (
		j !== undefined &&
		g.season?.channels[j]?.plan.partner === i &&
		!!g.posts[j]?.choice &&
		!g.posts[j].signals?.[0]?.hidden &&
		!g.posts[i].signals?.[0]?.hidden
	);
}
export function modifiers(g: Game, i: number, j: number, q: number) {
	const a = g.season?.channels[i],
		p = g.teams[i].profile,
		fmt = g.posts[i].signals?.[j]?.format ?? "text";
	let likes = 1,
		positive = 0,
		double = false,
		reroll: undefined | { sign: number; size: number; ads: number };
	let factor = 1,
		quality = q,
		cost = fmt === "video" ? 6 : fmt === "foto" ? 4 : 2;
	if (a && !a.crisis) {
		const has = (id: string) => active(a, g.round, id);
		if (has("O16")) factor *= 1.25;
		if (!j && has("O20")) likes *= 1.5;
		if (has("O03")) positive += 5;
		if (!j && has("O13")) double = true;
		if (!j && has("O17")) {
			const seed = rng((g.season?.seed ?? 0) + g.round * 97 + i * 123);
			reroll = { sign: seed() * 100, size: seed() * 100, ads: seed() * 100 };
		}
		if (j === 1 && has("O04")) cost = 0;
		if (!j && has("O18") && pair(g, i)) likes *= 1.2;
		if (
			(fmt === "video" &&
				(has("camera") || has("tripode") || (has("micro") && pair(g, i)))) ||
			(fmt === "foto" && has("llum"))
		)
			positive += 2;
		if (
			!j &&
			a.offers
				.find((x) => x.id === a.plan.offer)
				?.marca.preferits.includes(profiles.perfils[p].id)
		)
			positive += 3;
		if (has("cartell")) factor *= 1.25;
		if (fmt === "video") {
			if (has("camera")) quality = Math.min(10, q + 1);
			if (has("tripode")) cost -= 2;
			if (p === 3) cost -= 2;
			if (p === 0) cost += 2;
			if (
				p === 6 &&
				g.history[g.round - 1]?.posts[i].signals?.some(
					(x) => x.format === "video",
				)
			)
				cost += 3;
			if (has("micro") && pair(g, i)) factor *= 1.2;
		}
		if (fmt === "foto") {
			if (has("llum")) factor *= 1.12;
			if (p === 4) {
				factor *= 1.15;
				cost += 2;
			}
		}
		if (p === 1 && q >= 7) factor *= 1.15;
		if (
			p === 3 &&
			g.round >= 2 &&
			g.history.slice(g.round - 2, g.round).every((h) => h.posts[i].choice)
		)
			cost += 3;
		const last = g.history[g.round - 1]?.posts[i];
		if (p === 8 && last?.choice)
			factor *= (last.signals?.[0]?.format ?? "text") === fmt ? 0.92 : 1.12;
		if (
			g.season?.event === "E13" &&
			!j &&
			g.teams[i].stats.seguidors <=
				[...g.teams].map((t) => t.stats.seguidors).sort((a, b) => a - b)[
					Math.floor((g.teams.length - 1) / 2)
				]
		)
			factor *= 1.2;
		if (g.posts[i].eventProof) {
			if (g.season?.event === "E07" && !j) factor *= 1.2;
			if (g.season?.event === "E15") factor *= 0.9;
			if (g.season?.event === "E17") factor *= 0.8;
		}
		if (g.season?.event === "E11" && pair(g, i) && !j) factor *= 1.2;
	}
	return {
		factor,
		quality,
		cost: j === 1 && a && active(a, g.round, "O04") ? 0 : cost,
		likes,
		positive,
		double,
		reroll,
	};
}
export function crisis(s: Stats, a: Channel, peak: boolean) {
	a.lost = 0;
	if (peak) {
		a.lost = Math.round(0.2 * s.seguidors);
		s.seguidors -= a.lost;
		s.diners = Math.round(s.diners * 70) / 100;
		s.credibilitat = Math.max(0, s.credibilitat - 10);
		s.salutMental = Math.max(0, s.salutMental - 10);
	}
	const issues: Crisis[] = [];
	if (peak) issues.push("polèmica");
	if (!s.credibilitat) issues.push("confiança");
	if (!s.salutMental) issues.push("salut");
	if (!s.diners) issues.push("saldo");
	a.crisis = issues.length > 1 ? "doble" : issues[0];
	if (a.crisis) a.log.push(tasks[a.crisis]);
}
const bar = (n: number) => Math.min(100, Math.max(0, Math.round(n)));
function mission(t: Team, s: Stats, likes: number) {
	const d = profiles.perfils[t.profile].inicials;
	return [
		[s.seguidors - d.seguidors >= 800, likes >= 1500],
		[likes >= 1500, s.popularitat - t.stats.popularitat >= 3],
		[
			s.credibilitat >= 75 && s.polemica <= 15,
			s.seguidors - t.stats.seguidors >= 400,
		],
		[s.seguidors - d.seguidors >= 600, likes >= 1100],
		[s.diners - d.diners >= 300, likes >= 1200],
		[s.diners - d.diners >= 350, s.seguidors - t.stats.seguidors >= 500],
		[likes >= 1600, s.seguidors - t.stats.seguidors >= 700],
		[s.credibilitat >= 75, s.seguidors - t.stats.seguidors >= 500],
		[likes >= 1200, s.popularitat - t.stats.popularitat >= 3],
	][t.profile];
}
const gifts = prizes.premis.map((x) => [x.fitxa, x.nom, x.efecte, x.raresa]);
export function finish(g: Game, h: Round, limit: number, alt: boolean[]) {
	const s = structuredClone(g.season);
	if (!s) return h;
	h.outcome = s;
	const config = s.exchange?.config ?? defaults;
	const newControversy = g.teams.map((team, i) =>
		Math.max(0, (h.rawPol?.[i] ?? team.stats.polemica) - team.stats.polemica),
	);
	const highestControversy = Math.max(...newControversy);
	const r = g.round,
		ev = s.event,
		comments = g.posts.map((p) => new Set(p.signals?.[0]?.comments).size);
	s.channels.forEach((a, i) => {
		const random = rng(s.seed + 12347 * r + 101 * i),
			t = g.teams[i],
			old = t.stats,
			p = g.posts[i],
			q = (p.grades[0] + p.grades[1]) / 2 || 0,
			b = h.details?.[i],
			plan = a.plan;
		const has = (id: string) => active(a, r, id),
			logs: string[] = [];
		a.log = logs;
		delete a.campaignResult;
		const consume = (id: string) => {
			if (!has(id)) return false;
			a.items = a.items.filter((x) => x.id !== id || x.start > r);
			return true;
		};
		let v = h.after[i];
		const baseStats = { ...v };
		const reset = () => {
			v = h.after[i] = { ...old };
			if (b) {
				b.pieces = [];
				for (const k of Object.keys(b.lines) as (keyof Stats)[])
					b.lines[k] = "Pausa del canal.";
			}
		};
		const cash = (amount: number) => {
			v.diners = Math.max(0, Math.round((v.diners + amount) * 100) / 100);
		};
		if (a.crisis) {
			const kind = a.crisis;
			const delivered = !!p.choice && !p.signals?.[0]?.hidden;
			if (kind !== "saldo" || !delivered) {
				reset();
				const m = liquida({
					saldo: Math.round(old.diners * 100),
					seguidors: old.seguidors,
					likesNous: 0,
				});
				v.diners = m.saldoFinal / 100;
				if (b) b.lines.diners = "Ingressos de la comunitat i cost de vida.";
			}
			v.polemica = bar(
				(kind === "saldo" && delivered
					? (h.rawPol?.[i] ?? old.polemica)
					: old.polemica) -
					10 -
					(highestControversy > newControversy[i] ? 20 : 0),
			);
			if (kind === "doble") a.crisis = "retorn";
			else if (kind === "salut") {
				v.salutMental = 30;
				a.crisis = undefined;
			} else if (delivered) {
				if (kind === "retorn") {
					v.diners = Math.max(500, v.diners);
					v.credibilitat = Math.max(20, v.credibilitat);
					v.salutMental = Math.max(30, v.salutMental);
					v.popularitat = Math.max(20, v.popularitat);
					v.polemica = Math.min(30, v.polemica);
					v.seguidors += Math.round(a.lost / 4);
				}
				if (kind === "saldo") cash(500 + 150 * q);
				if (kind === "polèmica") v.polemica = 30;
				if (kind === "confiança") {
					cash(-v.diners / 2);
					v.credibilitat = 10 + 2 * q;
				}
				a.crisis = undefined;
			}
			logs.push(a.crisis ? tasks[a.crisis] : "Recuperació completada.");
			h.impact[i] = "Torn tancat";
		} else {
			const joined = pair(g, i),
				pId = t.profile,
				visible = p.choice && !p.signals?.[0]?.hidden;
			const actorIds =
				globals.cartes.find((x) => x.id === h.id)?.personatges ?? [];
			const chances: [number, string, (string | string[])?, boolean?][] = [];
			if (!p.choice) {
				const m = liquida({
					saldo: Math.round(old.diners * 100),
					seguidors: old.seguidors,
					likesNous: 0,
				});
				v.diners = m.saldoFinal / 100;
				if (plan.rest) {
					const rest = consume("O10") ? 50 : 30;
					v.salutMental = bar(v.salutMental + rest + (ev === "E18" ? 5 : 0));
					logs.push(`Descans voluntari · +${rest} de salut`);
				}
				if (b) {
					b.lines.diners = "Ingressos de la comunitat i cost de vida.";
					b.lines.salutMental = plan.rest
						? "Descans voluntari."
						: "Sense publicació.";
				}
			} else {
				v.polemica = (h.rawPol?.[i] ?? v.polemica + 10) - 10;
				if (visible && !alt[i]) a.seen.push(`${h.id}-${p.choice}`);
				const source = globals.cartes.find((x) => x.id === h.id);
				if (!source) throw Error("Carta desconeguda");
				const effect = (
					p.choice === "D"
						? source.intern.opcioSecreta?.efectes
						: (
								source.intern.efectes as unknown as Record<
									string,
									Record<string, number>
								>
							)[p.choice]
				) as Record<string, number>;
				const pol = alt[i] ? 0 : (effect.polèmica ?? 0);
				if (pol > 0)
					v.polemica +=
						Math.round(
							pol *
								((has("gabinet") ? 0.7 : 1) *
									(old.credibilitat > 80
										? 0.7
										: old.credibilitat > 60
											? 0.85
											: old.credibilitat > 40
												? 1
												: old.credibilitat > 20
													? 1.25
													: 1.5) -
									1),
						) + (pId === 1 ? 4 : 0);
				if (pId === 2 && !alt[i] && effect.credibilitat)
					v.credibilitat += effect.credibilitat > 0 ? 3 : -2;
				if (pId === 6 && b?.pieces.some((x) => x.interactions))
					v.popularitat += 3;
				if (pId === 7 && g.posts.filter((x) => x.choice).length > 1) {
					if (g.posts.some((x, k) => k !== i && x.choice === p.choice))
						v.credibilitat += 3;
					else v.popularitat -= 3;
				}
				if (joined) {
					a.seen.push(`partner${plan.partner}`);
					v.popularitat += has("motxilla") ? 7 : 3;
					if (
						has("O18") ||
						active(g.season?.channels[plan.partner as number] ?? a, r, "O18")
					)
						v.popularitat += 3;
					logs.push(
						`Col·laboració amb ${g.teams[plan.partner as number].name}`,
					);
				} else if (plan.partner !== undefined)
					logs.push("No s’ha confirmat la col·laboració.");
				for (const actor of actorIds) {
					const delta = joined ? 15 : q >= 7 ? 5 : q < 4 ? -2 : 1;
					a.affinity[actor] = Math.min(
						100,
						Math.max(-100, (a.affinity[actor] ?? 0) + delta),
					);
				}
				const o = a.offers.find((x) => x.id === plan.offer);
				if (o) {
					const reasons: string[] = [];
					if (!visible) reasons.push("La publicació no era visible al mur.");
					if (!p.body.toLowerCase().includes(o.marca.empresa.toLowerCase()))
						reasons.push("Falta el nom de la marca al text o al peu.");
					if (visible && q < 5)
						reasons.push(
							"La mitjana dels dos caps no arriba al mínim de 5 sobre 10.",
						);
					if (visible && p.sponsor !== true)
						reasons.push(
							"Cap dels dos caps ha confirmat que la peça compleixi l’encàrrec i respongui al dilema.",
						);
					const ok = reasons.length === 0;
					const result = resol(
						decideix(o, String(i), r + 1, true, old.credibilitat),
						r + 1,
						ok,
					);
					Object.assign(o, result.oferta);
					const amount =
						Math.round(
							result.campanyes *
								(ok ? (b?.pieces[0]?.sponsor ?? 1) : 1) *
								(has("agenda") ? 1.2 : 1) *
								(ok && consume("O09") ? 2 : 1) +
								result.altres * (!ok && consume("O06") ? 0.5 : 1),
						) / 100;
					const beforeCampaign = v.diners;
					cash(amount);
					a.campaignResult = {
						brand: o.marca.empresa,
						amount: Math.round((v.diners - beforeCampaign) * 100) / 100,
						average: p.grades.length === 2 ? q : null,
						reasons,
					};
					v.polemica +=
						result.polemica +
						(ok && pId === 5 ? 5 : 0) +
						(ev === "E04" && !/publicitat|#publi/i.test(p.body) ? 10 : 0);
					v.credibilitat += result.credibilitat;
				}
				const x = letter(a);
				if (x && plan.reply) {
					const req = x.intern.requisitsOpcio.B;
					const id =
						plan.reply === "B" && req && old.diners < req.saldoMinim
							? req.alternativa
							: plan.reply;
					const e = (
						x.intern.efectes as unknown as Record<
							string,
							Record<string, number | string>
						>
					)[id];
					a.seen.push(`${x.id}-${id}`);
					const award = rewards.situacions.find(
						(k) => k.carta === x.id && k.opcio === id,
					);
					if (award && plan.note && visible)
						chances.push([
							config.bases[x.id] ?? award.base,
							x.id,
							award.preferencia,
							award.minimEpic,
						]);
					logs.push(
						`${x.id} · ${x.vista.opcions.find((y) => y.id === id)?.text}`,
					);
					cash(Number(e.diners ?? 0));
					v.seguidors += Math.round(
						(old.seguidors * Number(e.seguidors ?? 0)) / 100,
					);
					v.salutMental += Number(e["salut mental"] ?? 0);
					v.credibilitat += Number(e.credibilitat ?? 0);
					v.polemica += Number(e.polèmica ?? 0);
					v.popularitat += Number(e.popularitat ?? 0);
					v.likes += Math.round(
						((v.likes - old.likes) * Number(e["likes nous"] ?? 0)) / 100,
					);
					const actor = x.personatges[0] ?? x.compteCau;
					if (
						actor &&
						plan.note &&
						x.vista.opcions.find((y) => y.id === id)?.via !== "ignorar"
					) {
						const changes: Record<string, number> =
							actors.regles.afinitat.canvis;
						a.affinity[actor] = Math.max(
							-100,
							Math.min(
								100,
								(a.affinity[actor] ?? 0) +
									(changes[String(e.accioAfinitat)] ?? 5),
							),
						);
						actorIds.includes(actor) ||
							logs.push(`${actor} · ${relationship(a.affinity[actor])}`);
						const friend = [...rewards.personatges, ...rewards.caus].find(
							(f) => f.id === actor,
						);
						if (friend)
							chances.push([
								baseRegal(a.affinity[actor], friend.generositat),
								x.vista.emissor,
								friend.preferits,
							]);
					}
				}
				const extra = imprevist(
					{ ...brands, probabilitatDespesa: config.expense / 100 },
					random(),
					random(),
				);
				if (extra) {
					cash(-extra.euros);
					logs.push(`${extra.motiu} · −${extra.euros} €`);
				}
				const match = rewards.situacions.find(
					(x) => x.carta === h.id && x.opcio === p.choice,
				);
				if (match && !alt[i] && visible)
					chances.push([
						config.bases[h.id] ?? match.base,
						h.id,
						match.preferencia,
						match.minimEpic,
					]);
				if (joined && visible)
					for (const id of actorIds) {
						const f = rewards.personatges.find((x) => x.id === id);
						if (f)
							chances.push([
								baseRegal(a.affinity[id], f.generositat),
								actors.personatges.find((x) => x.id === id)?.perfil.nom ?? id,
								f.preferits,
							]);
					}
			}
			if (has("cotxe")) {
				v.seguidors += 2000;
				v.polemica += 15;
			}
			if (has("auriculars")) v.salutMental += 12;
			if (p.verified && p.choice && !p.signals?.[0]?.hidden)
				for (const e of events.cartes) {
					const req = e.intern.requisit;
					if (
						req &&
						(req.carta === h.id || req.carta === a.inbox) &&
						a.seen.includes(`${req.carta}-${req.opcio}`)
					)
						a.seen.push(`proof-${e.id}-${r}`);
				}
			const event = interval(g),
				req = event?.intern.requisit;
			const triggered =
				ev &&
				((req && a.seen.includes(`proof-${ev}-${r - 1}`)) ||
					(ev === "E16" && ["camera", "micro", "tripode"].some(has)) ||
					(visible &&
						((ev === "E06" &&
							p.secondaryGrades?.filter((_, j) => !p.signals?.[j + 1]?.hidden)
								.length === 2) ||
							(ev === "E12" && joined) ||
							(ev === "E20" &&
								comments[i] > 0 &&
								comments[i] === Math.max(...comments)) ||
							([
								"E07",
								"E08",
								"E09",
								"E10",
								"E14",
								"E15",
								"E17",
								"E19",
							].includes(ev) &&
								p.eventProof))));
			if (event && triggered) {
				const e = event.intern.efectesAutomatics;
				v.credibilitat += e.credibilitat ?? 0;
				v.popularitat += e.popularitat ?? 0;
				cash((e.diners ?? 0) + (e.estalviVidaEUR ?? 0));
				logs.push(event.vista.titol);
				const prize = rewards.esdeveniments.find((x) => x.carta === ev);
				if (prize)
					chances.push([
						config.bases[event.id] ?? prize.base,
						event.id,
						prize.preferencia ?? undefined,
					]);
			}
			if (p.choice) {
				consume("O13");
				consume("O17");
				consume("O20");
			}
			const decay = 10;
			if (!p.choice) v.polemica -= decay;
			if (v.polemica + decay > old.polemica && consume("O14"))
				v.polemica =
					old.polemica + (v.polemica + decay - old.polemica) / 2 - decay;
			const peak = Math.round(v.polemica + decay) >= 100;
			if (highestControversy > newControversy[i]) v.polemica -= 20;
			v.credibilitat = bar(v.credibilitat);
			v.salutMental = bar(v.salutMental);
			v.popularitat = bar(v.popularitat);
			v.polemica = bar(v.polemica);
			const loss = v.diners;
			crisis(v, a, peak);
			if (loss > v.diners && consume("O06")) cash((loss - v.diners) / 2);
			if (b?.pieces.some((x) => x.blocked)) {
				const pending = a.offers.find((x) => x.estat === "pendent");
				if (pending) {
					if (consume("O15"))
						logs.push("El contracte blindat conserva l’oferta.");
					else {
						pending.estat = "rebutjada";
						logs.push(`${pending.marca.empresa} ha retirat l’oferta.`);
					}
				}
			}
			if (p.choice && q >= 5 && !p.signals?.[0]?.hidden) {
				const stats = mission(
					t,
					v,
					Math.max(
						0,
						...(b?.pieces ?? []).filter((x) => !x.hidden).map((x) => x.likes),
					),
				);
				const proof = [
					stats[0],
					joined && p.cooperation,
					p.creative,
					stats[1],
					joined && p.cooperation && t.done.includes(1),
				];
				h.earned[i] = proof
					.flatMap((ok, k) =>
						ok && k < limit && !t.done.includes(k) ? [k] : [],
					)
					.slice(0, 2);
				for (const k of h.earned[i]) {
					logs.push(`Missió ${k + 1} completada`);
					chances.unshift([
						k >= 3
							? config.surprise
							: config.difficulty[k] === "facil"
								? config.easy
								: config.difficulty[k] === "dificil"
									? config.hard
									: config.mission,
						`Missió ${k + 1}`,
					]);
				}
			}
			let received = 0;
			for (const [base, who, preferred, epic] of chances) {
				if (r + 1 === g.deck.length || received >= 2) break;
				const chance = probabilitatObjecte(base, {
					rondes: g.deck.length,
					ronda: r + 1,
					rebuts: a.gifts,
					automaticsRonda: received,
					fallades: a.misses,
					mode: config.mode,
				});
				if (random() * 100 >= chance) {
					if (chance) a.misses++;
					continue;
				}
				const origin = Array.isArray(preferred)
					? "personatge"
					: who.startsWith("Missió")
						? Number(who.at(-1)) >= 4
							? "sorpresa"
							: config.difficulty[Number(who.at(-1)) - 1]
						: who.startsWith("E")
							? "esdeveniment"
							: who === h.id && p.choice === "D"
								? "secreta"
								: "ordinaria";
				const prefs = Array.isArray(preferred)
					? preferred
					: preferred
						? [preferred]
						: [];
				const pool = catalog.filter(
					(x) =>
						useful(x.fitxa, r + 1, g.deck.length) &&
						(!x.fitxa.startsWith("V") || prefs.includes(x.fitxa)) &&
						(!epic || ["èpic", "llegendari"].includes(x.raresa)),
				);
				const item = weighted(config, origin, pool, random, prefs);
				if (!item) continue;
				const { fitxa: id, nom: name, efecte: text } = item;
				a.misses = 0;
				a.gifts++;
				received++;
				logs.push(`${who} · ${name} · ${text}`);
				if (
					s.exchange &&
					(id.startsWith("V") || (config.manual && item.activacio === "Manual"))
				) {
					earned(s, i, r + 1, id, who);
					continue;
				}
				if (id === "O08") {
					const count = a.items.filter(
						(x) => article(x.id)?.durada === "permanent",
					).length;
					const item = pick(
						shop.articles.filter(
							(x) =>
								(count < 3 || x.durada !== "permanent") &&
								!a.items.some((y) => y.id === x.id),
						),
						random,
					);
					if (item) {
						a.items.push({
							id: item.id,
							start: r + 1,
							end: r + (item.rondes ?? (item.durada === "permanent" ? 99 : 1)),
						});
						logs.push(`Dins la caixa · ${item.nom}`);
					}
				} else if (id === "O05") v.polemica = Math.max(0, v.polemica - 20);
				else if (id === "O07") {
					v.popularitat = bar(v.popularitat + 10);
					v.salutMental = bar(v.salutMental + 30);
				} else if (id === "O19") v.salutMental = bar(v.salutMental + 20);
				else
					a.items.push({
						id: id === "O12" ? "radar2" : id,
						start: r + 1,
						end:
							r +
							(["O02", "O04", "O11"].includes(id)
								? 1
								: ["O03", "O12", "O16"].includes(id)
									? 2
									: 99),
					});
			}
			if (joined)
				a.items = a.items.filter((x) => x.id !== "O18" || x.start > r);
		}
		for (const e of s.exchange?.entries ?? []) {
			if (
				e.to !== i ||
				e.status !== "rebut" ||
				e.code === "V05" ||
				catalog.find((x) => x.fitxa === e.code)?.activacio !== "Automàtica"
			)
				continue;
			if (
				!a.items.some((x) => x.grant === e.id) ||
				(e.code === "O04" && e.round === r)
			)
				e.status = "usat";
		}
		if (b)
			for (const k of Object.keys(v) as (keyof Stats)[]) {
				const d = Math.round((v[k] - baseStats[k]) * 100) / 100;
				if (d) b.lines[k] += ` · Ajust de ronda ${d > 0 ? "+" : ""}${d}`;
			}
	});
	if (
		r + 1 < g.deck.length &&
		s.channels.some((x) => x.items.some((v) => ["O01", "O11"].includes(v.id)))
	) {
		const preview = {
			...g,
			season: structuredClone(s),
			round: r + 1,
			deck: [...g.deck],
			history: [...g.history.slice(0, r), h],
			teams: g.teams.map((t, i) => ({ ...t, stats: h.after[i] })),
		};
		prepare(preview);
		for (const [i, a] of s.channels.entries()) {
			const upcoming = globals.cartes.find(
				(x) => x.id === preview.deck[r + 1],
			)?.vista;
			if (upcoming && a.items.some((v) => v.id === "O11" && v.start === r + 1))
				a.log.push(`Pròxima notícia · ${upcoming.titol} · ${upcoming.resum}`);
			const next = letter(preview.season.channels[i]);
			if (next && a.items.some((x) => x.id === "O01")) {
				a.log.push(
					`Pròxim missatge · ${next.vista.titol} · ${next.vista.resum}`,
				);
				a.items = a.items.filter((x) => x.id !== "O01");
			}
		}
	}
	return h;
}
export function bulletin(g: Game) {
	const e = interval(g);
	if (!e) return;
	return {
		title: e.vista.titol,
		summary: e.vista.resum,
		proof: ["E07", "E08", "E09", "E10", "E14", "E15", "E17", "E19"].includes(
			e.id,
		)
			? e.intern.destinataris
			: undefined,
	};
}
export function hints(e: Record<string, number>) {
	return Object.entries(e).map(
		([k, v]) =>
			k +
			" " +
			(v >= 0 ? "+" : "") +
			v +
			(["seguidors", "likes nous"].includes(k) ? "%" : ""),
	);
}
export function secretOption(g: Game, i: number) {
	const a = g.season?.channels[i];
	if (!a || a.crisis) return;
	const x = globals.cartes.find((v) => v.id === g.deck[g.round])?.intern
		.opcioSecreta;
	if (!x) return;
	const [key, value] = x.condicio.split(":");
	if (
		x.tipus === "perfil"
			? profiles.perfils[g.teams[i].profile].id === key
			: x.tipus === "historial"
				? a.seen.includes(`${key}-${value}`)
				: x.tipus === "objecte"
					? active(a, g.round, key)
					: x.tipus === "afinitat" && (a.affinity[key] ?? 0) >= Number(value)
	)
		return x;
}
export function evidence(g: Game, i: number, choice: string) {
	const a = g.season?.channels[i];
	if (!a || a.crisis) return;
	return events.cartes
		.flatMap((e) => {
			const req = e.intern.requisit;
			if (!req) return [];
			return (req.carta === g.deck[g.round] && choice === req.opcio) ||
				(req.carta === a.inbox && a.plan.reply === req.opcio)
				? [req.prova]
				: [];
		})
		.join(" · ");
}
