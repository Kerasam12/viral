"use client";
import {
	Desktop,
	Dock,
	Practice,
	Landscape,
	Metrics,
	WrittenFormat,
} from "./arrels";

import {
	ArrowLeft,
	ArrowRight,
	Bitcoin,
	Check,
	CircleHelp,
	Clock3,
	Drama,
	Dumbbell,
	Gamepad2,
	Ghost,
	LockKeyhole,
	Megaphone,
	MicVocal,
	Minus,
	Pause,
	Play,
	Plus,
	RefreshCw,
	Repeat2,
	ShieldCheck,
	Smartphone,
	Target,
	TentTree,
	Trash2,
	Trophy,
	UsersRound,
	Utensils,
	Volume2,
	VolumeX,
	X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Tag } from "./../game/etiquetes";
import {
	type Action,
	advance,
	choices,
	createGame,
	current,
	type Game,
	keys,
	labels,
	leaders,
	option,
	perfils,
	standings,
	type Team,
	unlocked,
} from "../game/partida";
import { message, nominees, questions, reasons } from "../game/public";
import {
	activate,
	admin,
	answer,
	defaults,
	grant,
	highlights,
	personal,
	withdraw,
} from "../game/regals";
import { updates } from "../game/seguiments";
import {
	bulletin,
	buy,
	decline,
	evidence,
	hints,
	mailbox,
	pair,
	validPlan,
} from "../game/sencera";
import { profiles as accounts, script } from "../game/veus";
import { Tags } from "./etiquetes";
import { Audience, Debate, Shortlist, Why } from "./feedback";
import { Advanced, Bag, Give, Spotlight, validSettings } from "./regals";
import {
	CampaignBalance,
	CampaignBrief,
	SponsorHint,
	Bulletin,
	Developments,
	Proof,
	Tools,
} from "./season";
import { Voice } from "./veus";

const storage = "viral:partida-local:1";
const icons = [
	Gamepad2,
	Drama,
	Megaphone,
	Dumbbell,
	Utensils,
	Bitcoin,
	MicVocal,
	TentTree,
	Ghost,
];
const names = [
	"Espurnes",
	"Trons",
	"Flaixos",
	"Llamps",
	"Onades",
	"Cims",
	"Boira",
	"Estels",
	"Batecs",
];
const categories = ["El més polèmic", "El més ric", "Influencer de l’any"];
const fmt = (n: number) =>
	n.toLocaleString("ca-ES", { maximumFractionDigits: 2 });
