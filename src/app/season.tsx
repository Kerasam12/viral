import { openShop } from "./arrels";
import { Handshake, Mail, ShoppingBag } from "lucide-react";
import type { bulletin, mailbox, Plan, CampaignResult } from "../game/sencera";
import { ShopArt } from "./shop-art";
export function Bulletin({ news }: { news: ReturnType<typeof bulletin> }) {
	return news ? (
		<aside className="brief">
			<b>Entre rondes · {news.title}</b>
			<p>{news.summary}</p>
		</aside>
	) : null;
}
type Mailbox = NonNullable<ReturnType<typeof mailbox>>;

type Campaign = Mailbox["offers"][number];
const euros = new Intl.NumberFormat("ca-ES", {
	style: "currency",
	currency: "EUR",
});

export function CampaignBalance({ result }: { result?: CampaignResult }) {
	if (!result) return null;
	const ok = result.reasons.length === 0;
	return (
		<aside className="campaignBalance" data-success={ok}>
			<strong>
				{ok ? "✓ Campanya complerta" : "Campanya incomplerta"} · {result.brand}
			</strong>
			<b className="campaignAmount">
				{ok ? "Cobrament" : "Penalització"} · {result.amount > 0 ? "+" : ""}
				{euros.format(result.amount)}
			</b>
			<span>
				{result.average === null
					? "Sense dues notes per calcular la mitjana."
					: `Mitjana dels dos caps · ${result.average.toLocaleString("ca-ES")}/10 (mínim 5)`}
			</span>
			{!ok && (
				<ul>
					{result.reasons.map((reason) => (
						<li key={reason}>{reason}</li>
					))}
				</ul>
			)}
			{!ok && result.amount === 0 && (
				<small>No quedava saldo per descomptar la penalització.</small>
			)}
		</aside>
	);
}
function CampaignTerms() {
	return (
		<small>
			<b>Com es cobra?</b> Els dos caps puntuen la publicació principal sobre
			10. Sumem les dues notes i dividim el resultat per dos. Per exemple, un 4
			i un 6 fan una mitjana de 5/10, just el mínim per cobrar. La peça també ha
			de ser visible i almenys un cap ha de confirmar que compleix l’encàrrec i
			respon al dilema.
		</small>
	);
}
export function CampaignBrief({ offer }: { offer: Campaign }) {
	return (
		<div className="campaignBrief">
			<strong>
				{offer.empresa} · {offer.format}
			</strong>
			<p>{offer.encarrec}</p>
			{offer.format !== "Tuit" && (
				<small>
					{offer.format === "Foto"
						? "També podeu descriure la foto i escriure’n el peu."
						: "També podeu escriure el guió amb les escenes i els diàlegs."}
				</small>
			)}
		</div>
	);
}

export function SponsorHint({
	offer,
	body,
	limit,
	write,
}: {
	offer: Campaign;
	body: string;
	limit: number;
	write: (value: string) => void;
}) {
	const brand = body.toLowerCase().includes(offer.empresa.toLowerCase());
	const tag = /#publi|publicitat/i.test(body);
	const next = [body.trimEnd(), brand ? "" : offer.empresa, tag ? "" : "#publi"]
		.filter(Boolean)
		.join(" ");
	return (
		<aside className="sponsorHint">
			<CampaignBrief offer={offer} />
			<details>
				<summary>Què vol dir una mitjana de 5/10?</summary>
				<CampaignTerms />
			</details>
			<small>
				{brand
					? "✓ Marca inclosa"
					: `Falta «${offer.empresa}» al text o al peu.`}{" "}
				{tag ? "✓ Publicitat indicada" : "Recomanem #publi."}
			</small>
			{(!brand || !tag) &&
				(next.length <= limit ? (
					<button className="link" type="button" onClick={() => write(next)}>
						{!brand && !tag
							? "Afegeix la marca i #publi"
							: brand
								? "Afegeix #publi"
								: "Afegeix la marca"}
					</button>
				) : (
					<small>Escurceu el text per afegir-hi la menció.</small>
				))}
		</aside>
	);
}
function Campaigns({
	offers,
	plan,
	set,
	decline,
}: {
	offers: Campaign[];
	plan: Plan;
	set: (p: Plan) => void;
	decline: (id: string) => void;
}) {
	if (!offers.length) return <small>Sense campanyes pendents.</small>;
	return (
		<section className="campaignList" aria-label="Campanyes de marques">
			<h3>Campanyes de marques</h3>
			<small>
				Trieu-ne una. El compromís comença quan publiqueu la resposta principal.
			</small>
			{offers.map((o) => {
				const chosen = plan.offer === o.id;
				return (
					<article className="campaignCard" key={o.id} data-selected={chosen}>
						<div className="campaignPay">
							<b>{euros.format(o.importCentims / 100)}</b>
							<small>Rebuda a la ronda {o.rebuda}</small>
						</div>
						<div>
							<small>Empresa</small>
							<h4>{o.empresa}</h4>
							<p>{o.activitat}</p>
						</div>
						<div>
							<small>Proposta de col·laboració · {o.format}</small>
							<strong>{o.encarrec}</strong>
						</div>
						<div>
							<small>Requisits de la publicació</small>
							<strong>
								Responeu al dilema en la mateixa publicació i escriviu «
								{o.empresa}» al text o al peu.
							</strong>{" "}
							Recomanem indicar el patrocini amb #publi.
						</div>
						{o.format !== "Tuit" && (
							<small>
								{o.format === "Foto"
									? "Sense foto? Descriviu l’escena i redacteu el peu."
									: "Sense vídeo? Escriviu el guió amb les escenes i els diàlegs."}
							</small>
						)}
						<div className="campaignActions">
							<button
								type="button"
								aria-pressed={chosen}
								onClick={() =>
									set({ ...plan, offer: chosen ? undefined : o.id })
								}
							>
								{chosen
									? "Desa per a més endavant"
									: plan.offer
										? "Canvia a aquesta campanya"
										: "Tria per a aquesta ronda"}
							</button>
							<button
								type="button"
								className="declineCampaign"
								onClick={() => {
									if (
										confirm(
											`Rebutgeu l’oferta de ${o.empresa} sense penalització?`,
										)
									)
										decline(o.id);
								}}
							>
								Rebutja
							</button>
						</div>
						{chosen && (
							<small aria-live="polite">
								Seleccionada. Torneu a l’editor i completeu l’encàrrec abans de
								publicar.
							</small>
						)}
					</article>
				);
			})}
			<CampaignTerms />
			<small>
				Si incompliu una campanya publicada, no cobreu i perdeu el 20% de
				l’import i 10 punts de credibilitat, abans dels modificadors.
			</small>
		</section>
	);
}

