"use client";
import { Avatar, AvatarPicker, openShop, Practice } from "../arrels";

import {
	ArrowRight,
	ChartColumn,
	Target,
	ShoppingBag,
	Inbox,
	PenLine,
	BadgeCheck,
	Clock3,
	Camera,
	Radio,
	RefreshCw,
	Trophy,
	UsersRound,
	Wifi,
} from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import type { Tag } from "../../game/etiquetes";
import { defaults } from "../../game/regals";
import { mur } from "../../game/social";
import type { Plan } from "../../game/sencera";
import type { Cmd, View } from "../../server/sala";
import { Tags } from "../etiquetes";
import { Debate, Shortlist, Why } from "../feedback";
import { Advanced, Bag, Give, Spotlight, validSettings } from "../regals";
import {
	CampaignBalance,
	CampaignBrief,
	SponsorHint,
	Bulletin,
	Developments,
	Proof,
	ShopCatalog,
	Tools,
} from "../season";
import { Directory, Studio, Thread } from "../veus";
import { type Attachment, Card, Player, ProfilePhoto, Upload } from "./social";
import { TestRoleBar } from "../prova/controls";
import "./sala.css";
import "./directe.css";
import "./canal.css";
import "./realitzacio.css";
import { useBalanceMotion } from "./balanc";
import { Serra } from "./serra";
import { Metrics, WrittenFormat } from "../arrels";
import { Broadcast, Console } from "./directe";

const phases = {
	vestibul: "Sala d’espera",
	creacio: "Crea la publicació",
	revisio: "Revisió dels caps",
	mur: "Mur d’Arrels",
	gala: "Fulard d’Or",
	vot: "Desempat",
	final: "Podi final",
};

const labels = {
	seguidors: "Seguidors",
	likes: "Likes",
	popularitat: "Popularitat",
	polemica: "Polèmica",
	premis: "Premis",
	diners: "Diners",
	credibilitat: "Credibilitat",
	salutMental: "Salut mental",
};
type Send = (op: string, fields?: Partial<Cmd>) => Promise<boolean>;
type Team = View["teams"][number];
function QR({ url }: { url: string }) {
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		QRCode.toCanvas(ref.current, url, { width: 182, margin: 2 });
	}, [url]);
	return <canvas aria-label="Codi QR" ref={ref} />;
}
const exactCount = new Intl.NumberFormat("ca-ES", { maximumFractionDigits: 2 });
function Stats({
	t,
	publicOnly = false,
	compact = false,
}: {
	t: Team;
	publicOnly?: boolean;
	compact?: boolean;
}) {
	const values = publicOnly
		? t.values.filter(
				(x) =>
					x.key !== "diners" &&
					x.key !== "credibilitat" &&
					x.key !== "salutMental",
			)
		: t.values;
	return <Metrics values={values} labels={labels} compact={compact} />;
}

function StatHistory({ team }: { team: Team }) {
	const [metric, select] = useState<keyof typeof labels>("seguidors");
	if (!team.history?.length)
		return <p>En tancar la primera ronda apareixerà l’evolució del canal.</p>;
	const points = team.history.map((row) => row[metric]);
	const max = ["seguidors", "likes", "diners", "premis"].includes(metric)
		? Math.max(1, ...points)
		: 100;
	return (
		<div className="statHistory">
			<label>
				Evolució per ronda
				<select
					value={metric}
					onChange={(event) =>
						select(event.target.value as keyof typeof labels)
					}
				>
					{Object.entries(labels).map(([key, label]) => (
						<option key={key} value={key}>
							{label}
						</option>
					))}
				</select>
			</label>
			<ol>
				{points.map((value, i) => (
					<li key={String(i + 1)}>
						<span>R{i + 1}</span>
						<meter
							aria-label={`Ronda ${i + 1}`}
							min={0}
							max={max}
							value={value}
						/>
						<b>{exactCount.format(value)}</b>
					</li>
				))}
			</ol>
		</div>
	);
}

function Lobby({ send, v }: { send: Send; v: View | null }) {
	const [config, configure] = useState(defaults);
	const [media, enable] = useState(false);
	const [mode, setMode] = useState("join"),
		[code, setCode] = useState(""),
		[ticket, setTicket] = useState(""),
		[name, setName] = useState(""),
		[key, setKey] = useState(""),
		[count, setCount] = useState(6),
		[profile, setProfile] = useState(v?.teams[v.me]?.profile ?? 0);
	useEffect(() => {
		const [room, token] = location.hash.slice(1).split(".");
		if (room) setCode(room);
		if (token) {
			setTicket(token);
			setMode("enter");
		}
	}, []);
	const [avatar, setAvatar] = useState(v?.teams[v.me]?.avatar ?? 0);
	const edit = !!v;
	return (
		<section className={edit ? "" : "panel wide"}>
			{!edit && (
				<>
					<div className="kicker">
						<Wifi size={18} />
						VIRAL! · Multijugador
					</div>
					<h1>{mode === "enter" ? "Invitació privada" : "Juguem en xarxa"}</h1>
					<p>Guanyeu completant missions. Cada equip juga des del seu mòbil.</p>
					{mode !== "enter" && <Practice />}
					{mode !== "enter" && (
						<div className="tabs">
							<button
								type="button"
								aria-pressed={mode === "join"}
								onClick={() => setMode("join")}
							>
								Uneix-te
							</button>
							<button
								type="button"
								aria-pressed={mode === "create"}
								onClick={() => setMode("create")}
							>
								Soc cap
							</button>
						</div>
					)}
				</>
			)}
			{mode === "create" && !edit ? (
				<>
					<label>
						Clau d’organització
						<input
							type="password"
							value={key}
							onChange={(e) => setKey(e.target.value)}
						/>
					</label>
					<label className="tick">
						<input
							type="checkbox"
							checked={media}
							onChange={(e) => enable(e.target.checked)}
						/>
						Activa fotos i vídeos. Confirmo que tenim les autoritzacions del
						cau.
					</label>
					<label>
						Rondes
						<select value={count} onChange={(e) => setCount(+e.target.value)}>
							{[2, 3, 4, 5, 6, 7, 8].map((n) => (
								<option key={n} value={n}>
									{n}
									{n === 6
										? " · 75 min aprox."
										: n < 5
											? " · demostració"
											: n === 5
												? " · 60 min aprox."
												: n === 8
													? " · 90 min aprox."
													: " · partida sencera"}
								</option>
							))}
						</select>
					</label>
					{count >= 5 && <Advanced value={config} set={configure} />}
				</>
			) : (
				!edit && (
					<label>
						Codi de sala
						<input
							readOnly={!!ticket}
							maxLength={6}
							placeholder="ABC234"
							value={code}
							onChange={(e) => setCode(e.target.value.trim().toUpperCase())}
						/>
					</label>
				)
			)}
			<label>
				{mode === "join" ? "Nom de l’equip" : "Àlies fictici"}
				<input
					maxLength={22}
					placeholder={edit ? v.teams[v.me].name : "Escriu un nom inventat"}
					value={name}
					onChange={(e) => setName(e.target.value)}
				/>
			</label>
			{mode === "join" && (
				<AvatarPicker avatar={avatar} setAvatar={setAvatar} />
			)}
			{mode === "join" && (
				<label>
					Especialització
					<select value={profile} onChange={(e) => setProfile(+e.target.value)}>
						{(
							v?.profiles ?? [
								"Gamer",
								"Humorista",
								"Activista",
								"Fitness",
								"Foodie",
								"Criptobro",
								"Cantant",
								"Escolta influencer",
								"Personatge misteriós",
							]
						).map((p, i) => (
							<option key={p} value={i}>
								{p}
							</option>
						))}
					</select>
					<small>
						Si ja està ocupada, en rebreu una de lliure. Podeu canviar-la abans
						de començar.
					</small>
				</label>
			)}
			<button
				type="button"
				className="cta"
				disabled={mode === "create" && count >= 5 && !validSettings(config)}
				onClick={() =>
					send(edit ? "edit" : mode, {
						config: mode === "create" && count >= 5 ? config : undefined,
						name: name || (edit ? v.teams[v.me].name : ""),
						code: edit ? v.code : code,
						ticket,
						media,
						profile,
						avatar,
						count,
						key,
					})
				}
			>
				{edit
					? "Desa el perfil"
					: mode === "create"
						? "Partida ràpida"
						: mode === "enter"
							? "Accepta la invitació"
							: "Crea equip"}
				<ArrowRight />
			</button>
		</section>
	);
}
function MediaSetup({ v, send }: { v: View; send: Send }) {
	const [consent, setConsent] = useState(false);
	if (v.media)
		return (
			<p className="mediaState">
				<Camera size={19} /> Fotos i vídeos activats
			</p>
		);
	return (
		<details className="mediaSetup">
			<summary>
				<Camera size={19} /> Activa fotos i vídeos{" "}
				{v.mediaRequests ? ` · ${v.mediaRequests} pendents` : ""}
			</summary>
			{Boolean(v.mediaRequests) && (
				<p role="status">
					{v.mediaRequests}{" "}
					{v.mediaRequests === 1 ? "equip demana" : "equips demanen"} poder
					adjuntar imatges o vídeos.
				</p>
			)}
			<p>
				Els mòbils principals podran fer una foto, gravar un vídeo o triar un
				fitxer dins l’editor.
			</p>
			<label className="tick">
				<input
					type="checkbox"
					checked={consent}
					onChange={(event) => setConsent(event.target.checked)}
				/>{" "}
				Tenim les autoritzacions del cau.
			</label>
			<button
				type="button"
				className="mediaAction"
				disabled={!consent}
				onClick={() => send("enableMedia", { media: true })}
			>
				Permet adjunts
			</button>
		</details>
	);
}
const draftKey = (v: View | null) =>
	v?.practice ? `viral-draft-prova-${v.code}-${v.me}-${v.role}` : "viral-draft";

