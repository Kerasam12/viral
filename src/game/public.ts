import { effects, type Tag } from "./etiquetes.ts";
import type { Game, Team } from "./partida.ts";
import { efectes, type Reaccio, reaccions } from "./social.ts";

type Stats = Team["stats"];
export type Signal = {
	coauthor?: number;
	editorial?: "comunicat" | "mem";
	story?: boolean;
	poll?: boolean;
	tags?: Tag[][];
	joined?: boolean;
	forced?: number;
	format?: "foto" | "video";
	writtenBonus?: boolean;
	hidden?: boolean;
	votes?: Record<string, number>;
	comments?: number[];
	shares?: number[];
	original?: number;
	candidate?: number;
};
export type Draw = { sign: number; size: number; ads: number };
export type Breakdown = {
	lines: Record<keyof Stats, string>;
	pieces: ReturnType<typeof audience>[];
	carry: ReturnType<typeof efectes>;
	streak: number;
};
const numberFormat = new Intl.NumberFormat("ca-ES", {
	maximumFractionDigits: 2,
});
const fmt = (n: number) => numberFormat.format(n);
const signed = (n: number) => (n > 0 ? "+" : "") + fmt(n);
export const questions: Record<string, string> = {
	G02: "Què canvia quan apareix el correu complet?",
	G08: "Com detectaríeu una ressenya pagada?",
	G18: "Quan és just tornar a compartir un vídeo antic?",
	G22: "Com es pot adaptar el repte perquè hi pugui participar tothom?",
	G24: "Qui hauria de decidir on va el sobrant?",
	G30: "Com repartiríeu el reconeixement entre els dos canals?",
	G31: "Per què escolliríeu una estrena conjunta?",
	G36: "Què pot canviar si es recupera la pregunta original?",
	G38: "Qui ha de donar permís per copiar una veu?",
	G39: "Quins usos haurien de constar al contracte?",
	G42: "Com demostraríeu que la neteja ha tingut un impacte real?",
	G01: "Què canvia quan trieu la llengua pensant en l’algoritme?",
	G03: "Què deu un canal a la comunitat que l’ha fet créixer?",
	G04: "Quin dret tenim a separar una identitat privada de la pública?",
	G05: "Què cal publicar perquè es pugui comprovar que un sorteig és just?",
	G06: "Qui hauria de cobrar els ingressos del vídeo de disculpa?",
	G07: "Quan es converteix un regal en publicitat?",
	G09: "Què comprovaríeu d’una fàbrica després d’una visita organitzada per la marca?",
	G10: "Qui assumeix el risc si un curs es paga reclutant amics?",
	G11: "Quina marca rebutjaríeu portar a la samarreta encara que pagués tot el torneig?",
	G12: "Com es pot criticar un plat sense convertir el restaurant en una diana?",
	G13: "Qui hauria de decidir si es ven un mem i com es reparteixen els diners?",
	G14: "Si el cartell deia que l’esmorzar estava inclòs, qui hauria d’assumir el cost de l’error?",
	G15: "Com sabria algú que veu el vídeo sense context que és una paròdia?",
	G16: "Què passa si algú de la família vol deixar de sortir al canal?",
	G17: "Qui ha de donar permís perquè una marca utilitzi imatges de campaments?",
	G19: "Compartiríeu una ruta si es pogués massificar en un cap de setmana?",
	G20: "Quin criteri faríeu servir per triar qui apareix al cartell?",
	G21: "Com repartiríeu les places del bus entre persones amb necessitats diferents?",
	G23: "Quina prova demanaríeu abans de compartir una recaptació solidària?",
	G25: "Acceptaríeu rebre ajuda si a canvi us haguessin de fotografiar?",
	G26: "Com explicaríeu a qui ha corregut què ha passat amb els diners de les beques?",
	G27: "Quina diferència hi ha entre citar l’autor i demanar-li permís?",
	G28: "Què hauríeu pactat abans de començar un canal entre dues persones?",
	G29: "Qui pot frenar una rivalitat quan el conflicte és el que ven entrades?",
	G32: "Quan té sentit jutjar una persona per una foto de fa deu anys?",
	G33: "Qui hauria de poder explicar què significa viure amb el sou mínim?",
	G34: "Una rectificació a la lletra canvia el missatge que ja s’ha difós?",
	G35: "Què pot canviar si veiem el minut sencer en lloc de set segons?",
	G37: "Com pot un gràfic explicar una història enganyosa sense inventar dades?",
	G40: "Qui paga el preu que una cala es faci viral?",
	G41: "Què hauria de demostrar una marca abans de dir que un producte és sostenible?",
	G43: "Què faríeu amb els vídeos antics si una persona hi volgués deixar de sortir?",
	G44: "Què hauríeu de tapar en una captura per protegir la font?",
	G45: "Continua sent un dia lliure si l’has de gravar per contracte?",
	G46: "Quina informació sobre una baixa cal compartir realment?",
	G47: "Qui perd quan un canal infla les xifres per aconseguir un contracte?",
	G48: "Què canvia quan una crítica local arriba a milers de persones?",
	G49: "Un premi per votació mesura qualitat o capacitat de mobilitzar seguidors?",
	G50: "Quan s’hauria d’apartar algú d’un jurat per conflicte d’interessos?",
};
const voices = {
	positive: [
		"M’ha arribat per tres grups diferents. Ja us segueixo!",
		"He vingut per la publicació i m’he quedat a mirar el canal.",
		"Feia temps que no compartia una publicació tan ràpid.",
	],
	negative: [
		"Tothom en parla, però encara em falten explicacions.",
		"Ho he vist per tot arreu i cada persona ho explica diferent.",
		"Abans de compartir-ho, vull veure la història sencera.",
	],
	saturated: [
		"Ja és el tercer canal que diu el mateix. Què proposeu vosaltres?",
		"Em sona molt aquesta resposta. Us heu posat d’acord?",
		"Avui tinc el mur ple de respostes gairebé iguals.",
	],
	debate: [
		"Als comentaris hi ha dues versions. On puc contrastar-les?",
		"A la colla no ens posem d’acord amb el que heu dit.",
		"Jo ho veig diferent. Podríeu explicar la vostra decisió?",
	],
	growth: [
		"És el primer cop que us veig. Em quedo per saber com acaba!",
		"Us acabo de seguir. Fareu una segona part?",
		"M’ho ha passat una amiga i ja teniu un seguidor més.",
	],
	loss: [
		"Us seguia des del principi, però això no m’ha convençut.",
		"Avui he deixat de seguir el canal. Esperava una altra resposta.",
		"Abans us recomanava. Ara no ho tinc tan clar.",
	],
	ordinary: [
		"I ara quin serà el següent pas?",
		"M’agradaria saber què en pensa l’altra part.",
		"Tornareu a parlar del tema quan hi hagi novetats?",
	],
};
export function audience(
	signal: Signal,
	q: number,
	reach: number,
	rivals: number,
	s: Stats,
	profile: number,
	draw: Draw | undefined,
	boost: number,
	count: number,
	modifier: number,
	bonus: number,
	general: number,
	double = false,
	viralLimit = 75,
	socialLimit = 25,
	params = { positiveBase: 5, negativeBase: 3, small: 70, medium: 25 },
) {
	const tag = effects(signal.hidden ? [] : signal.tags, signal.joined);
	const votes = new Map<string, Reaccio>();
	if (!signal.hidden)
		for (const [id, v] of Object.entries(signal.votes ?? {})) {
			const a = reaccions[[1, -1, 2, 3, 4, 5, 6].indexOf(v)];
			if (a) votes.set(id, a);
		}
	const comments = new Set(signal.hidden ? [] : (signal.comments ?? []));
	const shares = new Set(signal.hidden ? [] : (signal.shares ?? []));
	const people = new Set([
		...votes.keys(),
		...Array.from(comments, String),
		...Array.from(shares, String),
	]).size;
	const ratio = rivals ? 7 / rivals : 0;
	const [qp, qn] =
		q < 3
			? [-5, 15]
			: q < 5
				? [-3, 8]
				: q < 6
					? [0, 0]
					: q < 7
						? [2, 0]
						: q < 8
							? [5, 0]
							: q < 9
								? [10, -1]
								: q < 10
									? [15, -2]
									: [25, -3];
	const reactions = Array.from(votes.values());
	const social = (v: Reaccio, w: number) =>
		Math.min(
			socialLimit,
			ratio *
				(reactions.filter((x) => x === v).length * w +
					comments.size +
					(v === "agrada" ? 4 * shares.size : 0)) +
				(signal.joined && v === "agrada" ? 5 : 0),
		);
	const pos =
		(double ? 2 : 1) *
		Math.max(
			0,
			(params.positiveBase ?? 5) +
				tag.positive +
				qp +
				s.popularitat / 25 +
				social("agrada", 2) +
				(signal.format === "video" ? 3 : signal.format ? 1 : 0) +
				boost +
				bonus +
				general / 2,
		);
	const neg = Math.max(
		0,
		(params.negativeBase ?? 3) +
			tag.negative +
			qn +
			s.polemica / 10 +
			social("desagrada", 3) +
			general / 2,
	);
	const scale = Math.min(1, viralLimit / (pos + neg || 1)) * 0.5 ** count;
	const sign =
		signal.forced !== undefined && !signal.hidden
			? Math.sign(signal.forced)
			: draw && !signal.hidden
				? draw.sign < pos * scale
					? 1
					: draw.sign < (pos + neg) * scale
						? -1
						: 0
				: 0;
	const level =
		!sign || !draw
			? 0
			: signal.forced !== undefined
				? [1, 2, 5, 10].indexOf(Math.abs(signal.forced))
				: draw.size < (params.small ?? 70)
					? 1
					: draw.size < (params.small ?? 70) + (params.medium ?? 25)
						? 2
						: 3;
	const multiplier = [1, 2, 5, 10][level];
	const views = reach * multiplier * tag.reach;
	const likes = Math.round(views * (0.01 + 0.019 * q) * modifier * tag.likes);
	const blocked =
		!!draw &&
		sign < 0 &&
		draw.ads <
			[0, 10, 25, 50][level] +
				(tag.falsehood ? 15 : 0) +
				(s.credibilitat < 30 ? 10 : 0);
	const affinity = [0, 1, 5].includes(profile)
		? 0.25
		: [2, 3, 7].includes(profile)
			? -0.25
			: 0;
	const followers =
		s.seguidors *
		(sign < 0
			? [0, 0.05, 0.1, 0.2][level] * (s.polemica / 50 - 1 + affinity)
			: [0, 0.1, 0.25, 0.5][level]);
	const score =
		4 * q +
		12.5 * (signal.candidate ?? 0) +
		(20 * people) / Math.max(1, rivals) +
		5 * (signal.original ?? 0) +
		(sign > 0 ? 5 : 0);
	return {
		totalLikes: undefined as number | undefined,
		sign,
		multiplier,
		views,
		likes,
		blocked,
		followers,
		score,
		q,
		hidden: !!signal.hidden,
		interactions: votes.size + comments.size + shares.size,
		positive: pos * scale,
		negative: neg * scale,
		original: signal.original ?? 0,
		falsehood: tag.falsehood,
		sponsor: tag.sponsor,
		popularity:
			tag.popularity + (sign < 0 ? [0, 3, 7, 15] : [0, 5, 10, 20])[level],
		controversy: tag.controversy + (sign < 0 ? [0, 10, 20, 35][level] : 0),
		trust: tag.trust + (sign < 0 ? [0, -5, -10, -20] : [0, 2, 5, 8])[level],
		health: -(sign < 0 ? [0, 5, 10, 20] : [0, 2, 5, 10])[level],
		paid: blocked ? 0 : likes / Math.sqrt(multiplier),
		reactionCodes: [...votes.entries()],
	};
}
export function socialEffects(pieces: Breakdown["pieces"]) {
	return efectes(
		pieces.map((p) => ({
			vots: new Map(p.reactionCodes),
			enganyConfirmat: p.falsehood,
		})),
	);
}
export function message(
	b: Breakdown | undefined,
	item: number,
	team: number,
	round: number,
	change: Stats,
	old: Stats,
	impact: string,
) {
	const p = b?.pieces[item];
	if (!p || p.hidden) return;
	const group =
		p.sign > 0
			? "positive"
			: p.sign < 0
				? "negative"
				: item
					? "ordinary"
					: impact.startsWith("Saturació")
						? "saturated"
						: change.polemica > old.polemica
							? "debate"
							: change.seguidors > old.seguidors
								? "growth"
								: change.seguidors < old.seguidors
									? "loss"
									: "ordinary";
	const index = team + round + item;
	return {
		name: [
			"@ona.bosc",
			"@riu_23",
			"@llumeta",
			"@roc.cat",
			"@boirina",
			"@bruc_7",
			"@gavina",
			"@pinassa",
			"@farcell",
		][index % 9],
		text: voices[group][index % 3],
		badge: p.sign
			? `Viral ${p.sign > 0 ? "positiu" : "negatiu"} ×${p.multiplier}`
			: "",
		likes: p.totalLikes ?? p.likes,
	};
}
export function reasons(
	before: Stats,
	after: Stats,
	b: Breakdown | undefined,
	privateView: boolean,
) {
	if (!b) return [];
	const order: (keyof Stats)[] = [
		"seguidors",
		"likes",
		"popularitat",
		"polemica",
		"premis",
	];
	if (privateView) order.push("diners", "credibilitat", "salutMental");
	return order.map((key) => ({
		key,
		change: signed(after[key] - before[key]),
		why: b.lines[key],
	}));
}
export function nominees(g: Game) {
	const metrics = g.teams.map((t, i) => {
		const pieces = g.history
			.flatMap((r) => r.details?.[i]?.pieces ?? [])
			.filter((p) => !p.hidden);
		const avg = (fn: (p: Breakdown["pieces"][number]) => number) =>
			pieces.reduce((n, p) => n + fn(p), 0) / Math.max(1, pieces.length);
		return [
			[
				t.stats.polemica,
				g.history.reduce((n, r) => n + r.after[i].polemica, 0),
				pieces.filter((p) => p.sign < 0).length,
			],
			[t.stats.diners, t.stats.diners - (g.history[0]?.before[i].diners ?? 0)],
			[avg((p) => p.score), avg((p) => p.q), avg((p) => p.original)],
		];
	});
	const hasEntries = metrics.some((m) => m[2][0] > 0);
	return [0, 1, 2].map((j) =>
		metrics
			.map((m, i) => ({ i, values: m[j] }))
			.filter(({ values }) => j !== 2 || !hasEntries || values[0] > 0)
			.sort((a, b) => {
				for (const [k, v] of a.values.entries()) {
					const d = b.values[k] - v;
					if (d) return d;
				}
				return a.i - b.i;
			})
			.slice(0, 3)
			.map((x) => ({
				team: x.i,
				value:
					fmt(x.values[0]) + (j === 0 ? " / 100" : j === 1 ? " €" : " / 100"),
			})),
	);
}
export const display = { fmt, signed };