function Badge({ id }: { id: number }) {
	const Icon = icons[id];
	return (
		<span className={`badge b${id}`}>
			<Icon size={23} />
		</span>
	);
}
function CTA({
	children,
	click,
	disabled = false,
}: {
	children: React.ReactNode;
	click: () => void;
	disabled?: boolean;
}) {
	return (
		<button type="button" className="cta" disabled={disabled} onClick={click}>
			{children}
			<ArrowRight size={22} strokeWidth={2.6} />
		</button>
	);
}
function Counter({
	label,
	value,
	min,
	max,
	set,
	icon,
}: {
	label: string;
	value: number;
	min: number;
	max: number;
	set: (n: number) => void;
	icon: React.ReactNode;
}) {
	return (
		<div className="counter">
			<span>
				{icon}
				{label}
			</span>
			<div>
				<button
					type="button"
					aria-label={`Menys ${label}`}
					disabled={value <= min}
					onClick={() => set(value - 1)}
				>
					<Minus size={19} />
				</button>
				<strong>{value}</strong>
				<button
					type="button"
					aria-label={`Més ${label}`}
					disabled={value >= max}
					onClick={() => set(value + 1)}
				>
					<Plus size={19} />
				</button>
			</div>
		</div>
	);
}
function Intro({ start }: { start: (g: Game) => void }) {
	const [config, configure] = useState(defaults);
	const [edit, setEdit] = useState(false),
		[count, setCount] = useState(3),
		[rounds, setRounds] = useState(2);
	const [entries, setEntries] = useState(
		names.map((name, profile) => ({ name, profile })),
	);
	const list = entries.slice(0, count);
	const valid =
		list.every((t) => t.name.trim()) &&
		new Set(list.map((t) => t.name.trim().toLowerCase())).size === count;
	if (edit)
		return (
			<section className="panel wide">
				<button type="button" className="link" onClick={() => setEdit(false)}>
					<ArrowLeft size={17} /> Enrere
				</button>
				<h1>Els vostres canals</h1>
				<p>Trieu un nom inventat i un perfil diferent per equip.</p>
				{list.map((t, i) => (
					<div className="teamrow" key={names[i]}>
						<Badge id={t.profile} />
						<input
							aria-label={`Nom de l’equip ${i + 1}`}
							maxLength={22}
							value={t.name}
							onChange={(e) =>
								setEntries(
									entries.map((x, k) =>
										k === i ? { ...x, name: e.target.value } : x,
									),
								)
							}
						/>
						<select
							aria-label={`Perfil de l’equip ${i + 1}`}
							value={t.profile}
							onChange={(e) => {
								const id = Number(e.target.value);
								setEntries(
									entries.map((x, k) =>
										k === i
											? { ...x, profile: id }
											: x.profile === id
												? { ...x, profile: t.profile }
												: x,
									),
								);
							}}
						>
							{perfils.map((x, k) => (
								<option key={x.id} value={k}>
									{x.especialitzacio}
								</option>
							))}
						</select>
					</div>
				))}
				<p className="hint">
					{valid
						? "Si trieu un perfil ocupat, els dos equips intercanvien els perfils."
						: "Cal un nom diferent per a cada equip."}
				</p>
				<CTA
					disabled={!valid}
					click={() =>
						start(
							createGame(
								list.map((t) => ({ ...t, name: t.name.trim() })),
								rounds,
								Math.random,
								rounds >= 5,
								config,
							),
						)
					}
				>
					Comença la partida
				</CTA>
			</section>
		);
	return (
		<div className="welcome">
			<div role="img" className="poster" aria-label="VIRAL!">
				<div className="word" aria-hidden="true">
					VIRAL!
				</div>
				<div className="art" />
			</div>
			<section className="panel setup">
				<div className="kicker">
					<span /> PARTIDA LOCAL
				</div>
				<h1>Nova partida</h1>
				<p>
					Sou influencers. Responeu a les polèmiques i completeu més missions
					que els rivals.
				</p>
				<Practice />
				<div className="settings">
					<Counter
						label="Equips"
						value={count}
						min={2}
						max={9}
						set={setCount}
						icon={<UsersRound />}
					/>
					<Counter
						label="Rondes"
						value={rounds}
						min={2}
						max={8}
						set={setRounds}
						icon={<Repeat2 />}
					/>
				</div>
				<small>2–4 rondes · demostració. 5–8 rondes · partida sencera.</small>
				{rounds >= 5 && <Advanced value={config} set={configure} />}
				<CTA
					disabled={rounds >= 5 && !validSettings(config)}
					click={() => setEdit(true)}
				>
					Prepara els equips
				</CTA>
				{typeof window !== "undefined" &&
					window.location.protocol !== "file:" && (
						<a
							className="link centered"
							style={{ justifyContent: "center" }}
							href="/sala"
						>
							Juga en xarxa →
						</a>
					)}
				<div className="hint device">
					<Smartphone size={17} /> Un sol dispositiu per a tothom
				</div>
			</section>
		</div>
	);
}
function Stats({
	team,
	before,
	privateView = false,
	compact = false,
}: {
	team: Team;
	before?: Team["stats"];
	privateView?: boolean;
	compact?: boolean;
}) {
	return (
		<Metrics
			compact={compact}
			labels={labels}
			values={keys.slice(0, privateView ? 8 : 5).map((key) => ({
				key,
				value: team.stats[key],
				diff: before ? team.stats[key] - before[key] : 0,
			}))}
		/>
	);
}