function ShopScreen({
	embedded = false,
	v,
	send,
	room,
	team,
}: {
	v: View | null;
	send: Send;
	embedded?: boolean;
	room: string | null;
	team: string | null;
}) {
	const own =
		v?.role === "principal" && v.code === room && String(v.me) === team;
	const channel = own ? v.teams[v.me] : undefined;
	const box = own ? v.box : undefined;
	const locked =
		!v || !channel
			? undefined
			: v.phase !== "creacio" || v.paused
				? "La botiga obre durant la creació de la ronda."
				: channel.posts.length || channel.uploading || channel.skipped
					? "Aquest torn ja s’ha enviat o tancat. Podreu tornar a comprar a la propera ronda."
					: undefined;
	const [receipt, setReceipt] = useState("");
	return (
		<section className="panel wide shopScreen">
			{!embedded && (
				<div className="spread">
					<h1>Botiga Arrels</h1>
					<a className="link" href="/sala">
						Torna a la partida
					</a>
				</div>
			)}
			{channel && box ? (
				<>
					<p className="shopContext">
						{channel.name} · Ronda {(v?.round ?? 0) + 1}
					</p>
					{receipt && (
						<p className="brief" role="status">
							Compra confirmada · {receipt}
						</p>
					)}
					<ShopCatalog
						box={box}
						locked={locked}
						gallery
						buy={async (choice) => {
							if (
								await send("buy", {
									choice,
									version: channel.version,
									target: v?.me,
								})
							) {
								setReceipt(
									box.shop.find((item) => item.id === choice)?.nom ?? "",
								);
							}
						}}
					/>
				</>
			) : (
				<p>
					Obre la botiga des del mòbil principal del teu equip en una partida de
					cinc rondes o més.
				</p>
			)}
		</section>
	);
}

