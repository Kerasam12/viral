import { Handshake, Mail, ShoppingBag } from "lucide-react";
import type { bulletin, mailbox, Plan } from "../game/sencera";
export function Bulletin({ news }: { news: ReturnType<typeof bulletin> }) {
	return news ? (
		<aside className="brief">
			<b>Entre rondes · {news.title}</b>
			<p>{news.summary}</p>
		</aside>
	) : null;
}
export function Tools({
	box,
	teams,
	i,
	plan,
	set,
	buy,
	decline,
}: {
	box: NonNullable<ReturnType<typeof mailbox>>;
	teams: { name: string }[];
	i: number;
	plan: Plan;
	set: (p: Plan) => void;
	buy: (id: string) => void;
	decline: (id: string) => void;
}) {
	const x = box.letter,
		offer = box.offers.find((o) => o.id === plan.offer);
	return (
		<section className="kit">
			{box.log.map((line, k) => (
				<small key={line + String(k)}>{line}</small>
			))}
			{box.task ? (
				<strong>{box.task}</strong>
			) : (
				<>
					<details data-app="mail">
						<summary>
							<Mail /> Bústia · {box.offers.length + Number(!!x)}
						</summary>
						{x && (
							<>
								<h3>
									{x.emissor} · {x.titol}
								</h3>
								<p>{x.resum}</p>
								<small>{x.context}</small>
								<label>
									{x.repte}
									<select
										value={plan.reply ?? ""}
										onChange={(e) =>
											set({
												...plan,
												reply: e.target.value || undefined,
												note: undefined,
											})
										}
									>
										<option value="">Deixa passar el missatge</option>
										{x.opcions.map((o) => (
											<option key={o.id} value={o.id}>
												{o.text}
											</option>
										))}
									</select>
								</label>
								{plan.reply &&
									x.opcions.find((o) => o.id === plan.reply)?.via !==
										"ignorar" && (
										<label>
											Resposta per als caps
											<textarea
												maxLength={280}
												value={plan.note ?? ""}
												onChange={(e) => set({ ...plan, note: e.target.value })}
											/>
										</label>
									)}
							</>
						)}
						{box.offers.length ? (
							<>
								<label>
									Campanya per integrar a la principal
									<select
										value={plan.offer ?? ""}
										onChange={(e) =>
											set({ ...plan, offer: e.target.value || undefined })
										}
									>
										<option value="">
											Guarda les ofertes per més endavant
										</option>
										{box.offers.map((o) => (
											<option key={o.id} value={o.id}>
												{o.empresa} · {o.importCentims / 100} €
											</option>
										))}
									</select>
								</label>
								{offer && (
									<button
										type="button"
										onClick={() => {
											if (confirm("Rebutgeu l’oferta sense penalització?")) {
												decline(offer.id);
											}
										}}
									>
										Rebutja l’oferta
									</button>
								)}
								{offer && (
									<p>
										{offer.format} · {offer.encarrec} Incloeu «{offer.empresa}»
										i #publi. S’admet un guió escrit. Cal una mitjana de 5 i que
										un cap confirmi l’encàrrec. Si no es compleix, perdreu el
										20% de l’import i 10 de credibilitat.
									</p>
								)}
							</>
						) : (
							<small>Sense ofertes pendents.</small>
						)}
					</details>
					<details data-app="pair">
						<summary>
							<Handshake /> Col·labora{" "}
							{plan.partner !== undefined && `· ${teams[plan.partner].name}`}
						</summary>
						{box.contacts.map((c) => (
							<small key={c.name}>
								@{c.name} · {c.value}
							</small>
						))}
						<p>
							Acordeu una missió i trieu-vos mútuament abans de publicar. Cada
							canal aporta una part.
						</p>
						<label>
							Canal col·laborador
							<select
								value={plan.partner ?? ""}
								onChange={(e) =>
									set({
										...plan,
										partner:
											e.target.value === ""
												? undefined
												: Number(e.target.value),
									})
								}
							>
								<option value="">Aquest cop anem sols</option>
								{teams.map(
									(t, k) =>
										k !== i && (
											<option key={t.name} value={k}>
												{t.name}
											</option>
										),
								)}
							</select>
						</label>
					</details>
					<details data-app="shop">
						<summary>
							<ShoppingBag /> Botiga i inventari · {box.items.length}
						</summary>
						<p>
							<b>Saldo · {box.balance.toLocaleString("ca-ES")} €</b>
							<small>
								{box.profile} {box.weakness}
							</small>
						</p>
						{box.items.map((v, k) => (
							<small key={v.name + String(k)}>
								✓ {v.name} · R{v.start}–{v.end}
							</small>
						))}
						{box.shop.length ? (
							<small>
								Pagament immediat. S’activa la ronda següent. Màxim tres
								permanents.
							</small>
						) : (
							<small>Última ronda. Botiga tancada.</small>
						)}
						{box.shop.map((o) => (
							<div key={o.id}>
								<b>
									{o.nom} · {o.raresa}
								</b>
								<small>{o.efecte}</small>
								<button
									type="button"
									disabled={o.disabled}
									onClick={() => {
										if (
											confirm(
												"Comprem " +
													o.nom +
													" per " +
													o.preuEUR +
													" € ficticis?",
											)
										)
											buy(o.id);
									}}
								>
									Compra · {o.preuEUR} €
								</button>
							</div>
						))}
					</details>
				</>
			)}
		</section>
	);
}
export function Proof({
	creative,
	event,
	set,
	goal,
	news,
}: {
	creative: boolean;
	event: boolean;
	set: (a: boolean, b: boolean) => void;
	goal?: string;
	news: ReturnType<typeof bulletin>;
}) {
	return (
		<>
			{goal && (
				<label className="tick">
					<input
						type="checkbox"
						checked={creative}
						onChange={(e) => set(e.target.checked, event)}
					/>
					Missió creativa · {goal}
				</label>
			)}
			{news?.proof && (
				<label className="tick">
					<input
						type="checkbox"
						checked={event}
						onChange={(e) => set(creative, e.target.checked)}
					/>
					{news.proof}
				</label>
			)}
		</>
	);
}
export function Developments({
	items,
}: {
	items: ReturnType<typeof import("../game/seguiments").updates>;
}) {
	if (!items.length) return null;
	return (
		<details className="brief">
			<summary>Què ha passat després? · {items.length}</summary>
			{items.map((x) => (
				<p key={[x.name, x.origin, x.body].join("-")}>
					<b>
						{x.name} · R{x.origin}
					</b>
					<br />
					{x.body}{" "}
					<strong>
						Popularitat {x.change > 0 ? "+" : ""}
						{x.change}
					</strong>
				</p>
			))}
		</details>
	);
}