function Timer({ round, seconds }: { round: number; seconds: number }) {
	const key = `${storage}-time`;
	const [remaining, setRemaining] = useState(seconds),
		[running, setRunning] = useState(false);
	const end = useRef(0);
	useEffect(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(key) || "null");
			if (saved?.round === round) {
				end.current = saved.end;
				setRemaining(
					saved.end
						? Math.max(0, Math.ceil((saved.end - Date.now()) / 1000))
						: saved.remaining,
				);
				setRunning(saved.end > Date.now());
			}
		} catch {}
	}, [round, key]);
	useEffect(() => {
		if (!running) return;
		const id = setInterval(() => {
			const n = Math.max(0, Math.ceil((end.current - Date.now()) / 1000));
			setRemaining(n);
			if (!n) setRunning(false);
		}, 250);
		return () => clearInterval(id);
	}, [running]);
	function change(reset = false) {
		end.current = running || reset ? 0 : Date.now() + remaining * 1000;
		setRunning(!running && !reset);
		if (reset) setRemaining(seconds);
		try {
			localStorage.setItem(
				key,
				JSON.stringify({
					round,
					end: end.current,
					remaining: reset ? seconds : remaining,
				}),
			);
		} catch {}
	}
	return (
		<div className="timer">
			<Clock3 size={16} />
			{String(Math.floor(remaining / 60)).padStart(2, "0")}:
			{String(remaining % 60).padStart(2, "0")}
			<button
				type="button"
				className="link"
				onClick={() => change()}
				disabled={!remaining}
			>
				{running ? <Pause size={16} /> : <Play size={16} />}{" "}
				{running
					? "Pausa"
					: remaining === seconds
						? "Inicia el temps"
						: remaining
							? "Reprèn"
							: "Temps esgotat"}
			</button>
			<button
				type="button"
				className="link"
				aria-label="Reinicia el temps"
				onClick={() => change(true)}
			>
				<RefreshCw size={15} />
			</button>
		</div>
	);
}
function Turn({
	g,
	go,
	patch,
}: {
	g: Game;
	go: (a: Action) => void;
	patch: (g: Game) => void;
}) {
	const [skip, setSkip] = useState(false),
		[earned, setEarned] = useState<number[]>([]);
	const [sponsor, approve] = useState(false);
	const [verified, verify] = useState(false);
	const [proof, prove] = useState([false, false]);
	const box = g.season && g.index >= 0 ? mailbox(g, g.index) : undefined;
	const channel = g.season?.channels[g.index];
	const selectedOffer = box?.offers.find((o) => o.id === channel?.plan.offer);
	const [tags, setTags] = useState<Tag[]>([]);
	const [awards, setAwards] = useState(() =>
		g.phase === "gala" ? nominees(g).map((x) => x[0].team) : [],
	);
	const t = g.teams[g.index],
		c = current(g),
		p = g.posts[g.index],
		r = g.history[g.round];
	const info = t && perfils[t.profile];
	const head = t && (
		<div className="who">
			<Badge id={t.profile} />
			<div>
				<b>{t.name}</b>
				<small>{info.especialitzacio}</small>
			</div>
		</div>
	);
	const round = (
		<div className="kicker">
			Ronda {g.round + 1} de {g.deck.length}
		</div>
	);
	const missions = t && info.missions.slice(0, unlocked(g));
	const missionList = t && (
		<details data-app="missions">
			<summary>
				<Target size={18} /> Missions · {t.done.length}/5
			</summary>
			{missions.map((m, i) => (
				<p key={m.id} className={t.done.includes(i) ? "done" : ""}>
					{t.done.includes(i) ? "✓ " : ""}
					{m.objectiu}
				</p>
			))}
			{missions.length < 5 && (
				<small>Les altres missions es revelaran més endavant.</small>
			)}
		</details>
	);
	const manage = admin(g),
		inventory = personal(g, g.index);
	const editGame = (fn: (n: Game) => boolean) => {
		const n = structuredClone(g);
		if (!fn(n)) {
			alert(
				"Acció no disponible. Revisa la ronda, el destinatari i els límits.",
			);
			return false;
		}
		patch(n);
		return true;
	};
	const next = (type: Action["type"]) => () => go({ type });
	if (g.phase === "handoff" || g.phase === "judgeGate") {
		const team = g.phase === "handoff";
		return (
			<section className="panel center">
				<div className="seal">{team ? <Smartphone /> : <ShieldCheck />}</div>
				{round}
				<h1>{team ? `Torn de ${t.name}` : `Torn del cap ${g.judge + 1}`}</h1>
				<p>
					{team
						? "Passeu el dispositiu a aquest equip. Només vosaltres heu de veure la vostra tria."
						: "Passeu el dispositiu a " +
							(g.judge ? "l’altre cap." : "un dels dos caps.") +
							" Valoreu cada publicació de l’1 al 10 en privat."}
				</p>
				{team && g.index === 0 && manage && (
					<Give
						data={manage}
						teams={g.teams}
						count={g.deck.length}
						send={async (x) => editGame((n) => grant(n, x, "Cap local"))}
						remove={(id) => editGame((n) => withdraw(n, id, "Cap local"))}
					/>
				)}
				<CTA click={next("begin")}>
					{team ? "Som a punt" : "Comença la revisió"}
				</CTA>
			</section>
		);
	}
	if (g.phase === "write" && box?.pause)
		return (
			<section className="panel">
				<h1>{t.name}</h1>
				<p>{box.task}</p>
				<CTA click={next("skip")}>Passa el dispositiu</CTA>
			</section>
		);
	if (g.phase === "write")
		return (
			<section className="panel wide">
				<div className="spread">
					{head}
					{round}
				</div>
				<section
					className="topMetrics"
					data-app="stats"
					tabIndex={-1}
					aria-label="Estadístiques del canal"
				>
					<h2>Les nostres estadístiques</h2>
					<Stats team={t} privateView compact />
				</section>
				<Timer
					round={g.round}
					seconds={(g.season?.exchange?.config.minutes ?? 4) * 60}
				/>
				<Bulletin news={bulletin(g)} />
				<Developments items={updates(g)} />
				<h1 tabIndex={-1} data-app="news">
					{c.vista.titol}
				</h1>
				<p>{c.vista.resum}</p>
				<details>
					<summary>Amplia la notícia</summary>
					<p>{c.vista.ampliacio}</p>
					{c.intern.collectiu.visible && (
						<small>{c.intern.collectiu.text}</small>
					)}
				</details>
				<div className="brief">{c.vista.repte}</div>
				<Desktop
					done={t.done.length}
					mail={box && box.offers.length + Number(!!box.letter)}
				/>
				{missionList}
				{inventory && !box?.task && (
					<Bag
						data={inventory}
						teams={g.teams}
						i={g.index}
						round={g.round}
						count={g.deck.length}
						use={(cmd) => editGame((n) => activate(n, g.index, cmd))}
						reply={(x) => editGame((n) => answer(n, g.index, x))}
					/>
				)}
				{box && channel && (
					<Tools
						box={box}
						i={g.index}
						teams={g.teams}
						plan={channel.plan}
						set={(plan) => {
							const n = structuredClone(g);
							if (n.season) n.season.channels[n.index].plan = plan;
							patch(n);
						}}
						decline={(id) => {
							const n = structuredClone(g);
							if (decline(n, n.index, id) && n.season) {
								if (n.season.channels[n.index].plan.offer === id)
									n.season.channels[n.index].plan.offer = undefined;
								patch(n);
							}
						}}
						buy={(id) => {
							const n = structuredClone(g);
							if (buy(n, n.index, id)) patch(n);
							else alert("Revisa el saldo i les tres places permanents.");
						}}
					/>
				)}
				<details>
					<summary>Valors exactes i canvis de l’última ronda</summary>
					<CampaignBalance
						result={
							g.history[g.round - 1]?.outcome?.channels[g.index].campaignResult
						}
					/>
					<Stats team={t} privateView />
					{g.season && g.round > 0 && (
						<Why
							lines={reasons(
								g.history[g.round - 1].before[g.index],
								g.history[g.round - 1].after[g.index],
								g.history[g.round - 1].details?.[g.index],
								true,
							)}
						/>
					)}
				</details>
				<h2 data-app="create" tabIndex={-1}>
					Què fareu?
				</h2>
				{choices(g, g.index).map((o) => {
					const a = option(c, t.stats, o.id, g, g.index);
					return (
						<button
							type="button"
							key={o.id}
							aria-pressed={g.choice === o.id}
							className="option"
							onClick={() => patch({ ...g, choice: o.id })}
						>
							<b>{o.id}</b>
							<span>
								{a.text}
								{a.effect.diners < 0 && (
									<small>Cost de la tria · {fmt(-a.effect.diners)} €</small>
								)}
								<small>
									{(box?.radar ? hints(a.effect) : a.pistes)?.join("  ·  ")}
								</small>
							</span>
							{g.choice === o.id && <Check size={19} />}
						</button>
					);
				})}
				{c.vista.bonus && !box?.task && (
					<WrittenFormat
						format={c.vista.bonus.format}
						checked={!!g.writtenBonus}
						set={(writtenBonus) => patch({ ...g, writtenBonus })}
					/>
				)}
				{selectedOffer && (
					<SponsorHint
						offer={selectedOffer}
						body={g.draft}
						limit={g.writtenBonus ? 600 : 280}
						write={(draft) => patch({ ...g, draft })}
					/>
				)}
				<label className="editor">
					{g.writtenBonus ? "El vostre guió o descripció" : "El vostre tuit"}
					<textarea
						placeholder="Escriviu què direu als vostres seguidors…"
						maxLength={g.writtenBonus ? 600 : 280}
						value={g.draft}
						onChange={(e) => patch({ ...g, draft: e.target.value })}
					/>
				</label>
				<div className="spread hint">
					<span>
						<LockKeyhole size={14} /> Privat fins a la revelació
					</span>
					{g.draft.length}/{g.writtenBonus ? 600 : 280}
				</div>
				<CTA
					disabled={
						!g.choice ||
						!g.draft.trim() ||
						g.draft.length > (g.writtenBonus ? 600 : 280) ||
						(!!channel && !validPlan(g, g.index, channel.plan, g.draft))
					}
					click={next("submit")}
				>
					Envia i passa el dispositiu
				</CTA>
				{skip ? (
					<div className="spread">
						<button
							type="button"
							className="link"
							onClick={() => setSkip(false)}
						>
							Torna
						</button>
						<button
							type="button"
							className="link danger"
							onClick={next("skip")}
						>
							{box?.task
								? "Confirma que ajorneu la recuperació"
								: box
									? "Confirma el descans i el cost de vida"
									: "Confirma que passeu sense puntuar"}
						</button>
					</div>
				) : (
					<button
						type="button"
						className="link centered"
						onClick={() => setSkip(true)}
					>
						{box?.task
							? "Ajornar la recuperació"
							: box
								? "Descansa · +30 de salut"
								: "Passa el torn"}
					</button>
				)}
				<Dock />
			</section>
		);
	if (g.phase === "judge")
		return (
			<section className="panel wide">
				{round}
				<h1>Revisió del cap {g.judge + 1}</h1>
				<p>{c.vista.repte}</p>
				{head}
				<div className="post">
					<small>{option(c, t.stats, p.choice, g, g.index).text}</small>
					<p>{p.body}</p>
				</div>
				{channel && (
					<>
						<small>
							{box?.task} {channel.plan.note}
						</small>
						{evidence(g, g.index, p.choice) && (
							<label className="tick">
								<input
									type="checkbox"
									checked={verified}
									onChange={(e) => verify(e.target.checked)}
								/>
								{evidence(g, g.index, p.choice)}
							</label>
						)}
						{selectedOffer && <CampaignBrief offer={selectedOffer} />}
						{channel.plan.offer && (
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
							goal={t.done.includes(2) ? undefined : info.missions[2].objectiu}
							news={bulletin(g)}
						/>
					</>
				)}
				<h2>Quina nota li poses?</h2>
				<p className="hint">
					5 compleix el mínim · 7 és una bona peça · 9 és memorable
				</p>
				<Tags value={tags} set={setTags} />
				<div className="grades">
					{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((grade) => (
						<button
							type="button"
							key={grade}
							onClick={() =>
								go({
									type: "grade",
									value: grade,
									tags,

									sponsor,
									verified,
									creative: proof[0],
									eventProof: proof[1],
								})
							}
						>
							{grade}
						</button>
					))}
				</div>
				<small>La nota queda desada quan la prems.</small>
			</section>
		);
	if (g.phase === "check")
		return (
			<section className="panel center">
				<div className="seal">
					<Check />
				</div>
				{round}
				<h1>Tot a punt!</h1>
				<p>
					{g.posts.filter((x) => x.choice).length} publicacions ·{" "}
					{g.posts.filter((x) => !x.choice).length} torns sense resposta.
				</p>
				{g.posts.map((post, i) => {
					if (!post.choice) return null;
					const team = g.teams[i],
						j = g.season?.channels[i].plan.partner,
						n = team.done.includes(1) ? 4 : 1;
					return (
						<div key={team.name}>
							{j !== undefined &&
								pair(g, i) &&
								n < unlocked(g) &&
								!team.done.includes(n) && (
									<div className="brief">
										<b>Missió de {team.name}</b>
										<p>{perfils[team.profile].missions[n].objectiu}</p>
										<p>
											{team.name} · {post.body}
										</p>
										<p>
											{g.teams[j].name} · {g.posts[j].body}
										</p>
										<label className="tick">
											<input
												type="checkbox"
												checked={!!post.cooperation}
												onChange={(e) =>
													editGame((x) => {
														x.posts[i].cooperation = e.target.checked;
														return true;
													})
												}
											/>
											Objectiu acreditat
										</label>
									</div>
								)}
							<details>
								<summary>Corregeix notes · {team.name}</summary>
								{[0, 1].map((k) => (
									<label key={k}>
										Cap {k + 1}
										<select
											value={post.grades[k]}
											onChange={(e) =>
												editGame((x) => {
													x.posts[i].grades[k] = Number(e.target.value);
													return true;
												})
											}
										>
											{Array.from({ length: 10 }, (_, i) => i + 1).map((v) => (
												<option key={v}>{v}</option>
											))}
										</select>
									</label>
								))}
							</details>
						</div>
					);
				})}
				<CTA click={next("resolve")}>Resol la ronda</CTA>
			</section>
		);
	if (g.phase === "confirm")
		return (
			<section className="panel wide">
				<div className="kicker">
					Només caps · {g.index + 1}/{g.teams.length}
				</div>
				<h1>Valideu les missions</h1>
				{head}
				<div className="post">
					{p.body}
					<small>
						Mitjana dels caps · {fmt(t.quality[t.quality.length - 1])} / 10
					</small>
				</div>
				<Stats team={t} before={r.before[g.index]} privateView />
				<CampaignBalance result={r.outcome?.channels[g.index].campaignResult} />
				<Why
					lines={reasons(
						r.before[g.index],
						t.stats,
						r.details?.[g.index],
						true,
					)}
				/>
				<p>Marqueu fins a dues missions assolides aquesta ronda.</p>
				{missions.map((m, i) =>
					t.done.includes(i) ? (
						<p key={m.id} className="done">
							✓ {m.objectiu}
						</p>
					) : (
						<label key={m.id} className="tick">
							<input
								type="checkbox"
								checked={earned.includes(i)}
								disabled={earned.length === 2 && !earned.includes(i)}
								onChange={(e) =>
									setEarned(
										e.target.checked
											? [...earned, i]
											: earned.filter((x) => x !== i),
									)
								}
							/>
							<span>
								{m.objectiu}
								<small>{m.validacio}</small>
							</span>
						</label>
					),
				)}
				<CTA click={() => go({ type: "confirm", ids: earned })}>
					Confirma les missions ({earned.length})
				</CTA>
			</section>
		);
	if (g.phase === "reveal") {
		const lines = script(g);
		const postsFor = (k: number) =>
			lines
				.filter((x) => x.target === k)
				.map((x) => (
					<Voice
						key={x.actor}
						p={accounts.find((y) => y.id === x.actor)}
						line={x}
					/>
				));
		return (
			<section className="panel wide">
				{round}
				<div className="campBanner">
					<Landscape />
					<h1>El mur d’Arrels</h1>
				</div>
				{postsFor(-1)}
				{highlights(g).map((x) => (
					<Spotlight key={x.people.join("-")} code={x.code}>
						{x.refs.map((y) => (
							<blockquote key={y.team}>
								R{y.round + 1} · {g.teams[y.team].name}
								<p>{y.body}</p>
							</blockquote>
						))}
						{x.people.map((i) => (
							<div key={i}>
								<b>{g.teams[i].name}</b>
								<p>{g.posts[i].body}</p>
							</div>
						))}
					</Spotlight>
				))}
				<p>{c.vista.titol}</p>
				{g.teams.map((team, i) => (
					<article key={team.name}>
						<div className="who">
							<Badge id={team.profile} />
							<b>{team.name}</b>
						</div>
						{r.posts[i].choice && (
							<>
								<small>
									{option(c, r.before[i], r.posts[i].choice, g, i).text}
								</small>
								<p>{r.posts[i].body}</p>
								{postsFor(i)}
								<Audience
									data={message(
										r.details?.[i],
										0,
										i,
										g.round,
										r.after[i],
										r.before[i],
										r.impact[i],
									)}
								/>
							</>
						)}
						{r.impact[i] && <div className="brief">{r.impact[i]}</div>}
						<Stats team={team} before={r.before[i]} />
						<Why
							lines={reasons(r.before[i], team.stats, r.details?.[i], false)}
						/>
					</article>
				))}
				<Debate text={questions[c.id]} />
				<CTA click={next("next")}>
					{g.round + 1 === g.deck.length
						? "Obre la gala final"
						: "Ronda següent"}
				</CTA>
			</section>
		);
	}
	if (g.phase === "gala")
		return (
			<section className="panel wide">
				<div className="kicker">Gala final · Jurat</div>
				<h1>Premis Fulard d’Or</h1>
				<Developments items={updates(g)} />
				<p>
					Caps, confirmeu els guanyadors o canvieu la proposta. Cada premi suma
					un guardó.
				</p>
				{categories.map((name, k) => (
					<div key={name}>
						<label className="award">
							<Trophy size={21} />
							{name}
							<select
								value={awards[k]}
								onChange={(e) =>
									setAwards(
										awards.map((a, b) =>
											k === b ? Number(e.target.value) : a,
										),
									)
								}
							>
								{g.teams.map((team, i) => (
									<option key={team.name} value={i}>
										{team.name}
									</option>
								))}
							</select>
						</label>
						<Shortlist list={nominees(g)[k]} teams={g.teams} />
					</div>
				))}
				<CTA click={() => go({ type: "prizes", ids: awards })}>
					Confirma i mostra el podi
				</CTA>
			</section>
		);
	const { tied, voters, points } = standings(g.teams);
	if (g.phase === "vote")
		return (
			<section className="panel">
				<div className="kicker">Desempat</div>
				<h1>Vota {g.teams[voters[g.votes.length]].name}</h1>
				<p>
					Passeu el dispositiu a l’equip que vota. Trieu el vostre favorit en
					privat.
				</p>
				{tied.map((k) => (
					<button
						type="button"
						key={k}
						className="option"
						onClick={() => go({ type: "vote", value: k })}
					>
						{g.teams[k].name}
					</button>
				))}
			</section>
		);
	const best = leaders(
		g.teams.map((_, k) => g.votes.filter((v) => v === k).length),
		tied,
	);
	return (
		<section className="panel wide center">
			<div className="seal">
				<Trophy />
			</div>
			<div className="kicker">
				{best.length > 1 ? "Victòria compartida" : "Equip guanyador"}
			</div>
			<h1>{best.map((x) => g.teams[x].name).join(" i ")}!</h1>
			<p>
				{g.teams[best[0]].done.length} de 5 missions · {g.deck.length} rondes
			</p>
			{[...g.teams.keys()]
				.sort(
					(a, b) =>
						Number(best.includes(b)) - Number(best.includes(a)) ||
						g.teams[b].done.length - g.teams[a].done.length ||
						points[b] - points[a],
				)
				.map((i) => (
					<div key={i} className="score">
						<Badge id={g.teams[i].profile} />
						<b>{g.teams[i].name}</b>
						<span>
							{g.teams[i].done.length} / 5 <Target size={16} />
						</span>
						<span>
							{g.teams[i].stats.premis} <Trophy size={16} />
						</span>
					</div>
				))}
			{g.teams.filter((x) => x.done.length === g.teams[best[0]].done.length)
				.length > 1 && (
				<div className="brief">
					Desempat per estadístiques liderades
					{g.teams.map(
						(x, i) =>
							x.done.length === g.teams[best[0]].done.length && (
								<div className="spread" key={x.name}>
									{x.name}
									<b>{points[i]} / 8</b>
								</div>
							),
					)}
					{g.votes.length > 0 && (
						<small>
							Els altres equips han votat entre els finalistes empatats.
						</small>
					)}
				</div>
			)}
			<h2>Premis Fulard d’Or</h2>
			{categories.map((name, k) => (
				<div className="spread" key={name}>
					{name}
					<b>{g.teams[g.awards[k]].name}</b>
				</div>
			))}
			<p className="brief">Què hauríeu publicat si els likes no comptessin?</p>
		</section>
	);
}
export default function Home() {
	const [game, setGame] = useState<Game | null>(null),
		[ready, setReady] = useState(false),
		[modal, setModal] = useState(""),
		[sound, setSound] = useState(true),
		[failure, setFailure] = useState(false);
	const latest = useRef<Game | null>(null),
		dialog = useRef<HTMLDialogElement>(null),
		audio = useRef<AudioContext | null>(null);
	useEffect(() => {
		try {
			const data = localStorage.getItem(storage);
			if (data) {
				const saved = JSON.parse(data);
				if (saved?.teams?.length && current(saved)) {
					latest.current = saved;
					setGame(saved);
				}
			}
		} catch {
			setFailure(true);
		}
		setReady(true);
	}, []);
	function save(n: Game | null) {
		latest.current = n;
		setGame(n);
		try {
			if (n) localStorage.setItem(storage, JSON.stringify(n));
			else {
				localStorage.removeItem(storage);
				localStorage.removeItem(`${storage}-time`);
			}
		} catch {
			setFailure(true);
		}
	}
	function beep() {
		try {
			const ctx = audio.current ?? new AudioContext();
			audio.current = ctx;
			const o = ctx.createOscillator(),
				gain = ctx.createGain();
			o.frequency.value = 620;
			gain.gain.setValueAtTime(0.055, ctx.currentTime);
			gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
			o.connect(gain);
			gain.connect(ctx.destination);
			o.start();
			o.stop(ctx.currentTime + 0.13);
		} catch {}
	}
	function go(a: Action) {
		if (!game || !latest.current) return;
		const n = advance(latest.current, a, game.revision);
		if (n === latest.current) return;
		save(n);
		if (sound) beep();
		window.scrollTo(0, 0);
	}
	function show(mode: string) {
		setModal(mode);
		dialog.current?.showModal();
	}
	return (
		<>
			<header>
				<div className="brand">
					<svg aria-hidden="true" viewBox="0 0 36 36">
						<path fill="#8d1648" d="M1 4h9l8 13L26 4h9L22 24l4 8h-8l-3-7Z" />
						<path fill="#ffb31a" d="M9 4h5l4 7 4-7h5l-9 15Z" />
						<path fill="#ed293e" d="m14 22 4 5-2 5H8Z" />
					</svg>
					Arrels OS
				</div>
				<nav>
					{game && (
						<button
							type="button"
							className="smallbtn"
							aria-label="Esborra la partida"
							onClick={() => show("reset")}
						>
							<Trash2 size={18} />
						</button>
					)}
					<button
						type="button"
						className="smallbtn"
						aria-label={sound ? "Silencia" : "Activa el so"}
						onClick={() => {
							if (!sound) beep();
							setSound(!sound);
						}}
					>
						{sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
					</button>
					<button
						type="button"
						className="smallbtn"
						onClick={() => show("help")}
						aria-label="Com es juga?"
					>
						<CircleHelp size={19} />
						<span>Com es juga?</span>
					</button>
				</nav>
			</header>
			{failure && (
				<p role="alert">
					No podem desar la sessió. Mantingueu aquesta pàgina oberta.
				</p>
			)}
			<main>
				{ready &&
					(game ? (
						<div className="game">
							<Turn key={game.revision} g={game} go={go} patch={save} />
							{game.phase === "end" && (
								<CTA click={() => show("reset")}>Nova partida</CTA>
							)}
						</div>
					) : (
						<Intro start={save} />
					))}
			</main>
			<dialog ref={dialog}>
				<div className="inside">
					<button
						type="button"
						className="smallbtn close"
						aria-label="Tanca"
						onClick={() => dialog.current?.close()}
					>
						<X size={18} />
					</button>
					{modal === "help" ? (
						<>
							<h2>Com es juga?</h2>
							<p>
								<b>Guanya qui completa més missions.</b> Feu equips i trieu dos
								caps per valorar les respostes.
							</p>
							<ol>
								<li>
									Llegiu la notícia, trieu una opció i escriviu un tuit per
									equip.
								</li>
								<li>
									Passeu el dispositiu quan aparegui el nom de l’equip següent.
									El rellotge de quatre minuts és orientatiu i compartit.
								</li>
								<li>
									Els dos caps puntuen en privat i validen les missions.
									Descobriu al mur com us han afectat les altres decisions.
								</li>
								<li>
									En cas d’empat compten les estadístiques més altes i, si cal,
									una votació.
								</li>
							</ol>
							<small>
								Partida local amb privacitat visual. Tot queda desat en aquest
								navegador fins que esborreu la partida. Feu servir només dades
								fictícies.
							</small>
							<CTA click={() => dialog.current?.close()}>Entesos</CTA>
						</>
					) : (
						<>
							<h2>Esborrem la partida?</h2>
							<p>
								Es perdran els equips, els textos i els resultats desats en
								aquest navegador.
							</p>
							<CTA
								click={() => {
									dialog.current?.close();
									save(null);
									window.scrollTo(0, 0);
								}}
							>
								Esborra i torna a l’inici
							</CTA>
							<button
								type="button"
								className="link centered"
								onClick={() => dialog.current?.close()}
							>
								Cancel·la
							</button>
						</>
					)}
				</div>
			</dialog>
		</>
	);
}