export function ShopCatalog({
	box,
	buy,
	locked,
	gallery = false,
}: {
	box: Mailbox;
	buy: (id: string) => void;
	locked?: string;
	gallery?: boolean;
}) {
	return (
		<>
			<div className="shopBalance">
				<b>Saldo · {box.balance.toLocaleString("ca-ES")} €</b>
			</div>
			{locked ? (
				<p role="status">{locked}</p>
			) : box.shop.length > 0 ? (
				<p>
					El saldo es descompta ara. Els articles s’activen a la ronda següent.
					Podeu tenir fins a tres articles permanents.
				</p>
			) : (
				<p>La botiga està tancada en aquest torn.</p>
			)}
			<div className={gallery ? "shopItems" : undefined}>
				{box.shop.map((item) => (
					<article key={item.id} data-item={item.id}>
						<div
							className={gallery ? "shopArt" : "shopMini"}
							aria-hidden="true"
						>
							<ShopArt id={item.id} />
						</div>
						<div className="shopItemInfo">
							{gallery && <small>{item.raresa}</small>}
							<b>
								{item.nom}
								{!gallery && ` · ${item.raresa}`}
							</b>
							<small>{item.efecte}</small>
						</div>
						<button
							type="button"
							disabled={!!locked || item.disabled}
							aria-label={
								gallery ? `Compra ${item.nom} · ${item.preuEUR} €` : undefined
							}
							onClick={() => {
								if (
									confirm(`Comprem ${item.nom} per ${item.preuEUR} € ficticis?`)
								)
									buy(item.id);
							}}
						>
							Compra · {item.preuEUR} €
						</button>
					</article>
				))}
			</div>
			{box.items.length > 0 && (
				<section className="shopInventory" aria-label="Inventari">
					<b>Inventari</b>
					{box.items.map((item, k) => (
						<small key={item.name + String(k)}>
							{item.name} · R{item.start}–{item.end}
						</small>
					))}
				</section>
			)}
		</>
	);
}
export function Tools({
	box,
	teams,
	i,
	plan,
	set,
	buy,
	shopModal,
	decline,
}: {
	box: NonNullable<ReturnType<typeof mailbox>>;
	teams: { name: string }[];
	i: number;
	plan: Plan;
	set: (p: Plan) => void;
	buy?: (id: string) => void;
	shopModal?: boolean;
	decline: (id: string) => void;
}) {
	const x = box.letter;
	return (
		<section className="kit">
			{box.log.map((line, k) => (
				<small key={line + String(k)}>{line}</small>
			))}
			{box.task ? (
				<strong>{box.task}</strong>
			) : (
				<>
					<details
						data-app="mail"
						open={(!buy && box.offers.length > 0) || undefined}
					>
						<summary>
							<Mail /> Bústia · {box.offers.length + Number(!!x)}
						</summary>
						<Campaigns
							offers={box.offers}
							plan={plan}
							set={set}
							decline={decline}
						/>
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
					{shopModal ? (
						<button
							type="button"
							className="shopTabLink"
							data-app="shop"
							aria-haspopup="dialog"
							onClick={openShop}
						>
							<ShoppingBag size={18} /> Obre la botiga
						</button>
					) : (
						buy && (
							<details data-app="shop">
								<summary>
									<ShoppingBag /> Botiga i inventari · {box.items.length}
								</summary>
								<small>
									{box.profile} {box.weakness}
								</small>
								<ShopCatalog box={box} buy={buy} />
							</details>
						)
					)}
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
