export const tags = [
	"Potencial viral",
	"Divertit",
	"Original",
	"Bona col·laboració",
	"Publicitat ben integrada",
	"Argumentació brillant",
	"Candidat a premi",
	"Polèmic",
	"Incoherent",
	"Desinformació",
] as const;
export type Tag = (typeof tags)[number];
export function marks(x: {
	tags?: Tag[];
	original?: boolean;
	candidate?: boolean;
}) {
	if (x.tags !== undefined && !Array.isArray(x.tags)) return;
	const a: Tag[] = [...(x.tags ?? [])];
	if (x.original && !a.includes("Original")) a.push("Original");
	if (x.candidate && !a.includes("Candidat a premi"))
		a.push("Candidat a premi");
	if (
		a.length <= 3 &&
		new Set(a).size === a.length &&
		a.every((k) => tags.includes(k))
	)
		return a;
}
export function effects(reviews: Tag[][] = [], joined = false) {
	const count = (k: Tag) => reviews.filter((a) => a.includes(k)).length;
	const positive = count("Potencial viral") * 10,
		controversial = count("Polèmic") === 2,
		falsehood = count("Desinformació") === 2,
		conflict = count("Incoherent") === 2;
	const negative = Number(controversial) * 15 + Number(falsehood) * 10;
	const scale = Math.min(1, 30 / (positive + negative || 1));
	const coop = joined ? count("Bona col·laboració") : 0;
	return {
		positive: positive * scale,
		negative: negative * scale,
		likes: 1 + (0.15 * count("Divertit") + 0.1 * coop),
		reach: controversial ? 1.25 : 1,
		popularity: 2 * coop,
		trust:
			3 * count("Argumentació brillant") -
			5 * Number(conflict) -
			10 * Number(falsehood),
		controversy:
			10 * Number(controversial) +
			5 * Number(conflict) +
			15 * Number(falsehood),
		sponsor: 1 + 0.125 * count("Publicitat ben integrada"),
		falsehood,
	};
}
