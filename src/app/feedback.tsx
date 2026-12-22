import { MessagesSquare, Sparkles, Trophy } from "lucide-react";
import type { message, reasons, nominees } from "../game/public";
const names = {
	seguidors: "Seguidors",
	likes: "Likes",
	popularitat: "Popularitat",
	polemica: "Polèmica",
	premis: "Premis",
	diners: "Diners",
	credibilitat: "Credibilitat",
	salutMental: "Salut mental",
};
export function Audience({ data }: { data: ReturnType<typeof message> }) {
	if (!data) return null;
	return (
		<aside className="audience">
			<div>
				<Sparkles size={16} /> <b>{data.name}</b>
				<small>Públic fictici</small>
			</div>
			<blockquote>{data.text}</blockquote>
			<div>
				{data.badge && <strong>{data.badge}</strong>}
				<small>{data.likes.toLocaleString("ca-ES")} likes simulats</small>
			</div>
		</aside>
	);
}
export function Debate({ text }: { text?: string }) {
	return text ? (
		<aside className="debate">
			<div>
				<MessagesSquare size={19} />
				Per debatre
			</div>
			{text}
		</aside>
	) : null;
}
export function Why({ lines }: { lines?: ReturnType<typeof reasons> }) {
	return lines?.length ? (
		<details className="why">
			<summary>Per què ha canviat el marcador?</summary>
			{lines.map((l) => (
				<div key={l.key}>
					<b>
						{names[l.key]} · {l.change}
						{l.key === "diners" ? " €" : ""}
					</b>
					<small>{l.why}</small>
				</div>
			))}
			<small>Els indicadors s’arrodoneixen després de sumar els efectes.</small>
		</details>
	) : null;
}
export function Shortlist({
	list,
	teams,
}: {
	list?: ReturnType<typeof nominees>[number];
	teams: { name: string }[];
}) {
	return list ? (
		<small className="shortlist">
			<Trophy size={15} />{" "}
			{list.map((x) => `${teams[x.team].name} (${x.value})`).join(" · ")}
		</small>
	) : null;
}
