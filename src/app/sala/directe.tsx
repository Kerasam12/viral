import { useBalanceMotion } from "./balanc";
import { Serra } from "./serra";
import { Avatar } from "../arrels";
import {
	ArrowLeft,
	ArrowRight,
	Clock3,
	EyeOff,
	Flame,
	Heart,
	Monitor,
	Newspaper,
	Pause,
	Play,
	Radio,
	Star,
	Trophy,
	UsersRound,
	Volume2,
	VolumeX,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { position } from "../../game/rellotge";
import type { Cmd, View } from "../../server/sala";
import { Player } from "./social";

type Send = (op: string, fields?: Partial<Cmd>) => Promise<boolean>;
type Props = { v: View; send: Send; now: number };
const time = (n: number) =>
	`${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
const titles = {
	creacio: "La notícia",
	revisio: "Revisió dels caps",
	mur: "Mur d’Arrels",
	gala: "Fulard d’Or",
	vot: "Vot de desempat",
	final: "Podi final",
	vestibul: "Sala d’espera",
};
const icons = [UsersRound, Heart, Star, Flame, Trophy];
const names = ["Seguidors", "Likes", "Popularitat", "Polèmica", "Premis"];
const compact = new Intl.NumberFormat("ca-ES", {
	notation: "compact",
	maximumFractionDigits: 1,
});
const signed = new Intl.NumberFormat("ca-ES", {
	signDisplay: "exceptZero",
	maximumFractionDigits: 2,
});
const signedShort = new Intl.NumberFormat("ca-ES", {
	signDisplay: "exceptZero",
	notation: "compact",
	maximumFractionDigits: 1,
});
function PublicBar({
	label,
	value,
	diff,
	max,
}: {
	label: string;
	value: number;
	diff: number;
	max: number;
}) {
	return (
		<meter
			data-from={
				diff
					? Math.max(0, Math.min(100, (100 * (value - diff)) / max))
					: undefined
			}
			style={{
				backgroundSize: `${(100 * value) / max}% 100%`,
			}}
			aria-label={label}
			min={0}
			max={max}
			value={value}
		/>
	);
}
function Indicators({
	changes,
	t,
}: {
	t: View["teams"][number];
	changes: boolean;
}) {
	return (
		<div className="tvStats">
			{t.values.slice(0, 5).map((metric, i) => (
				<div className="tvMetric" data-metric={metric.key} key={metric.key}>
					<span className="tvMetricLabel">{names[i]}</span>
					<div className="tvReading">
						<strong title={metric.value.toLocaleString("ca-ES")}>
							{compact.format(metric.value)}
						</strong>
						{changes && (
							<span
								className="tvChange"
								role="img"
								data-direction={Math.sign(metric.diff)}
								title={signed.format(metric.diff)}
								aria-label={`Canvi de ${names[i]} de ${t.name}: ${signed.format(metric.diff)}`}
							>
								{Math.abs(metric.diff) >= 1000
									? signedShort.format(metric.diff)
									: signed.format(metric.diff)}
							</span>
						)}
					</div>
					{metric.key !== "seguidors" && metric.key !== "likes" && (
						<PublicBar
							label={`${names[i]} de ${t.name}`}
							value={metric.value}
							diff={changes ? metric.diff : 0}
							max={metric.key === "premis" ? 3 : 100}
						/>
					)}
				</div>
			))}
		</div>
	);
}
export function Broadcast({
	v,
	send,
	now,
	left,
	offline,
	lobbyCode,
	mediaEndpoint,
}: {
	left: number;
	offline: boolean;
	lobbyCode?: ReactNode;
	mediaEndpoint?: string;
} & Props) {
	const d = v.remote;
	const screen = useRef<HTMLElement>(null);
	const balanceRef = useBalanceMotion(v, v.changeRound ?? 0);
	const [fullscreenError, setFullscreenError] = useState(false);
	const lobby = v.phase === "vestibul";
	const [frozen, set] = useState(now);
	useEffect(() => {
		if (!offline) set(now);
	}, [now, offline]);
	const { index, elapsed } = position(v.playlist, d, offline ? frozen : now);
	const active = d?.scene === "auto" ? v.playlist[index] : undefined;
	const t = active && v.teams[active.target],
		post = t?.posts.find((p) => p.item === active?.item);
	const final = v.phase === "final",
		gala = v.phase === "gala",
		wall = v.phase === "mur";
	const crew = v.teams
		.map((team, i) => ({ ...team, i }))
		.sort((a, b) =>
			final
				? Number(v.winners.includes(b.i)) - Number(v.winners.includes(a.i)) ||
					(b.done ?? 0) - (a.done ?? 0)
				: b.values[0].value - a.values[0].value,
		);
	const moment = active?.item ?? 0;
	const prize = active?.target === -1;
	const reveal = active?.target === -2;
	const ranks = reveal
		? crew.filter((y) => (y.done ?? 0) <= moment)
		: prize
			? (v.finalists?.[moment]?.map((k) => v.teams[k]) ?? [])
			: crew;
	const star = post?.audience?.badge;
	const highlight = v.spotlights.find(
		(x) => active && x.people.includes(active.target) && active.item === 0,
	);
	return (
		<section className="live television" ref={screen}>
			<div className="tvTop">
				<b>
					<Radio /> ArrelsLive
				</b>
				<h1>{titles[v.phase]}</h1>
				<div className="tvControls">
					{!lobby && (
						<span className="tvRound">
							Ronda {v.round + 1} / {v.count}
							<span className="roundRail" aria-hidden="true">
								{Array.from({ length: v.count }, (_, i) => (
									<i key={String(i)} data-lit={i <= v.round} />
								))}
							</span>
						</span>
					)}
					<button
						type="button"
						className="tvFullscreen"
						onClick={async () => {
							try {
								if (document.fullscreenElement) await document.exitFullscreen();
								else await screen.current?.requestFullscreen();
								setFullscreenError(false);
							} catch {
								setFullscreenError(true);
							}
						}}
					>
						Pantalla completa
					</button>
				</div>
			</div>
			{d?.scene === "blank" ? (
				<div className="interlude">VIRAL!</div>
			) : (
				<div className="tvGrid" data-media={!!post?.media}>
					<div
						className="tvFocus"
						data-scenic={lobby || (!post && v.phase === "creacio")}
						key={`${v.phase}-${index}-${d?.scene}-${active?.target}-${active?.item}`}
					>
						{(lobby || (!post && v.phase === "creacio")) && (
							<div className="tvScenery">
								<Serra />
							</div>
						)}
						{lobby ? (
							<>
								<h2>Uniu-vos a VIRAL!</h2>
								{lobbyCode}
								<p>
									Codi de sala <strong>{v.code}</strong>
								</p>
							</>
						) : post && t && active && d ? (
							<>
								<div className="eyebrow">
									{highlight
										? `Repte compartit · ${highlight.people.map((i) => v.teams[i].name).join(" + ")}`
										: t.profileName}{" "}
									· {index + 1}/{v.playlist.length}
								</div>
								<h2>{t.name}</h2>
								{star && (
									<strong
										className={
											star.includes("negatiu") ? "viralBad" : "viralGood"
										}
									>
										{star}
									</strong>
								)}
								<Player
									key={post.media?.id}
									mediaEndpoint={mediaEndpoint}
									p={post}
									target={active.target}
									broadcast={{
										paused: offline || d.pausedAt !== null,
										volume: d.volume,
										mute: d.mute,
										elapsed,
										onFail: () =>
											send("remote", {
												choice: "error",
												remoteRev: d.rev,
												target: active.target,
												item: active.item,
											}),
									}}
								/>
								<p
									className={
										post.body.length > 250
											? "longCopy"
											: post.media
												? "caption"
												: ""
									}
								>
									{post.body}
								</p>
								<progress
									aria-label="Temps de projecció"
									value={elapsed}
									max={active.ms}
								/>
							</>
						) : prize ? (
							<div className={`prize p${moment}`}>
								<Trophy size={78} />
								<small>FULARD D’OR · {moment + 1}/3</small>
								<h2>{v.categories?.[moment]}</h2>
								<strong>
									{final
										? v.teams[v.awards?.[moment] ?? 0].name
										: "Nominacions"}
								</strong>
							</div>
						) : reveal ? (
							<div className="prize">
								<Trophy size={64} />
								<small>MISSIONS COMPLETADES</small>
								<h2>{moment} de 5</h2>
								<strong>
									{crew
										.filter((y) => y.done === moment)
										.map((y) => y.name)
										.join(" · ")}
								</strong>
							</div>
						) : final ? (
							<div className="prize podium">
								<div aria-hidden="true" className="celebration">
									✦　✧　✦　✧　✦
								</div>
								<Trophy size={90} />
								<small>
									{v.winners.length > 1 ? "VICTÒRIA COMPARTIDA" : "VICTÒRIA"}
								</small>
								<h2>{v.winners.map((k) => v.teams[k].name).join(" i ")}</h2>
								<strong>{crew[0]?.done}/5 missions</strong>
							</div>
						) : wall || d?.scene === "board" ? (
							<>
								<div className="eyebrow">RESULTATS DE LA RONDA</div>
								<h2>{wall ? "Obrim el debat" : "Classificació"}</h2>
								<p>{v.debate ?? v.title}</p>
								{wall &&
									v.teams
										.flatMap((t) =>
											t.posts
												.filter((p) => p.audience?.badge)
												.map((p) => (
													<small key={t.name + p.item}>
														{t.name} · {p.audience?.badge}
													</small>
												)),
										)
										.slice(0, 4)}
							</>
						) : (
							<>
								<div className="eyebrow">
									{gala
										? "GALA FINAL"
										: v.phase === "vot"
											? "VOT PRIVAT"
											: "ACTUALITAT"}
								</div>
								<h2>
									{gala
										? "Els tres guardons"
										: v.phase === "vot"
											? "Qui s’endú la victòria?"
											: v.title}
								</h2>
								<p>
									{v.phase === "revisio"
										? "Els caps estan valorant les publicacions. Mantingueu aquesta pantalla oberta."
										: gala
											? "Els caps estan votant."
											: v.phase === "vot"
												? "Els equips que no són finalistes voten des del mòbil."
												: v.summary}
								</p>
								{v.phase === "creacio" && (
									<strong className={left <= 10 ? "countdown" : ""}>
										<Clock3 /> {v.paused ? "Pausa" : time(left)}
									</strong>
								)}
							</>
						)}
					</div>
					<section
						className="tvTable"
						ref={balanceRef}
						aria-label="Marcador públic"
						data-dense={ranks.length > 6}
					>
						<div className="tvLegend">
							<h2>{prize ? "Nominats" : final ? "Resultat" : "Marcador"}</h2>
							{!!v.changeRound && (
								<span className="tvBalance">
									{wall ? "Balanç provisional" : "Balanç"} · R{v.changeRound}
								</span>
							)}
							<span>
								{ranks.length} {ranks.length === 1 ? "equip" : "equips"}
							</span>
						</div>
						<div className="tvTableHead" aria-hidden="true">
							<span>Equip</span>
							{names.map((name, i) => {
								const Icon = icons[i];
								return (
									<span key={name}>
										<Icon size={16} />
										{name}
									</span>
								);
							})}
						</div>
						<div className="tvTeamRows">
							{ranks.map((team) => (
								<article
									key={team.name}
									className={team.name === t?.name ? "tvTeam onAir" : "tvTeam"}
								>
									<div className="tvTeamName">
										<Avatar index={team.avatar} photo={team.photo} />
										<b>{team.name}</b>
										<small>
											{final && !prize
												? `${team.done}/5 missions`
												: (team.publicStatus ?? team.profileName)}
										</small>
									</div>
									<Indicators t={team} changes={!!v.changeRound} />
								</article>
							))}
						</div>
					</section>
				</div>
			)}
			<div className="tvFoot">
				<b>
					{offline
						? "Reconnexió…"
						: d?.pausedAt != null
							? "Projecció en pausa"
							: "● EN DIRECTE"}
				</b>
				{v.presence && (
					<span className="tvPresence">
						{v.presence.teams}/{v.teams.length} equips ·{" "}
						{v.presence.participants} connexions de participants
					</span>
				)}
				<span>
					{fullscreenError
						? "El navegador limita la pantalla completa. Podeu maximitzar la finestra."
						: gala && v.developments.length
							? (() => {
									const x =
										v.developments[
											Math.floor(now / 5000) % v.developments.length
										];
									return [x.name, " · R", x.origin, " · ", x.body].join("");
								})()
							: v.phase === "creacio"
								? v.challenge
								: wall
									? "Reaccioneu i comenteu des del mòbil"
									: "VIRAL! · Cau Arrels"}
				</span>
				<b>{v.code}</b>
			</div>
		</section>
	);
}
export function Console({
	v,
	send,
	now,
	left,
	children,
}: Props & { left: number; children: ReactNode }) {
	const d = v.remote,
		news = v.news,
		staff = v.staff ?? [],
		mine = staff.find((x) => x.name === v.alias);
	const pos = position(v.playlist, d, now),
		x = v.playlist[pos.index];
	const remote = (choice: string, grade?: number) =>
		send("remote", { choice, grade, remoteRev: d?.rev });
	const [volume, setVolume] = useState<number>();
	const todo = v.teams.flatMap((t) => t.posts).filter((p) => p.assigned).length;
	return (
		<div className="director">
			{(v.phase === "creacio" || v.phase === "revisio") && (
				<div className="opsGuide">
					<div>
						<strong>
							{v.phase === "creacio" ? "Enviaments" : "Revisió"} · R
							{v.round + 1}
							{v.phase === "creacio" && (
								<em className="opsTime clock">
									{v.paused ? "En pausa · " : ""}
									{time(left)}
								</em>
							)}
						</strong>
						<span>
							{v.teams.filter((t) => t.posts.length || t.skipped).length} de{" "}
							{v.teams.length} equips han acabat el torn principal
						</span>
					</div>
					<button
						type="button"
						onClick={() => {
							const target = document.getElementById(
								todo ? "review-queue" : "team-list",
							);
							target?.focus({ preventScroll: true });
							target?.scrollIntoView({ block: "start" });
						}}
					>
						{todo ? "Ves a la cua" : "Veure equips"}
					</button>
				</div>
			)}
			{children}
			<div className="ops">
				<div>
					<UsersRound />
					<small>Equips</small>
					<b>{v.teams.length}</b>
				</div>
				<div>
					<Monitor />
					<small>Caps en línia</small>
					<b>{staff.length}</b>
				</div>
				<div>
					<Clock3 />
					<small>La meva cua</small>
					<b>
						{todo} · {time(mine?.seconds ?? 0)}
					</b>
				</div>
			</div>
			{v.debrief && (
				<details className="desk">
					<summary>Debat final dels caps</summary>
					<p>Què heu guanyat i què heu arriscat per aconseguir visibilitat?</p>
					{v.debrief.map((x) => (
						<p key={x.round}>
							<b>
								R{x.round} · {x.title}
							</b>
							<br />
							{x.published} peces visibles · {x.viral} virals · {x.earned}{" "}
							missions noves
						</p>
					))}
					{v.teams.map((t) => (
						<p key={t.name}>
							{t.name} · {t.done}/5 missions ·{" "}
							{t.values[0].value.toLocaleString("ca-ES")} seguidors
						</p>
					))}
				</details>
			)}
			{v.corrections?.length ? (
				<details className="desk">
					<summary>Les meves correccions</summary>
					{v.corrections.map((x) => (
						<p key={[x.at, x.target, x.item, x.before].join("-")}>
							R{x.round + 1} · {v.teams[x.target].name} · Peça {x.item + 1} ·{" "}
							{x.before} → {x.after}
						</p>
					))}
				</details>
			) : null}
			{d && (
				<details className="desk">
					<summary>
						<Radio /> Comandament d’ArrelsLive
					</summary>
					<p>
						{d.scene === "blank"
							? "Pantalla tapada"
							: d.scene === "board"
								? "Classificació"
								: x
									? `${x.target === -2 ? `${x.item} missions` : x.target < 0 ? v.categories?.[x.item] : v.teams[x.target].name} · ${pos.index + 1}/${v.playlist.length}`
									: "Seguiment de la partida"}
					</p>
					<div className="pad">
						<button
							type="button"
							onClick={() => remote("previous")}
							disabled={!v.playlist.length}
						>
							<ArrowLeft />
							Anterior
						</button>
						<button
							type="button"
							onClick={() => remote(d.pausedAt === null ? "pause" : "play")}
							disabled={!v.playlist.length}
						>
							{d.pausedAt === null ? (
								<>
									<Pause />
									Pausa la projecció
								</>
							) : (
								<>
									<Play />
									Reprèn la projecció
								</>
							)}
						</button>
						<button type="button" onClick={() => remote("next")} disabled={!x}>
							<ArrowRight />
							Següent peça
						</button>
						<button
							type="button"
							onClick={() => remote("restart")}
							disabled={!v.playlist.length}
						>
							Reinicia la cua
						</button>
						<button type="button" onClick={() => remote("board")}>
							Classificació
						</button>
						<button type="button" onClick={() => remote("auto")}>
							Seguiment automàtic
						</button>
						<button type="button" onClick={() => remote("mute")}>
							{d.mute ? (
								<>
									<VolumeX />
									Activa el so
								</>
							) : (
								<>
									<Volume2 />
									Silencia
								</>
							)}
						</button>
						<button
							type="button"
							className="stopLive"
							onClick={() => remote("blank")}
						>
							<EyeOff />
							Tapa la pantalla
						</button>
					</div>
					<label>
						Volum · {volume ?? d.volume}%
						<input
							type="range"
							min="0"
							max="100"
							value={volume ?? d.volume}
							onChange={(e) => setVolume(+e.target.value)}
							onBlur={() => {
								if (volume !== undefined) {
									remote("volume", volume);
									setVolume(undefined);
								}
							}}
							onPointerDown={(e) => e.currentTarget.focus()}
							onPointerUp={(e) => e.currentTarget.blur()}
							onKeyUp={(e) => {
								if (e.key === "Enter") e.currentTarget.blur();
							}}
						/>
					</label>
					{d.failed && <p>No s’ha pogut reproduir una peça de {d.failed}.</p>}
					<small>La pausa de projecció no atura el temps de creació.</small>
				</details>
			)}
			{news && (
				<details className="desk">
					<summary>
						<Newspaper /> Una altra notícia
					</summary>
					<p>
						{news.picked
							? `Selecció · ${news.all.find((y) => y.id === news.picked)?.title}`
							: v.phase === "vestibul"
								? "Inici ràpid · G14"
								: "Selecció automàtica"}
					</p>
					{news.short.map((y) => (
						<button
							type="button"
							key={y.id}
							className="newsPick"
							onClick={() => send("news", { choice: y.id, version: news.page })}
						>
							<b>
								{y.id} · {y.title}
							</b>
							<small>{y.summary}</small>
						</button>
					))}
					<div className="pad">
						<button
							type="button"
							onClick={() =>
								send("news", { choice: "more", version: news.page })
							}
						>
							Genera tres opcions més
						</button>
						<button
							type="button"
							onClick={() =>
								send("news", { choice: "auto", version: news.page })
							}
						>
							Que triï l’algoritme
						</button>
					</div>
					<label>
						Tria manual
						<select
							value={news.picked ?? ""}
							onChange={(e) =>
								send("news", { choice: e.target.value, version: news.page })
							}
						>
							<option value="" disabled>
								Notícies compatibles
							</option>
							{news.all.map((y) => (
								<option key={y.id} value={y.id}>
									{y.id} · {y.title}
								</option>
							))}
						</select>
					</label>
				</details>
			)}
			{["creacio", "revisio"].includes(v.phase) && (
				<details className="desk">
					<summary>
						<Clock3 /> Càrrega de revisions
					</summary>
					{staff.map((s) => (
						<p key={s.name}>
							{s.name} · {time(s.seconds)} estimats
						</p>
					))}
					{v.teams.flatMap((t, k) =>
						t.posts.flatMap((p) =>
							p.pendingNames?.map((old) => (
								<label key={`${t.name}-${p.item}${old}`}>
									{t.name} · Peça {p.item + 1} · {p.seconds} s
									<select
										aria-label={`Reassigna ${old} · ${t.name}`}
										value={old}
										onChange={(e) =>
											send("assign", {
												target: k,
												item: p.item,
												version: t.version,
												choice: old,
												name: e.target.value,
											})
										}
									>
										<option>{old}</option>
										{staff
											.filter((s) => !p.reviewers?.includes(s.name))
											.map((s) => (
												<option key={s.name}>{s.name}</option>
											))}
									</select>
								</label>
							)),
						),
					)}
				</details>
			)}
			{v.phase === "mur" && (
				<details className="desk">
					<summary>
						<Flame /> Revisa la viralitat
					</summary>
					{v.teams.flatMap((t, k) =>
						t.posts
							.filter((p) => !p.hidden && p.intensity !== undefined)
							.map((p) => (
								<form
									key={`${t.name}-${p.item}`}
									onSubmit={(e) => {
										e.preventDefault();
										const f = new FormData(e.currentTarget);
										if (
											!confirm(
												`Canvia la viralitat de ${t.name} a la ronda ${v.round + 1}? També es recalcularan les peces posteriors amb les mateixes tirades.`,
											)
										)
											return;
										send("viral", {
											target: k,
											item: p.item,
											version: t.version,
											previous: p.intensity,
											grade: Number(f.get("power")),
											body: String(f.get("reason")),
										});
									}}
								>
									<b>
										{t.name} · Peça {p.item + 1} ·{" "}
										{p.audience?.badge || "Ordinària"}
									</b>
									<select
										aria-label="Canvia la intensitat"
										name="power"
										key={p.intensity}
										defaultValue={p.intensity}
									>
										{[-10, -5, -2, 0, 2, 5, 10].map((n) => (
											<option key={n} value={n}>
												{n
													? `${n > 0 ? "Positiva" : "Negativa"} ×${Math.abs(n)}`
													: "Ordinària"}
											</option>
										))}
									</select>
									<input
										required
										name="reason"
										placeholder="Motiu privat"
										aria-label="Motiu privat del canvi"
										maxLength={120}
									/>
									<button type="submit">Aplica i recalcula</button>
								</form>
							)),
					)}
					{v.changes?.map((c) => (
						<small key={`${c.at}-${c.target}`}>
							{c.by} · R{c.round + 1} · {v.teams[c.target].name} · Peça{" "}
							{c.item + 1} · {c.before} → {c.after} · {c.reason}
						</small>
					))}
				</details>
			)}
		</div>
	);
}