function ChannelWindow({
	id,
	title,
	children,
}: {
	id: string;
	title: string;
	children: React.ReactNode;
}) {
	return (
		<dialog
			className="gameWindow channelWindow"
			data-app={id}
			aria-label={title}
		>
			<div className="windowBar">
				<h2>{title}</h2>
				<button
					type="button"
					onClick={(e) => e.currentTarget.closest("dialog")?.close()}
				>
					Tanca
				</button>
			</div>
			<div className="windowBody">{children}</div>
		</dialog>
	);
}
function ChannelNav({ v }: { v: View }) {
	const team = v.teams[v.me];
	const writing = v.phase === "creacio" && !team.skipped && !v.box?.pause;
	const tools =
		writing &&
		v.role === "principal" &&
		!team.posts.length &&
		!v.box?.task &&
		v.box;
	const mail = tools
		? tools.offers.length +
			Number(!!tools.letter) +
			(v.inventory?.challenges.filter(
				(c) => c.to === v.me && c.status === "pendent",
			).length ?? 0)
		: 0;
	function visit(id: string) {
		const node = document.querySelector<HTMLElement>(
			`.channelApp [data-app="${id}"]`,
		);
		if (node instanceof HTMLDialogElement) return node.showModal();
		if (node instanceof HTMLDetailsElement) node.open = true;
		const target = node?.querySelector("summary") ?? node;
		target?.focus({ preventScroll: true });
		target?.scrollIntoView({ block: "start" });
	}
	return (
		<>
			<nav className="channelNav" aria-label="El meu canal">
				<button
					type="button"
					data-icon="missions"
					onClick={() => visit("missions")}
				>
					<Target />
					Missions {team.done ?? 0}/5
				</button>
				<button type="button" onClick={() => visit("stats")}>
					<ChartColumn />
					Evolució
				</button>
				{writing &&
					(!team.posts.length ||
						(v.role === "principal" &&
							!v.box?.task &&
							(team.usedSlots ?? team.posts.length) < 3)) && (
						<button
							type="button"
							data-icon="create"
							onClick={() => visit("create")}
						>
							<PenLine />
							{team.posts.length ? "Afegir" : "Respon"}
						</button>
					)}
				{tools && (
					<>
						<button type="button" onClick={() => visit("tools")}>
							<Inbox />
							Bústia{mail > 0 && <b>{mail}</b>}
						</button>
						<button
							type="button"
							data-icon="shop"
							aria-haspopup="dialog"
							onClick={openShop}
						>
							<ShoppingBag />
							Botiga
						</button>
					</>
				)}
			</nav>
			<ChannelWindow id="missions" title="Missions">
				<progress
					max={5}
					value={team.done ?? 0}
					aria-label="Missions completades"
				/>
				{team.missions && team.missions.length < 5 && (
					<small>
						En teniu {team.missions.length} de disponibles. Les altres es
						desbloquejaran durant la partida.
					</small>
				)}
				{team.missions?.map((a) => (
					<p className="quest" key={a.text}>
						<span role="img" aria-label={a.done ? "Completada" : "Pendent"}>
							{a.done ? "✓" : "○"}
						</span>
						{a.text}
					</p>
				))}
			</ChannelWindow>
			<ChannelWindow id="stats" title="Evolució del canal">
				<StatHistory team={team} />
				{team.values.map((x) => (
					<p className="exactRow" key={x.key}>
						{labels[x.key as keyof typeof labels]}
						<b>
							{exactCount.format(x.value)}
							{x.key === "diners" ? " €" : ""}
						</b>
					</p>
				))}
			</ChannelWindow>
		</>
	);
}
function Editor({ v, send }: { v: View; send: Send }) {
	const t = v.teams[v.me],
		main = v.role === "principal",
		extra = t.posts.length > 0,
		replacement = t.replacing;
	const key = draftKey(v);
	const [plan, setPlan] = useState<Plan>(() => {
		try {
			const d = JSON.parse(sessionStorage.getItem(key) || "null");
			if (
				!extra &&
				d?.room === v.code &&
				d.round === v.round &&
				d.version === t.version &&
				d.expires > Date.now()
			)
				return d.plan ?? {};
		} catch {}
		return {};
	});
	const [draft, setDraft] = useState<{
		body: string;
		choice: string;
		writtenBonus: boolean;
		poll?: string[];
	}>(() => {
		try {
			const d = JSON.parse(sessionStorage.getItem(key) || "null");
			if (
				d?.room === v.code &&
				d.round === v.round &&
				d.slot === t.posts.length &&
				d.version === t.version &&
				d.expires > Date.now()
			)
				return {
					body: String(d.body),
					choice: String(d.choice),
					writtenBonus: d.writtenBonus === true,
					poll:
						Array.isArray(d.poll) && d.poll.length === 2
							? d.poll.map(String)
							: undefined,
				};
		} catch {}
		return {
			body: replacement !== undefined ? t.posts[replacement].body : "",
			choice: t.posts[0]?.choice ?? "",
			writtenBonus: false,
			poll:
				replacement !== undefined
					? t.posts[replacement].poll?.options
					: undefined,
		};
	});
	const selectedOffer =
		main && !extra ? v.box?.offers.find((o) => o.id === plan.offer) : undefined;
	const [attachment, attach] = useState<Attachment>({ pending: false });
	const [coauthor, setCoauthor] = useState<number | undefined>();
	const [story, setStory] = useState(false);
	const [overlay, setOverlay] = useState("");
	const [mem, setMem] = useState(false);
	const [official, setOfficial] = useState(false);
	const [fallback, permit] = useState(false);
	const [longText, setLong] = useState(false);
	const limit = attachment.kind
		? 280
		: official || longText || draft.writtenBonus || draft.body.length > 280
			? 600
			: 280;
	const [suggested, setSuggested] = useState(false);
	function change(d: typeof draft, nextPlan = plan) {
		setDraft(d);
		setSuggested(false);
		try {
			sessionStorage.setItem(
				key,
				JSON.stringify({
					...d,
					plan: nextPlan,
					version: t.version,
					room: v.code,
					round: v.round,
					slot: t.posts.length,
					expires: v.expires,
				}),
			);
		} catch {}
	}
	if (t.skipped) return <p className="brief">Torn passat. Espereu el mur.</p>;
	if (v.box?.pause)
		return <p className="brief">{v.box.task} Podeu esperar el mur.</p>;
	const form = (
		<>
			{t.uploading && (
				<p role="status" className="brief">
					Enviament confirmat. Mantingueu oberta la pestanya fins al rebut. Hi
					ha fins a 30 segons de marge per acabar l’adjunt.
				</p>
			)}
			<fieldset disabled={t.uploading}>
				{main && !extra && v.box?.task && <p className="brief">{v.box.task}</p>}
				{main && !extra && v.box && !v.box.task && (
					<ChannelWindow id="tools" title="Bústia i col·laboracions">
						{main && !extra && v.inventory && !v.box?.task && (
							<Bag
								data={v.inventory}
								teams={v.teams}
								i={v.me}
								round={v.round}
								count={v.count}
								use={(activation) =>
									send("activate", { activation, version: t.version })
								}
								reply={(accept) =>
									send("answer", { accept, version: t.version })
								}
							/>
						)}
						{main && !extra && v.box && (
							<Tools
								box={v.box}
								i={v.me}
								teams={v.teams}
								plan={plan}
								set={(p) => {
									setPlan(p);
									change(draft, p);
								}}
								decline={(choice) => {
									send("decline", { choice, version: t.version });
									if (plan.offer !== choice) return;
									setPlan({ ...plan, offer: undefined });
									change(draft, { ...plan, offer: undefined });
								}}
							/>
						)}
					</ChannelWindow>
				)}
				{!extra && (
					<h2 tabIndex={-1} id="crea-publicacio" data-app="create">
						{main ? "Trieu la vostra resposta" : "Proposeu una resposta"}
					</h2>
				)}
				{!extra &&
					v.options?.map((o) => (
						<button
							type="button"
							className="option"
							key={o.id}
							aria-pressed={o.id === draft.choice}
							onClick={() => change({ ...draft, choice: o.id })}
						>
							<b>{o.id}</b>
							<span>
								{o.text}
								<small>
									{o.hints?.join(" · ")} {o.cost > 0 && ` · Cost ${o.cost} €`}
								</small>
							</span>
						</button>
					))}
				{v.suggestions
					?.filter(
						(d, j, all) =>
							all.findIndex(
								(x) => x.body === d.body && x.choice === d.choice,
							) === j,
					)
					.map((d) => (
						<button
							type="button"
							className="option"
							key={d.choice + d.body}
							onClick={() =>
								change({
									...d,
									writtenBonus: draft.writtenBonus,
									poll: draft.poll,
								})
							}
						>
							Proposta {d.choice} · {d.body}
						</button>
					))}
			</fieldset>
			{main && (
				<section
					className="composerMedia"
					id={
						!extra || replacement === 0
							? "adjunt-principal"
							: "adjunt-secundari"
					}
					data-app={extra && replacement === undefined ? undefined : "media"}
					tabIndex={-1}
				>
					<h3>Nova publicació</h3>
					<Upload
						v={v}
						blocked={!!draft.poll}
						request={() => send("requestMedia")}
						change={(a) => {
							if (!a.file) permit(false);
							if (!a.kind) setStory(false);
							if (a.kind !== "foto") setMem(false);
							if (a.kind) {
								setOfficial(false);
								if (draft.writtenBonus)
									change({ ...draft, writtenBonus: false });
							}
							attach(a);
						}}
					/>
				</section>
			)}
			<fieldset disabled={t.uploading}>
				{main && extra && replacement === undefined && (
					<label>
						Autoria
						<select
							aria-label="Coautor de la publicació"
							value={coauthor ?? ""}
							onChange={(event) =>
								setCoauthor(
									event.target.value === ""
										? undefined
										: Number(event.target.value),
								)
							}
						>
							<option value="">Només el nostre canal</option>
							{v.teams.map((team, k) =>
								k === v.me ? null : (
									<option key={team.name} value={k}>
										Convida {team.name}
									</option>
								),
							)}
						</select>
						{coauthor !== undefined && (
							<small>
								L’altre equip ha d’acceptar abans que es tanquin els enviaments.
								Si no ho fa, la peça queda al vostre canal.
							</small>
						)}
					</label>
				)}

				{selectedOffer && (
					<SponsorHint
						offer={selectedOffer}
						body={draft.body}
						limit={limit}
						write={(body) => change({ ...draft, body })}
					/>
				)}
				{draft.body.length > limit && (
					<small>Escurça el peu o continua només amb text.</small>
				)}
				<label>
					{draft.poll
						? "Pregunta de l’enquesta"
						: official
							? "Text del comunicat oficial"
							: attachment.kind === "foto"
								? "Peu de foto"
								: attachment.kind === "video"
									? "Resum del vídeo"
									: limit === 600
										? "Guió o descripció"
										: "El vostre tuit"}
					<textarea
						required
						maxLength={limit}
						value={draft.body}
						onChange={(e) => change({ ...draft, body: e.target.value })}
					/>
				</label>
				<small>
					{draft.body.length}/{limit} ·{" "}
					{attachment.kind
						? "Afegiu una descripció breu."
						: "Feu servir només dades fictícies."}
				</small>
				{main && (
					<details
						className="postVariants"
						open={draft.poll || official || story || mem ? true : undefined}
					>
						<summary>Altres formats</summary>
						{attachment.kind && (
							<label className="tick">
								<input
									type="checkbox"
									checked={story}
									onChange={(event) => {
										setStory(event.target.checked);
										if (event.target.checked) setMem(false);
									}}
								/>{" "}
								Publica com a història · desapareix en tancar la ronda
							</label>
						)}
						{attachment.kind === "foto" && (
							<div className="editorialOptions">
								<label className="tick">
									<input
										type="checkbox"
										checked={mem}
										onChange={(event) => {
											setMem(event.target.checked);
											if (event.target.checked) setStory(false);
										}}
									/>{" "}
									Converteix la foto en un mem
								</label>
								{mem && (
									<label>
										Text sobre la imatge
										<input
											maxLength={72}
											value={overlay}
											onChange={(event) => setOverlay(event.target.value)}
										/>
									</label>
								)}
							</div>
						)}
						{!attachment.kind && !draft.poll && (
							<label className="tick">
								<input
									type="checkbox"
									checked={official}
									onChange={(event) => {
										setOfficial(event.target.checked);
										if (event.target.checked)
											change({ ...draft, writtenBonus: false });
									}}
								/>{" "}
								Publica un comunicat oficial
							</label>
						)}
						{!attachment.kind && !official && (
							<button
								type="button"
								className="link"
								aria-pressed={!!draft.poll}
								onClick={() =>
									change({
										...draft,
										poll: draft.poll ? undefined : ["", ""],
										writtenBonus: false,
									})
								}
							>
								{draft.poll ? "Torna al text" : "Fes una enquesta"}
							</button>
						)}
						{draft.poll && (
							<div className="pollEditor">
								{draft.poll.map((option, i) => (
									<label key={String(i)}>
										Opció {i + 1}
										<input
											type="text"
											maxLength={60}
											value={option}
											onChange={(event) =>
												change({
													...draft,
													poll: draft.poll?.map((value, k) =>
														k === i ? event.target.value : value,
													),
												})
											}
										/>
									</label>
								))}
							</div>
						)}
					</details>
				)}
				{replacement === undefined && attachment.pending && attachment.file && (
					<label className="tick">
						<input
							type="checkbox"
							checked={fallback}
							onChange={(e) => permit(e.target.checked)}
						/>
						Si falla l’adjunt, autoritzo publicar només aquest text.
					</label>
				)}
				{!attachment.kind &&
					!draft.poll &&
					!official &&
					(!extra || replacement === 0) &&
					v.writtenFormat && (
						<WrittenFormat
							format={v.writtenFormat}
							checked={draft.writtenBonus}
							set={(writtenBonus) => change({ ...draft, writtenBonus })}
						/>
					)}
				{!attachment.kind &&
					!draft.writtenBonus &&
					!draft.poll &&
					!official && (
						<button
							type="button"
							className="link"
							disabled={draft.body.length > 280}
							onClick={() => setLong(!longText)}
						>
							{limit === 600
								? "Torna al tuit breu"
								: "Escriu un guió o una descripció"}
						</button>
					)}
				<button
					type="button"
					className="cta"
					disabled={
						(attachment.pending &&
							(!attachment.file || replacement !== undefined)) ||
						draft.body.length > limit ||
						(mem && (!overlay.trim() || !attachment.file)) ||
						(draft.poll &&
							(draft.poll.some((option) => !option.trim()) ||
								draft.poll[0].trim().toLocaleLowerCase("ca") ===
									draft.poll[1].trim().toLocaleLowerCase("ca"))) ||
						(!!selectedOffer &&
							!draft.body
								.toLowerCase()
								.includes(selectedOffer.empresa.toLowerCase())) ||
						!draft.choice ||
						!draft.body.trim() ||
						!!v.paused
					}
					onClick={() => {
						send(
							main
								? replacement !== undefined
									? "replace"
									: extra
										? "extra"
										: "send"
								: "suggest",
							{
								...draft,
								plan,
								file: attachment.file,
								coauthor,
								story: story && !!attachment.file,
								editorial: official ? "comunicat" : mem ? "mem" : undefined,
								overlay: mem ? overlay : undefined,
								fallback: attachment.pending && fallback,
								item: replacement ?? t.posts.length,
								version: t.version,
							},
						).then((ok) => setSuggested(!main && ok));
					}}
				>
					{attachment.pending && attachment.file
						? replacement !== undefined
							? "Validant l’adjunt…"
							: "Confirma durant la càrrega"
						: main
							? extra
								? replacement !== undefined
									? "Substitueix la peça"
									: "Envia la secundària"
								: "Confirma i publica"
							: suggested
								? "Torna a proposar"
								: "Envia una proposta"}
				</button>
				{!extra && main && (
					<button
						type="button"
						className="link centered"
						onClick={() => {
							if (
								confirm(
									v.box?.task
										? "Ajornar la recuperació fins a la ronda següent?"
										: v.full
											? "Descanseu sense publicar? Es manté el cost de vida."
											: "Passeu sense publicar ni puntuar?",
								)
							)
								send("skip", { version: t.version });
						}}
					>
						{v.box?.task
							? "Ajornar la recuperació"
							: v.full
								? "Descansa · +30 de salut"
								: "Passa el torn"}
					</button>
				)}
			</fieldset>
		</>
	);
	if (main && replacement !== undefined)
		return (
			<>
				<p className="brief">
					Podeu refer la peça {replacement + 1}. Es manté la decisió. Torneu a
					adjuntar la imatge o el vídeo si en voleu. Fins que confirmeu es
					conserva l’original.
				</p>
				{form}
				<button
					type="button"
					className="link"
					disabled={!!v.paused}
					onClick={() =>
						send("keep", { item: replacement, version: t.version })
					}
				>
					Conserva l’original
				</button>
			</>
		);
	if (extra && v.box?.task) return <p>Recuperació rebuda</p>;
	return extra ? (
		<>
			<div className="brief" role="status">
				✓ Rebut pel servidor · {t.posts.length} publicacions
			</div>
			{t.posts.map((p) => (
				<p key={p.item}>
					{p.body}{" "}
					{p.invited !== undefined && (
						<small> · Esperant {v.teams[p.invited].name}</small>
					)}
					{p.coauthor !== undefined && (
						<small> · Amb {v.teams[p.coauthor].name}</small>
					)}
				</p>
			))}
			{main && (t.usedSlots ?? t.posts.length) < 3 && (
				<details data-app="create">
					<summary>Afegeix una secundària</summary>
					{form}
				</details>
			)}
		</>
	) : (
		form
	);
}
function Review({ v, send }: { v: View; send: Send }) {
	const queue = v.teams.flatMap((t, target) =>
		t.posts.filter((p) => p.assigned).map((p) => ({ p, t, target })),
	);
	const [sponsor, approve] = useState(false);
	const [verified, verify] = useState(false);
	const [proof, prove] = useState([false, false]);
	const [tags, setTags] = useState<Tag[]>([]);

	if (!queue.length)
		return (
			<p className="brief" tabIndex={-1} id="review-queue">
				{v.ready
					? "No tens cap peça pendent."
					: "Esperant les altres valoracions."}
			</p>
		);
	const { p, t, target } = queue[0];
	return (
		<section tabIndex={-1} id="review-queue" className="post">
			<div className="reviewBy">
				<Avatar index={t.avatar} photo={t.photo} />
				<div className="kicker">Per valorar · {queue.length}</div>
			</div>
			<h2>
				{t.name} · {t.profileName} · {p.choice}
			</h2>
			<small>{p.strategy}</small>
			{p.story && <small className="storyStamp">Història temporal</small>}
			{p.editorial === "comunicat" && (
				<small className="storyStamp">Comunicat oficial</small>
			)}
			<Player key={p.media?.id} p={p} target={target} />
			<p>{p.body}</p>
			{p.poll && (
				<ul>
					{p.poll.options.map((option) => (
						<li key={option}>{option}</li>
					))}
				</ul>
			)}
			{v.full && !p.item && (
				<>
					<small>
						{p.brief?.task} {p.brief?.reply}{" "}
						{p.brief?.partner && `Amb ${p.brief.partner}`}
					</small>
					{p.brief?.proof && (
						<label className="tick">
							<input
								type="checkbox"
								checked={verified}
								onChange={(e) => verify(e.target.checked)}
							/>
							{p.brief.proof}
						</label>
					)}
					{p.brief?.offer && <CampaignBrief offer={p.brief.offer} />}
					{p.brief?.offer && (
						<label className="tick">
							<input
								type="checkbox"
								checked={sponsor}
								onChange={(e) => approve(e.target.checked)}
							/>
							Compleix l’encàrrec i respon al dilema
						</label>
					)}
					<Proof
						creative={proof[0]}
						event={proof[1]}
						set={(a, b) => prove([a, b])}
						goal={t.missions?.[2]?.done ? undefined : t.missions?.[2]?.text}
						news={v.bulletin}
					/>
				</>
			)}
			<Tags value={tags} set={setTags} />
			<div className="grades">
				{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((grade) => (
					<button
						type="button"
						key={grade}
						onClick={() => {
							send("grade", {
								sponsor,
								verified,
								creative: proof[0],
								eventProof: proof[1],
								target,
								item: p.item,
								version: t.version,
								grade,

								tags,
							});
						}}
					>
						{grade}
					</button>
				))}
			</div>
			<small>La nota es desa quan la prems.</small>
		</section>
	);
}
function Gala({ v, send }: { v: View; send: Send }) {
	const [ids, set] = useState(v.proposed ?? []);
	if (!v.proposed)
		return (
			<>
				<p>Esperant els vots dels caps.</p>
				{v.categories?.map((p) => (
					<h2 key={p}>{p}</h2>
				))}
			</>
		);
	return (
		<>
			{v.categories?.map((p, j) => (
				<label key={p}>
					{p}
					<Shortlist list={v.nominations?.[j]} teams={v.teams} />
					<select
						value={ids[j]}
						onChange={(e) =>
							set(ids.map((x, k) => (k === j ? +e.target.value : x)))
						}
					>
						{v.nominations?.[j]?.map(({ team: i }) => (
							<option key={i} value={i}>
								{v.teams[i].name}
							</option>
						))}
					</select>
				</label>
			))}
			<button
				type="button"
				className="cta"
				onClick={() => send("award", { ids })}
			>
				Confirma els premis
			</button>
		</>
	);
}
function RoomScreen({
	v,
	send,
	offline,
	mediaEndpoint,
}: {
	v: View;
	mediaEndpoint?: string;
	send: Send;
	offline: boolean;
}) {
	const cap = v.role === "cap",
		main = v.role === "principal",
		team = v.teams[v.me],
		live = v.role === "pantalla",
		lobby = v.phase === "vestibul",
		writing = v.phase === "creacio",
		review = v.phase === "revisio",
		wall = v.phase === "mur",
		end = v.phase === "final";
	const [filter, setFilter] = useState(0);
	const channelRef = useRef<HTMLElement>(null);
	const balanceRef = useBalanceMotion(v, wall ? v.round + 1 : 0);
	useEffect(() => {
		if (
			v.phase !== "vestibul" &&
			channelRef.current &&
			channelRef.current.getBoundingClientRect().top < 0
		)
			window.scrollTo(0, 0);
	}, [v.phase]);
	const [recent, setRecent] = useState(true);
	const [myFeed, setMyFeed] = useState(false);
	const channel = (p: Team["posts"][number]) =>
		!filter ||
		(p.story
			? filter === 4 || filter === 2
			: filter === (p.media?.kind === "foto" ? 2 : p.media ? 3 : 1));
	const feed = wall && !!team;
	const visiblePosts = feed
		? v.teams.flatMap((t, k) =>
				t.posts
					.filter(
						(p) =>
							!p.hidden &&
							channel(p) &&
							(!p.story || filter === 4 || myFeed) &&
							(!myFeed ||
								k === v.me ||
								p.coauthor === v.me ||
								p.reposts.includes(v.me)),
					)
					.map((p) => ({ p, k, t })),
			)
		: [];
	const postKeys = visiblePosts.map(({ p, k }, index) => ({
		id: String(index),
		antiguitat: 0,
		popularitat:
			v.teams[k].values.find((x) => x.key === "popularitat")?.value ?? 0,
		viral: !!p.audience?.badge,
		atzar: ((v.round * 13 + k * 17 + p.item * 7) % 29) / 29,
		historia: !!p.story,
		aprovada: true,
	}));
	const timeline = recent
		? [...visiblePosts].sort(
				(a, b) =>
					(b.p.sentAt ?? 0) - (a.p.sentAt ?? 0) ||
					b.p.item - a.p.item ||
					a.k - b.k,
			)
		: mur(postKeys).map((x) => visiblePosts[Number(x.id)]);
	const pairs = v.teams.filter((t) => t.cooperation);
	useEffect(() => {
		if (!wall) {
			setFilter(0);
			setRecent(true);
			setMyFeed(false);
		}
	}, [wall]);
	const [elapsed, set] = useState(0);
	useEffect(() => {
		const start = Date.now();
		if (v.now) set(0);
		const timer = setInterval(() => set(Date.now() - start), 250);
		return () => clearInterval(timer);
	}, [v.now]);
	const left = Math.max(
		0,
		Math.ceil((v.paused || v.deadline - v.now - elapsed) / 1000),
	);
	if (live)
		return (
			<Broadcast
				v={v}
				send={send}
				now={v.now + elapsed}
				left={left}
				offline={offline}
				mediaEndpoint={mediaEndpoint}
				lobbyCode={
					lobby ? <QR url={`${location.origin}/sala#${v.code}`} /> : undefined
				}
			/>
		);
	const join = `${location.origin}/sala#${v.code}`;
	const invite = (choice: string, target?: number) =>
		send("invite", { choice, target });
	const spotlights = wall
		? v.spotlights.map((x) => (
				<Spotlight code={x.code} key={x.people.join("-")}>
					{x.refs.map((y) => (
						<blockquote key={y.team}>
							<b>
								R{y.round + 1} · {v.teams[y.team].name}
							</b>
							<p>{y.body}</p>
							<Player p={{ ...y, item: -2 }} target={y.team} />
						</blockquote>
					))}
					{x.people.map((i) => {
						const p = v.teams[i].posts.find((p) => p.item === 0);
						return p && !p.hidden ? (
							<div key={i}>
								<b>{v.teams[i].name}</b>
								<p>{p.body}</p>
								<Player p={p} target={i} />
							</div>
						) : null;
					})}
				</Spotlight>
			))
		: [];
	return (
		<section
			ref={team ? channelRef : undefined}
			className={
				cap
					? "panel wide controlRoom"
					: live
						? "panel wide live"
						: team && !lobby
							? "panel wide channelApp"
							: "panel wide"
			}
		>
			{team && !lobby ? (
				<div className="channelHead">
					<details className="profileDesk" data-app="profile">
						<summary className="channelProfile">
							<Avatar index={team.avatar} photo={team.photo} />
							<div>
								<b>{team.name}</b>
								<small>
									{team.profileName} · {main ? "Principal" : "Ajudant"}
								</small>
							</div>
						</summary>
						<div className="profileBody">
							Sala {v.code}
							{main && writing && (
								<>
									<ProfilePhoto v={v} send={send} />
									<button
										type="button"
										className="link"
										onClick={() => invite("ajudant")}
									>
										Convida ajudant · {v.devices}/5
									</button>
								</>
							)}
						</div>
					</details>
					<div className="roundChip">
						<small>
							Ronda {v.round + 1}/{v.count}
						</small>
						{writing && (
							<b className="clock">
								<Clock3 size={15} />
								{v.paused
									? "Pausa"
									: Math.floor(left / 60) +
										":" +
										String(left % 60).padStart(2, "0")}
							</b>
						)}
					</div>
				</div>
			) : (
				<div className={cap ? "staffIdentity" : "spread"}>
					<div className="kicker">
						{cap ? v.alias : `${team.name} · ${v.role}`}
					</div>
					{cap && !lobby && (
						<span>
							Ronda {v.round + 1}/{v.count}
						</span>
					)}
					<b>{v.code}</b>
				</div>
			)}
			{cap && (
				<nav className="staffNav" aria-label="Panell dels caps">
					{!lobby && (
						<a href="#marcador">
							<ChartColumn />
							Marcador
						</a>
					)}
					<a href="#controls-ronda">
						<Clock3 />
						Controls
					</a>
					{(writing || review) && (
						<a href="#review-queue">
							<Inbox />
							Cua ·{" "}
							{v.teams.reduce(
								(n, t) => n + t.posts.filter((p) => p.assigned).length,
								0,
							)}
						</a>
					)}
					{lobby && (
						<a href="#team-list">
							<UsersRound />
							Equips
						</a>
					)}
					<button type="button" onClick={() => invite("pantalla")}>
						<Radio />
						Obre el projector
					</button>
				</nav>
			)}
			{!lobby && (cap || team) && (
				<section
					className="topMetrics"
					ref={balanceRef}
					id="marcador"
					aria-label="Estadístiques de la partida"
				>
					{cap && (
						<div className="spread">
							<h2>Estadístiques dels equips</h2>
							<small>{v.teams.length} equips</small>
						</div>
					)}
					{cap ? (
						<div className="teamMetrics">
							{v.teams.map((t) => (
								<article key={t.name}>
									<div className="channelProfile">
										<Avatar index={t.avatar} photo={t.photo} />
										<div>
											<b>{t.name}</b>
											<small>{t.profileName}</small>
										</div>
									</div>
									<Stats t={t} publicOnly compact />
								</article>
							))}
						</div>
					) : (
						<Stats t={team} compact />
					)}
				</section>
			)}
			{cap && wall && (
				<div className="roundActions">
					<button type="button" className="cta" onClick={() => send("next")}>
						{v.round + 1 === v.count ? "Obre la gala" : "Ronda següent"}
					</button>
				</div>
			)}
			{cap && (
				<div id="controls-ronda" tabIndex={-1}>
					<Console v={v} send={send} now={v.now + elapsed} left={left}>
						{writing && cap && (
							<div className="roundButtons">
								<div className="tabs">
									<button
										type="button"
										onClick={() => send(v.paused ? "resume" : "pause")}
									>
										{v.paused ? "Reprèn" : "Pausa"}
									</button>
									<button
										type="button"
										disabled={!!v.paused}
										onClick={() => send("extend")}
									>
										+1 minut
									</button>
								</div>
								<button
									type="button"
									className="cta"
									disabled={!!v.paused}
									onClick={() => {
										if (
											v.teams.every((t) => t.posts.length || t.skipped) ||
											confirm("Falten equips. Tanquem igualment?")
										)
											send("close");
									}}
								>
									Tanca els enviaments
								</button>
							</div>
						)}
					</Console>
					{!lobby && writing && <MediaSetup v={v} send={send} />}
				</div>
			)}
			{v.phase === "gala" && <Developments items={v.developments} />}
			{cap && v.voices && <Studio key={v.round} v={v} send={send} />}
			{cap && !lobby && v.caps < 2 && (
				<p role="alert">
					Falta un segon cap. Convida’n un per continuar les revisions i la
					gala.
				</p>
			)}
			{v.expires - v.now < 900000 && (
				<p role="alert">La sala caduca en menys de 15 minuts.</p>
			)}
			{lobby ? (
				<>
					<h1>Sala d’espera</h1>
					{cap && (
						<p>
							Comparteix el codi amb els equips i convida un segon cap per
							començar.
						</p>
					)}
					<p>
						{v.teams.length} equips · {v.caps} caps connectats · {v.count}{" "}
						rondes
					</p>
					{(cap || live) && (
						<div className="join">
							<QR url={join} />
							<div>
								<small>Codi de sala</small>
								<strong>{v.code}</strong>
								<small>{location.host}/sala</small>
							</div>
						</div>
					)}
					{main && (
						<>
							<div className="channelProfile" data-app="profile" tabIndex={-1}>
								<Avatar index={team.avatar} photo={team.photo} />
								<div>
									<b>{team.name}</b>
									<small>{team.profileName}</small>
								</div>
							</div>
							<p>
								El cap iniciarà la partida. Guanya l’equip que completa més
								missions.
							</p>
							<details>
								<summary>Canvia el nom, l’avatar o l’especialització</summary>
								<Lobby send={send} v={v} />
								<ProfilePhoto v={v} send={send} />
							</details>
						</>
					)}
					{cap && (
						<>
							<MediaSetup v={v} send={send} />
							<button
								type="button"
								className="cta"
								disabled={v.caps < 2 || v.teams.length < 2}
								onClick={() => send("start")}
							>
								Comença la partida
							</button>
							<small>Calen dos equips i dos caps connectats.</small>
						</>
					)}
				</>
			) : (
				<>
					{team && (
						<ChannelNav key={v.code + v.phase + v.round + team.name} v={v} />
					)}
					{writing || (review && cap) ? (
						<article className="dispatch" data-app="news">
							<div className="dispatchArt">
								<span>
									Arrels Notícies <BadgeCheck size={16} />
								</span>
								<Serra />
							</div>
							<div className="dispatchCopy">
								<h1>{v.title}</h1>
								<p>{v.summary}</p>
								<div className="challenge">
									<PenLine size={17} />
									<strong>{v.challenge}</strong>
								</div>
							</div>
						</article>
					) : (
						<div className={feed ? "feedHeading" : undefined}>
							<h1 tabIndex={-1} data-app={writing ? "news" : undefined}>
								{writing
									? v.title
									: wall && !live
										? "Arrels Social"
										: phases[v.phase]}
							</h1>
						</div>
					)}
					{team && review && (
						<section className="roundHandoff" aria-label="Pas següent">
							<strong>
								{team.uploading
									? "L’adjunt s’està enviant"
									: team.skipped
										? "Heu descansat aquesta ronda"
										: team.posts.length
											? "Publicació rebuda"
											: "Enviaments tancats"}
							</strong>
							<p>
								Els caps estan valorant les peces. Quan acaben, el mur s’obre
								sol.
							</p>
						</section>
					)}
					{wall && !feed && (
						<>
							<small>
								Previsió fins que es tanqui el mur. Les reaccions dels equips
								poden canviar el resultat.
							</small>
							<Debate text={v.debate} />
						</>
					)}
					{wall && !feed && spotlights}
					{wall && !live && !feed && (
						<div className="channels">
							{[
								"Per a tu",
								"ArrelsX",
								"ArrelsGram",
								"ArrelsTok",
								"Històries",
							].map((x, j) => (
								<button
									type="button"
									key={x}
									aria-pressed={filter === j}
									onClick={() => setFilter(j)}
								>
									{x}
								</button>
							))}
						</div>
					)}
					{wall && !feed && !filter && <Thread v={v} send={send} />}
					{(writing || (review && cap)) && (
						<>
							<Bulletin news={v.bulletin} />
							<Developments items={v.developments} />
						</>
					)}
					{wall &&
						!feed &&
						v.report?.map((x, k) => <small key={x + String(k)}>{x}</small>)}
					{main &&
						writing &&
						v.coauthorOffers.map((offer) => (
							<section
								className="sharedOffer"
								key={`${offer.target}-${offer.item}`}
							>
								<h3>
									{v.teams[offer.target].name} us convida a compartir una
									publicació
								</h3>
								<p>{offer.body}</p>
								<Player p={offer} target={offer.target} />
								<button
									type="button"
									className="link"
									disabled={
										!team.posts.length ||
										(team.usedSlots ?? 0) >= 3 ||
										!!team.skipped ||
										!!team.uploading ||
										!!v.box?.task
									}
									onClick={() =>
										send("coauthorReply", {
											target: offer.target,
											item: offer.item,
											version: offer.version,
											accept: true,
										})
									}
								>
									Accepta la coautoria
								</button>
								<button
									type="button"
									className="link"
									onClick={() =>
										send("coauthorReply", {
											target: offer.target,
											item: offer.item,
											version: offer.version,
											accept: false,
										})
									}
								>
									Declina
								</button>
								<small>
									Cal una principal publicada i una plaça secundària lliure.
								</small>
							</section>
						))}
					{main &&
						writing &&
						v.jointPosts.map((item) => (
							<p key={`${item.target}-${item.item}`} className="sharedOffer">
								Coautoria amb <b>{item.name}</b> · {item.body}
							</p>
						))}
					{team?.notice && <p role="status">{team.notice}</p>}
					{team && (writing || team.uploading) && (
						<Editor
							key={`${v.round}-${team.posts.length}-${team.version}`}
							v={v}
							send={send}
						/>
					)}
					{writing && cap && v.gifts && (
						<Give
							key={v.round}
							data={v.gifts}
							teams={v.teams}
							count={v.count}
							locked={v.teams.map((x) => !!x.posts.length || !!x.skipped)}
							send={(gift) => send("grant", { gift })}
							remove={(item) => send("withdraw", { item })}
						/>
					)}
					{cap && (writing || review) && (
						<Review
							key={
								v.teams.flatMap((t) =>
									t.posts
										.filter((p) => p.assigned)
										.map((p) => [t.name, t.version, p.item].join("-")),
								)[0]
							}
							v={v}
							send={send}
						/>
					)}
					{cap && !!v.transfers && (
						<p role="status">
							Adjunt pendent de confirmació · {v.transfers}. La resolució
							esperarà fins a 30 segons després del tancament.
						</p>
					)}
					{review && cap && pairs.length > 0 && (
						<p className="brief">
							{pairs.filter((t) => t.cooperation?.checked).length} de{" "}
							{pairs.length} objectius acreditats. Reviseu les dues peces a la
							fitxa de cada equip. Només comptaran els objectius marcats.
						</p>
					)}
					{review && cap && (
						<>
							<small>
								{v.full
									? "Resoldre confirma les missions verificables amb una mitjana de 5 o més."
									: "Reviseu les missions de cada equip abans de resoldre."}
							</small>
							<button
								type="button"
								className="cta"
								disabled={!v.ready}
								onClick={() => send("resolve")}
							>
								Resol la ronda
							</button>
						</>
					)}
					{cap && v.phase === "gala" && (
						<p>
							Vots rebuts · {v.juryCount} · Calen almenys dos caps i el vot dels
							caps connectats.
						</p>
					)}
					{cap &&
						v.awaiting?.map((k) => (
							<div key={k}>
								<p>Falta el vot de {v.teams[k].name}.</p>
								{!v.teams[k].online && (
									<button
										type="button"
										className="link"
										onClick={() => {
											if (
												confirm(
													"El principal està desconnectat. Podeu vincular un altre mòbil. Confirmeu l’abstenció definitiva de " +
														v.teams[k].name +
														"?",
												)
											)
												send("abstain", { target: k });
										}}
									>
										Registra l’abstenció de {v.teams[k].name}
									</button>
								)}
							</div>
						))}
					{v.phase === "gala" && <Gala v={v} send={send} />}
					{v.phase === "vot" &&
						(v.vote ? (
							v.vote.map((k) => (
								<button
									type="button"
									key={k}
									className="option"
									onClick={() => send("vote", { target: k })}
								>
									Vota {v.teams[k].name}
								</button>
							))
						) : (
							<p>Esperem la votació dels altres equips.</p>
						))}
					{end && (
						<>
							<div className="brief">
								<Trophy /> {v.winners.map((k) => v.teams[k].name).join(" i ")} ·
								Victòria!
							</div>
							{v.categories?.map((p, j) => (
								<p key={p}>
									{p} · <b>{v.teams[v.awards?.[j] ?? 0].name}</b>
								</p>
							))}
						</>
					)}
				</>
			)}

			{(cap || (main && lobby)) && (
				<div className="tools">
					{cap ? (
						<button
							type="button"
							className="link"
							onClick={() => invite("cap")}
						>
							Convida un cap
						</button>
					) : (
						<button
							type="button"
							className="link"
							onClick={() => invite("ajudant")}
						>
							Convida ajudant · {v.devices}/5
						</button>
					)}
				</div>
			)}
			{feed && (
				<div className="feed" id="mur-publicacions" tabIndex={-1}>
					<CampaignBalance result={v.campaignResult} />
					<nav className="feedNav" aria-label="Seccions d’Arrels Social">
						<button
							type="button"
							aria-pressed={!myFeed && filter !== 4}
							onClick={() => {
								setMyFeed(false);
								setFilter(0);
							}}
						>
							Inici
						</button>
						<button
							type="button"
							aria-pressed={myFeed}
							onClick={() => {
								setMyFeed(!myFeed);
								setFilter(0);
							}}
						>
							El meu canal
						</button>
						{v.teams.some((t) => t.posts.some((p) => p.story && !p.hidden)) && (
							<button
								type="button"
								aria-pressed={filter === 4}
								onClick={() => {
									setMyFeed(false);
									setFilter(filter === 4 ? 0 : 4);
								}}
							>
								Històries
							</button>
						)}
					</nav>
					{filter !== 4 && !myFeed && (
						<details className="feedFilters">
							<summary>
								Filtres i ordre{filter > 0 ? " · Filtre actiu" : ""}
							</summary>
							<div className="channels">
								{["Tot", "ArrelsX", "ArrelsGram", "ArrelsTok"].map(
									(name, j) => (
										<button
											type="button"
											key={name}
											aria-pressed={filter === j}
											onClick={() => setFilter(j)}
										>
											{name}
										</button>
									),
								)}
							</div>
							<div className="channels">
								<button
									type="button"
									aria-pressed={recent}
									onClick={() => setRecent(true)}
								>
									Més recents
								</button>
								<button
									type="button"
									aria-pressed={!recent}
									onClick={() => setRecent(false)}
								>
									Per a tu
								</button>
							</div>
						</details>
					)}
					{!timeline.length && (
						<p className="feedEmpty">
							{myFeed
								? "Les peces que publiqueu o compartiu apareixeran aquí."
								: filter
									? "Encara no hi ha publicacions en aquesta secció."
									: "Encara no hi ha publicacions dels equips en aquesta ronda."}
						</p>
					)}
					{timeline.map(({ t, k, p }) => (
						<Card
							key={`${v.round}-${t.name}-${p.item}`}
							v={v}
							target={k}
							p={p}
							send={send}
						/>
					))}
					{!filter && !myFeed && <Thread v={v} send={send} />}
					<Directory v={v} />
					<details>
						<summary>Classificació i canvis de la ronda</summary>
						<p>El marcador es consolida quan es tanca el mur.</p>
						{v.report?.map((x, k) => (
							<p key={x + String(k)}>{x}</p>
						))}
						{v.teams.map((t) => (
							<article key={t.name}>
								<b>{t.name}</b>
								<Stats t={t} publicOnly />
								{t.impact && <p>{t.impact}</p>}
								<Why lines={t.explanations} />
							</article>
						))}
					</details>
					{(v.debate || v.spotlights.length > 0) && (
						<details>
							<summary>Pregunta de debat i moments destacats</summary>
							<Debate text={v.debate} />
							{spotlights}
						</details>
					)}
				</div>
			)}
			{(cap || live || lobby || end) && (
				<div className="teams" id="team-list" tabIndex={-1}>
					{v.teams.map((t, k) => (
						<article key={t.name}>
							<div className="spread">
								<b>{t.name}</b>
								<small>
									{t.profileName}
									{t.online === false ? " · Sense connexió" : ""}
								</small>
							</div>
							{cap && t.photo && (
								<button
									className="link danger"
									type="button"
									onClick={() => send("clearPhoto", { target: k })}
								>
									Retira la foto de {t.name}
								</button>
							)}
							{!lobby && <Stats t={t} />}
							{end && <b>{t.done}/5 missions</b>}
							{wall && t.impact && <p>{t.impact}</p>}
							{wall && cap && <Why lines={t.explanations} />}
							{cap && (writing || review) && (
								<>
									<small>
										{t.skipped
											? "Ha passat"
											: t.posts.length
												? t.posts.map((p) => `${p.ratings}/2 notes`).join(" · ")
												: "Sense resposta"}
									</small>
									{t.notice && <small>{t.notice}</small>}
									{t.cooperation && (
										<div className="brief">
											<b>
												Missió de {t.name} amb{" "}
												{v.teams[t.cooperation.partner].name}
											</b>
											<p>{t.cooperation.goal}</p>
											{[k, t.cooperation.partner].map((n) => {
												const post = v.teams[n].posts[0];
												return (
													<div key={n}>
														<b>{v.teams[n].name}</b>
														<p>{post.body}</p>
														<Player p={post} target={n} />
													</div>
												);
											})}
											<label className="tick">
												<input
													type="checkbox"
													checked={t.cooperation.checked}
													onChange={(e) =>
														send("cooperation", {
															target: k,
															version: t.version,
															partnerVersion: t.cooperation?.version,
															accept: e.target.checked,
														})
													}
												/>
												Objectiu de {t.name} acreditat
											</label>
										</div>
									)}
									{t.posts.map(
										(p) =>
											p.myGrade !== undefined && (
												<details key={p.item}>
													<summary>
														Corregeix la teva nota · Peça {p.item + 1} ·{" "}
														{p.myGrade}/10
													</summary>
													<label>
														Nova nota
														<select
															value={p.myGrade}
															onChange={(e) =>
																send("correct", {
																	target: k,
																	item: p.item,
																	version: t.version,
																	previous: p.myGrade,
																	grade: Number(e.target.value),
																})
															}
														>
															{Array.from({ length: 10 }, (_, i) => i + 1).map(
																(n) => (
																	<option key={n}>{n}</option>
																),
															)}
														</select>
													</label>
												</details>
											),
									)}
									{!v.full && !!t.posts.length && (
										<details>
											<summary>
												Valida missions ·{" "}
												{v.teams[k].missions?.filter((a) => a.selected).length}
												/2
											</summary>
											{t.missions?.map((a, j) => (
												<label className="tick" key={a.text}>
													<input
														type="checkbox"
														checked={a.done || a.selected}
														disabled={
															a.done ||
															(!a.selected &&
																t.missions?.filter((x) => x.selected).length ===
																	2)
														}
														onChange={() =>
															send("missions", {
																target: k,
																version: t.version,
																ids: t.missions?.flatMap((x, b) =>
																	(b === j ? !x.selected : x.selected)
																		? [b]
																		: [],
																),
															})
														}
													/>
													{a.text}
												</label>
											))}
										</details>
									)}
									{writing &&
										!t.uploading &&
										!v.paused &&
										(t.replacing !== undefined ? (
											<small>
												Es pot substituir la peça {t.replacing + 1}. L’original
												continua vigent.
											</small>
										) : (
											t.posts
												.filter((p) => !p.hidden && p.coauthor === undefined)
												.map((p) => (
													<button
														type="button"
														className="link"
														key={p.item}
														onClick={() =>
															send("reopenPiece", {
																target: k,
																item: p.item,
																version: t.version,
															})
														}
													>
														Reobre només la peça {p.item + 1}
													</button>
												))
										))}
									{writing &&
										!t.uploading &&
										(!!t.posts.length || t.skipped) && (
											<button
												type="button"
												className="link"
												onClick={() => {
													if (
														confirm(
															"S’arxivaran els textos i es reiniciaran les notes. Continuem?",
														)
													)
														send("reopen", { target: k, version: t.version });
												}}
											>
												Reobre el torn
											</button>
										)}
								</>
							)}
							{(wall || (cap && !end)) &&
								t.posts
									.filter((p) => !wall || channel(p))
									.map((p) => (
										<Card
											key={`${v.round}-${t.name}-${p.item}-${t.version}`}
											v={v}
											target={k}
											p={p}
											send={send}
										/>
									))}
							{cap && lobby && (
								<button
									type="button"
									className="link danger"
									onClick={() => {
										if (confirm(`Retirem l’equip ${t.name} de la sala?`))
											send("remove", { target: k, name: t.name });
									}}
								>
									Retira l’equip
								</button>
							)}
							{cap && (
								<button
									type="button"
									className="link"
									onClick={() => invite("principal", k)}
								>
									Vincula un mòbil nou
								</button>
							)}
						</article>
					))}
				</div>
			)}
			{cap && (
				<button
					type="button"
					className="link centered danger"
					onClick={() => {
						if (confirm("Esborrar tota la sala, les sessions i els resultats?"))
							send("erase");
					}}
				>
					Tanca i esborra
				</button>
			)}
		</section>
	);
}
export default function Network() {
	const [watching, watch] = useState(false);
	const [cleanup, reportCleanup] = useState("");
	const [v, set] = useState<View | null>(null),
		[loaded, load] = useState(false),
		[error, fail] = useState(""),
		[offline, disconnect] = useState(false),
		[busy, wait] = useState(false),
		[url, show] = useState(""),
		[projectionInvite, setProjectionInvite] = useState(false);
	const projectorEndpoint = "/api/sala?projector=1";
	const inProjection = () =>
		new URLSearchParams(location.search).get("projector") === "1";
	const projected = loaded && inProjection();
	const shop = loaded ? new URLSearchParams(location.search) : undefined;
	const shopping = shop?.get("shop") === "1";
	const attemptedInvite = useRef(false);
	const state = useRef<View | null>(null),
		lock = useRef(false),
		seq = useRef(0),
		dialog = useRef<HTMLDialogElement>(null);
	async function send(op: string, fields: Partial<Cmd> = {}) {
		const sync = op === "sync",
			projector = inProjection();
		if (lock.current || (!loaded && !sync && !(projector && op === "enter")))
			return false;
		if (!sync) {
			lock.current = true;
			wait(true);
			fail("");
		}
		const n = ++seq.current,
			prev = state.current;
		try {
			const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join(
				"-",
			);
			const request = () =>
				fetch(projector ? projectorEndpoint : "/api/sala", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						op,
						id,
						epoch: prev?.epoch,
						round: prev?.round,
						code: prev?.code,
						...fields,
					}),
					signal: AbortSignal.timeout(10000),
				});
			const res = await request().catch(async (err) => {
				if (
					!prev ||
					sync ||
					["erase", "invite", "create", "join", "enter"].includes(op)
				)
					throw err;
				return request();
			});
			const data = await res.json();
			if (seq.current !== n) return false;
			disconnect(false);
			if (data.error) {
				if (projector && op === "enter") load(true);
				fail(data.error);
				return false;
			}
			const next: View | null = data.room;
			if (op === "erase")
				reportCleanup(
					data.cleaned
						? "Sala esborrada. Eliminació dels fitxers verificada."
						: "Sala tancada. Esborrament pendent de verificació. El servidor reintentarà la neteja.",
				);
			else if (next) reportCleanup("");
			if (prev?.phase !== next?.phase || prev?.round !== next?.round)
				window.scrollTo(0, 0);
			if (
				!next ||
				(prev &&
					(next.round !== prev.round ||
						next.teams[next.me]?.posts.length !==
							prev.teams[prev.me]?.posts.length)) ||
				op === "skip" ||
				op === "replace" ||
				op === "keep"
			)
				try {
					sessionStorage.removeItem(draftKey(prev));
				} catch {}
			if (!next) {
				dialog.current?.close();
				show("");
			}
			if (next && location.hash && (op === "enter" || op === "join"))
				history.replaceState(null, "", location.pathname + location.search);
			state.current = next;
			set(next);
			load(true);
			if (data.invite) {
				const screen = fields.choice === "pantalla";
				setProjectionInvite(screen);
				show(
					`${location.origin}/sala${screen ? "?projector=1" : ""}#${next?.code}.${data.invite}`,
				);
				dialog.current?.showModal();
			}
			return true;
		} catch {
			if (n === seq.current) disconnect(true);
			return false;
		} finally {
			if (!sync) {
				lock.current = false;
				wait(false);
			}
		}
	}
	const syncRef = useRef<() => Promise<boolean>>(async () => false);
	syncRef.current = () => {
		const [code, ticket] = location.hash.slice(1).split(".");
		if (inProjection() && ticket && !attemptedInvite.current) {
			attemptedInvite.current = true;
			return send("enter", { code, ticket });
		}
		return send("sync");
	};
	useEffect(() => {
		let pending = false;
		const sync = async () => {
			if (pending) return;
			pending = true;
			try {
				await syncRef.current();
			} finally {
				pending = false;
			}
		};
		sync();
		const timer = setInterval(sync, v?.role === "pantalla" ? 750 : 2000);
		window.addEventListener("online", sync);
		window.addEventListener("focus", sync);
		return () => {
			clearInterval(timer);
			window.removeEventListener("focus", sync);
			window.removeEventListener("online", sync);
		};
	}, [v?.role]);
	return (
		<div
			className={
				v &&
				(v.role === "principal" || v.role === "ajudant") &&
				v.phase !== "vestibul" &&
				!shopping
					? "network participant"
					: v?.role === "cap"
						? "network staffApp"
						: "network"
			}
		>
			<header>
				<a className="brand" href="/">
					<UsersRound />{" "}
					{v &&
					(v.role === "principal" || v.role === "ajudant") &&
					v.phase !== "vestibul"
						? "Arrels Social"
						: v?.role === "cap"
							? "Arrels · Caps"
							: "Arrels OS"}
				</a>
				<button
					type="button"
					className="smallbtn"
					aria-label="Actualitza"
					onClick={() => syncRef.current()}
				>
					<RefreshCw size={18} />
				</button>
			</header>
			{v?.practiceRoles && !shopping && <TestRoleBar roles={v.practiceRoles} />}
			{offline ? (
				<p role="alert">
					Sense connexió · Comprova el rebut quan torni la xarxa.
				</p>
			) : error ? (
				<p role="alert">
					{error}{" "}
					<button type="button" onClick={() => fail("")}>
						Entesos
					</button>
				</p>
			) : (
				busy && <p role="status">Pendent de confirmació…</p>
			)}
			<main>
				{cleanup && <p role="status">{cleanup}</p>}
				<fieldset disabled={busy || offline}>
					{!loaded ? (
						<p>Connectant amb Arrels…</p>
					) : shopping ? (
						<ShopScreen
							v={v}
							send={send}
							room={shop.get("room")}
							team={shop.get("team")}
						/>
					) : v ? (
						<RoomScreen
							v={v}
							send={send}
							offline={offline}
							mediaEndpoint={projected ? projectorEndpoint : undefined}
						/>
					) : projected ? (
						<section className="panel">
							<h1>ArrelsLive</h1>
							<p>
								Obre una invitació nova des de «Obre el projector» al panell
								d’un cap.
							</p>
						</section>
					) : (
						<Lobby v={null} send={send} />
					)}
				</fieldset>
			</main>
			{!shopping && v?.role === "principal" && v.box && (
				<dialog
					className="gameWindow"
					id="arrels-shop"
					aria-labelledby="shop-title"
					key={`${v.code}:${v.me}:${v.round}`}
				>
					<div className="windowBar">
						<h2 id="shop-title">Botiga Arrels</h2>
						<button
							type="button"
							onClick={(e) => e.currentTarget.closest("dialog")?.close()}
						>
							Tanca
						</button>
					</div>
					{(offline || error) && (
						<p role="alert">{offline ? "Sense connexió" : error}</p>
					)}
					<fieldset disabled={busy || offline}>
						<ShopScreen
							embedded
							v={v}
							send={send}
							room={v.code}
							team={String(v.me)}
						/>
					</fieldset>
				</dialog>
			)}
			<dialog
				ref={dialog}
				className={watching ? "gameWindow liveWindow" : undefined}
				aria-label={watching ? "ArrelsLive" : "Invitació privada"}
				onClose={() => {
					show("");
					watch(false);
				}}
			>
				{watching && url ? (
					<>
						<div className="windowBar">
							<h2>ArrelsLive</h2>
							<button type="button" onClick={() => dialog.current?.close()}>
								Tanca
							</button>
						</div>
						<iframe title="Projector ArrelsLive" src={url} allowFullScreen />
					</>
				) : (
					<div className="inside">
						<h2>Invitació privada</h2>
						<p>Un sol ús · 2 minuts. Mostra-la només a la persona indicada.</p>
						{url && (
							<>
								<QR url={url} />
								{projectionInvite && (
									<button
										type="button"
										className="projectionLink"
										onClick={() => watch(true)}
									>
										Mostra ArrelsLive aquí
									</button>
								)}
								<input
									aria-label="Enllaç privat"
									readOnly
									value={url}
									onFocus={(e) => e.target.select()}
								/>
							</>
						)}
						<button
							type="button"
							className="cta"
							onClick={() => dialog.current?.close()}
						>
							Tanca
						</button>
					</div>
				)}
			</dialog>
		</div>
	);
}
