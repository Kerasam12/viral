"use client";
import {
	Camera,
	Clapperboard,
	Flag,
	Heart,
	MessageCircle,
	Repeat2,
	Type,
	Play,
	Send as SendIcon,
	ThumbsDown,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Cmd, View } from "../../server/sala";
import { Avatar } from "../arrels";
import { Audience } from "../feedback";
import { Thread } from "../veus";

type Post = View["teams"][number]["posts"][number];
type Send = (op: string, fields?: Partial<Cmd>) => Promise<boolean>;
export type Attachment = {
	file?: string;
	pending: boolean;
	kind?: "foto" | "video";
};
const endpoint = "/api/sala";
export function Upload({
	v,
	blocked,
	request,
	change,
}: {
	v: View;
	blocked: boolean;
	request: () => void;
	change: (a: Attachment) => void;
}) {
	const [kind, select] = useState<"foto" | "video" | null>(null),
		[progress, set] = useState(0),
		[message, notify] = useState(""),
		[retry, allow] = useState(false),
		[preview, show] = useState("");
	const job = useRef<{
		file: File;
		key: string;
		controller: AbortController;
	} | null>(null);
	useEffect(
		() => () => {
			job.current?.controller.abort();
		},
		[],
	);
	useEffect(
		() => () => {
			if (preview) URL.revokeObjectURL(preview);
		},
		[preview],
	);
	function reset(next: typeof kind) {
		job.current?.controller.abort();
		job.current = null;
		select(next);
		show("");
		notify("");
		allow(false);
		set(0);
		change({ pending: !!next, kind: next ?? undefined });
	}
	async function upload(file: File, resume = false) {
		if (!kind) return;
		const task = {
			file,
			key: resume ? (job.current?.key ?? "") : "",
			controller: new AbortController(),
		};
		job.current?.controller.abort();
		job.current = task;
		allow(false);
		change({ pending: true, kind });
		if (!resume) {
			show("");
			set(0);
		}
		notify("Preparant l’adjunt…");
		const team = v.teams[v.me];
		async function request(op: string, offset = 0, body?: Blob) {
			const res = await fetch(endpoint, {
				method: "POST",
				headers: {
					"x-viral-media": op,
					"x-kind": kind ?? "",
					"x-round": String(v.round),
					"x-version": String(team.version),
					"x-item": String(team.replacing ?? team.posts.length),
					"x-total": String(file.size),
					"x-file": task.key,
					"x-offset": String(offset),
				},
				body,
				signal: task.controller.signal,
			});
			const data = await res.json();
			if (!res.ok) throw Error(data.error || "Ha fallat la càrrega.");
			return data;
		}
		try {
			if (!file.size || file.size > (kind === "foto" ? 5000000 : 15000000))
				throw Error("El fitxer supera el límit o és buit.");
			if (!resume) show(URL.createObjectURL(file));
			if (!task.key) task.key = (await request("begin")).file;
			if (task !== job.current) return;
			change({ pending: true, file: task.key, kind });
			let status = await request("status");
			let offset = status.offset;
			while (offset < file.size) {
				notify("Pujant l’adjunt…");
				offset = (
					await request("chunk", offset, file.slice(offset, offset + 1048576))
				).offset;
				set(Math.round((100 * offset) / file.size));
			}
			notify("Validant el fitxer…");
			if (status.stage === "upload") status = await request("finish");
			while (status.stage === "checking") {
				await new Promise((r) => setTimeout(r, 1000));
				status = await request("status");
			}
			if (status.stage !== "ready") throw Error("Torna a triar el fitxer.");
			if (task !== job.current) return;
			change({ file: task.key, pending: false, kind });
			notify("✓ Adjunt validat.");
		} catch (e) {
			if (task !== job.current || task.controller.signal.aborted) return;
			if (!(e instanceof TypeError)) change({ pending: true, kind });
			allow(e instanceof TypeError);
			notify(
				e instanceof TypeError
					? "Càrrega interrompuda. Pots reprendre-la."
					: e instanceof Error
						? e.message
						: "Error de càrrega.",
			);
		}
	}
	const frozen = v.teams[v.me].uploading;
	return (
		<div className="upload">
			<fieldset className="formatChoices" aria-label="Format de la publicació">
				{([null, "foto", "video"] as const).map((x) => (
					<button
						type="button"
						disabled={frozen || (x !== null && (!v.media || blocked))}
						key={x ?? "text"}
						aria-pressed={kind === x}
						onClick={() => {
							if (x !== kind) reset(x);
						}}
					>
						{x === "foto" ? (
							<>
								<Camera size={17} />
								Foto
							</>
						) : x === "video" ? (
							<>
								<Clapperboard size={17} />
								Vídeo
							</>
						) : (
							<>
								<Type size={17} />
								Text
							</>
						)}
					</button>
				))}
			</fieldset>
			{!v.media && (
				<div className="mediaAvailability">
					<p role="status">
						{v.mediaRequested
							? "Petició enviada als caps. Mentrestant, podeu publicar text."
							: "El text està disponible. Per carregar fotos o vídeos, cal que un cap habiliti els adjunts."}
					</p>
					{!v.mediaRequested && (
						<button className="link" type="button" onClick={request}>
							Demana activar adjunts
						</button>
					)}
				</div>
			)}
			{v.media && blocked && (
				<p>Tanca l’enquesta amb «Torna al text» per penjar un adjunt.</p>
			)}
			{kind && (
				<>
					<div className="fileChoices">
						<label className="fileChoice">
							{kind === "foto" ? "Tria una foto" : "Tria un vídeo"}
							<input
								key={kind}
								disabled={frozen}
								type="file"
								accept={
									kind === "foto"
										? "image/jpeg,image/png,image/webp"
										: "video/mp4,video/quicktime,video/webm,.mov"
								}
								onChange={(e) => {
									const f = e.target.files?.[0];
									if (f) upload(f);
									e.target.value = "";
								}}
							/>
						</label>
						<label className="nativeCapture fileChoice">
							{kind === "foto"
								? "Fes una foto amb la càmera"
								: "Grava amb la càmera"}
							<input
								disabled={frozen}
								type="file"
								capture="environment"
								accept={kind === "foto" ? "image/*" : "video/*"}
								onChange={(event) => {
									const file = event.target.files?.[0];
									if (file) upload(file);
									event.target.value = "";
								}}
							/>
						</label>
					</div>
					<small>
						{kind === "foto"
							? "JPEG, PNG o WebP · Fins a 5 MB"
							: "MP4, MOV o WebM · Fins a 20 s i 15 MB"}
					</small>
					{preview &&
						(kind === "foto" ? (
							// biome-ignore lint/performance/noImgElement: previsualització local sense enviar a cap optimitzador
							<img src={preview} alt="Previsualització privada" />
						) : (
							<video
								controls
								playsInline
								src={preview}
								aria-label="Previsualització privada"
							>
								<track kind="captions" />
							</video>
						))}
					{message && (
						<>
							<progress
								aria-label="Progrés de càrrega"
								max="100"
								value={progress}
							/>
							<small aria-live="polite">{message}</small>
						</>
					)}
					{retry && (
						<button
							type="button"
							className="link"
							onClick={() => {
								if (job.current) upload(job.current.file, true);
							}}
						>
							Reprèn la càrrega
						</button>
					)}
					<button
						disabled={frozen}
						type="button"
						className="link"
						onClick={() => reset(null)}
					>
						Continua només amb text
					</button>
					<small>
						Només material autoritzat. Els caps el veuran quan confirmis i la
						sala quan s’obri el mur.
					</small>
				</>
			)}
		</div>
	);
}
export function Player({
	broadcast,
	mediaEndpoint = endpoint,
	p,
	target,
}: {
	mediaEndpoint?: string;
	broadcast?: {
		elapsed: number;
		volume: number;
		mute: boolean;
		paused: boolean;
		onFail: () => void;
	};
	p: Pick<Post, "media" | "body" | "item"> & { overlay?: string };
	target: number;
}) {
	const [full, expand] = useState(!!broadcast),
		[src, set] = useState(""),
		[failed, fail] = useState(false);
	const m = p.media;
	const latest = useRef(m);
	latest.current = m;
	const id = m?.id;
	useEffect(() => {
		const controller = new AbortController();
		let url = "";
		const a = latest.current;
		set("");
		fail(false);
		if (!a || !id) return;
		fetch(mediaEndpoint, {
			method: "POST",
			signal: controller.signal,
			headers: {
				"x-viral-media": "read",
				"x-file": id,
				"x-team": String(target),
				"x-item": String(p.item),
				"x-access": a.access,
				"x-expires": String(a.expires),
				"x-thumbnail": full ? "0" : "1",
			},
		})
			.then(async (res) => {
				if (!res.ok) throw Error("Caducat");
				const blob = await res.blob();
				if (!controller.signal.aborted) {
					url = URL.createObjectURL(blob);
					set(url);
				}
			})
			.catch(() => {
				if (!controller.signal.aborted) fail(true);
			});
		return () => {
			controller.abort();
			if (url) URL.revokeObjectURL(url);
		};
	}, [id, target, p.item, full, mediaEndpoint]);
	const player = useRef<HTMLVideoElement>(null),
		[blocked, ask] = useState(false);
	const onFail = useRef(broadcast?.onFail);
	onFail.current = broadcast?.onFail;
	useEffect(() => {
		if (failed) onFail.current?.();
	}, [failed]);
	const { elapsed, paused, mute, volume } = broadcast ?? {};
	useEffect(() => {
		const video = player.current;
		if (!video || !src || elapsed === undefined) return;
		video.volume = (volume ?? 65) / 100;
		video.muted = !!mute || blocked;
		if (
			video.readyState >= 1 &&
			Math.abs(video.currentTime - elapsed / 1000) > 0.8
		)
			video.currentTime = Math.min(video.duration, elapsed / 1000);
		if (paused) {
			video.pause();
			return;
		}
		if (video.paused && !video.ended)
			video.play().catch(() => {
				if (!video.muted) ask(true);
			});
	}, [elapsed, paused, mute, volume, blocked, src]);
	if (!m) return null;
	if (broadcast && src && !failed)
		return m.kind === "foto" ? (
			// biome-ignore lint/performance/noImgElement: authenticated blob
			<img
				className="onScreen"
				src={src}
				alt={p.body}
				onError={() => fail(true)}
			/>
		) : (
			<>
				<video
					ref={player}
					className="onScreen"
					playsInline
					src={src}
					onError={() => fail(true)}
				>
					<track kind="captions" />
				</video>
				{blocked && !mute && (
					<button
						type="button"
						onClick={() => {
							if (player.current) {
								player.current.muted = false;
								player.current
									.play()
									.then(() => ask(false))
									.catch(() => ask(true));
							}
						}}
					>
						Activa l’àudio aquí
					</button>
				)}
			</>
		);
	if (failed) return <small>Adjunt no disponible. Podeu llegir el text.</small>;
	if (!src) return <small>Carregant…</small>;
	if (full && m.kind === "video")
		return (
			<video
				className="socialMedia"
				controls
				playsInline
				autoPlay
				src={src}
				onError={() => fail(true)}
				onPlay={(e) => {
					for (const video of document.querySelectorAll("video"))
						if (video !== e.currentTarget) video.pause();
				}}
				aria-label="Vídeo de la publicació"
			>
				<track kind="captions" />
			</video>
		);
	return (
		<button
			type="button"
			className="preview"
			aria-label={
				m.kind === "video"
					? "Reprodueix el vídeo"
					: full
						? "Redueix la foto"
						: "Amplia la foto"
			}
			onClick={() => expand(!full)}
		>
			{/* biome-ignore lint/performance/noImgElement: URL blob privat i revocable */}
			<img className="socialMedia" src={src} alt={p.body} />
			{p.overlay && <span className="memeOverlay">{p.overlay}</span>}
			{m.kind === "video" && <Play fill="currentColor" />}
		</button>
	);
}
const reactions = [
	"M’agrada",
	"No m’agrada",
	"Em fa gràcia",
	"Sorpresa",
	"Indignació",
	"Suport",
	"Brutal",
];
const grades = [1, -1, 2, 3, 4, 5, 6];
export function Card({
	v,
	target,
	p,
	send,
}: {
	v: View;
	target: number;
	p: Post;
	send: Send;
}) {
	const [body, edit] = useState("");
	const [comments, showComments] = useState(false);
	const cap = v.role === "cap",
		team = v.me >= 0,
		wall = v.phase === "mur",
		t = v.teams[target];
	const args = { target, item: p.item, version: t.version };
	const rival = team && target !== v.me && p.coauthor !== v.me;
	const canReact = rival && !v.box?.task;
	const canRepost =
		canReact && v.role === "principal" && !p.story && !v.teams[v.me].skipped;
	const reopened = comments || (cap && p.comments.some((a) => a.reported));
	if (p.hidden) return <small>Publicació retirada</small>;
	function react(j: number) {
		return (
			<button
				type="button"
				aria-pressed={p.mine === grades[j]}
				aria-label={reactions[j]}
				key={grades[j]}
				onClick={() => send("react", { ...args, grade: grades[j] })}
			>
				{j === 0 ? (
					<Heart size={16} />
				) : j === 1 ? (
					<ThumbsDown size={16} />
				) : null}
				{p.mine === grades[j] ? "✓ " : ""}
				{reactions[j]} · {p.totals[j]}
			</button>
		);
	}
	return (
		<article className="socialCard" id={`peça-${target}-${p.item}`}>
			{p.reposts.length > 0 && (
				<small className="repostedBy">
					Republicat per {p.reposts.map((k) => v.teams[k].name).join(", ")} ·
					Autoria original: {t.name}
					{p.coauthor !== undefined ? ` i ${v.teams[p.coauthor].name}` : ""}
				</small>
			)}
			<div className="by">
				<Avatar index={t.avatar} photo={t.photo} />
				<div>
					<b>
						{t.name}
						{p.coauthor !== undefined ? ` i ${v.teams[p.coauthor].name}` : ""}
					</b>
					<small>
						{p.editorial === "comunicat"
							? "ArrelsX · Comunicat"
							: p.editorial === "mem"
								? "ArrelsGram · Mem"
								: p.story
									? "ArrelsGram · Història"
									: p.poll
										? "ArrelsX · Enquesta"
										: p.media?.kind === "foto"
											? "ArrelsGram"
											: p.media
												? "ArrelsTok"
												: "ArrelsX"}{" "}
					</small>
				</div>
			</div>
			{p.story && (
				<small className="storyStamp">
					Disponible fins al final d’aquesta ronda
				</small>
			)}
			<Player key={p.media?.id} p={p} target={target} />
			<p
				className={p.editorial === "comunicat" ? "officialCopy" : "socialCopy"}
			>
				{p.body}
			</p>
			{p.poll && (
				<ul className="pollOptions">
					{p.poll.options.map((option, k) => {
						const count = p.poll?.counts?.[k];
						return (
							<li key={option}>
								{wall &&
								v.role === "principal" &&
								target !== v.me &&
								p.coauthor !== v.me &&
								!v.box?.task ? (
									<button
										type="button"
										aria-pressed={p.poll?.mine === k}
										onClick={() => send("pollVote", { ...args, grade: k })}
									>
										{option}
									</button>
								) : (
									<span>{option}</span>
								)}
								{count !== undefined && (
									<small>
										{count} {count === 1 ? "vot" : "vots"}
									</small>
								)}
							</li>
						);
					})}
				</ul>
			)}
			{p.reported && cap && <b>Avís de moderació</b>}
			{cap && (
				<button
					type="button"
					className="link danger"
					onClick={() => send("hide", args)}
				>
					Retira
				</button>
			)}
			{wall && (
				<>
					{p.audience && (
						<small className="socialLikes">
							<Heart size={14} /> {p.audience.likes.toLocaleString("ca-ES")}{" "}
							m’agrades del públic
						</small>
					)}
					<div className="respond postActions">
						{canReact && (
							<>
								{react(0)}
								{react(1)}
							</>
						)}
						<button
							type="button"
							aria-expanded={reopened}
							onClick={() => showComments(!comments)}
						>
							<MessageCircle size={16} /> Comentaris ({p.comments.length})
						</button>
						{canRepost && (
							<button
								type="button"
								aria-pressed={p.reposts.includes(v.me)}
								onClick={() =>
									send("repost", { ...args, accept: !p.reposts.includes(v.me) })
								}
							>
								<Repeat2 size={16} />
								{p.reposts.includes(v.me)
									? "Retira la republicació"
									: "Republica"}
							</button>
						)}
					</div>
					{reopened && (
						<div className="postComments">
							{p.comments.map((a) => (
								<div className="reply" key={a.index}>
									<b>{a.author}</b> {a.body}
									{a.reported && <strong> · Avís</strong>}
									<button
										type="button"
										className="link"
										onClick={() =>
											send(cap ? "hideComment" : "flagComment", {
												...args,
												comment: a.index,
											})
										}
									>
										{cap ? "Retira el comentari" : "Avisa sobre el comentari"}
									</button>
								</div>
							))}
							{team && !v.box?.task && !v.teams[v.me].skipped && (
								<>
									<details className="commentTemplates">
										<summary>Plantilles</summary>
										<select
											aria-label="Plantilles de comentari"
											value=""
											onChange={(e) => edit(e.target.value)}
										>
											<option value="" disabled>
												Tria una plantilla…
											</option>
											{[
												"Què faríeu diferent la pròxima vegada?",
												"Ens hi sumem!",
												"Podeu compartir la font?",
												"No hi estem d’acord perquè…",
											].map((x) => (
												<option key={x}>{x}</option>
											))}
										</select>
									</details>
									<textarea
										aria-label="Comentari"
										placeholder="Escriu un comentari…"
										maxLength={180}
										value={body}
										onChange={(e) => edit(e.target.value)}
									/>
									<button
										type="button"
										className="link"
										disabled={!body.trim()}
										onClick={async () => {
											if (await send("comment", { ...args, body })) edit("");
										}}
									>
										<SendIcon size={16} />
										Envia el comentari
									</button>
								</>
							)}
						</div>
					)}
					<details className="postMore">
						<summary>Més opcions</summary>
						{canReact && (
							<div className="respond">{[2, 3, 4, 5, 6].map(react)}</div>
						)}
						<Audience data={p.audience} />
						<Thread v={v} send={send} target={target} item={p.item} />
						{team && (
							<button
								type="button"
								className="link"
								onClick={() => send("report", args)}
							>
								<Flag size={14} /> Avisa un cap
							</button>
						)}
					</details>
				</>
			)}
		</article>
	);
}

export function ProfilePhoto({ v, send }: { v: View; send: Send }) {
	const [busy, wait] = useState(false);
	const [notice, setNotice] = useState("");
	const team = v.teams[v.me];
	async function upload(file: File) {
		wait(true);
		setNotice("");
		try {
			if (file.size > 12000000) throw Error("Tria una foto de menys de 12 MB.");
			const image = await createImageBitmap(file);
			const canvas = document.createElement("canvas");
			canvas.width = 384;
			canvas.height = 384;
			try {
				const context = canvas.getContext("2d");
				if (!context) throw Error("La càmera o la galeria no són compatibles.");
				const size = Math.min(image.width, image.height);
				context.drawImage(
					image,
					(image.width - size) / 2,
					(image.height - size) / 2,
					size,
					size,
					0,
					0,
					384,
					384,
				);
			} finally {
				image.close();
			}
			const blob = await new Promise<Blob | null>((resolve) =>
				canvas.toBlob(resolve, "image/jpeg", 0.85),
			);
			if (!blob) throw Error("No s’ha pogut preparar la foto.");
			const response = await fetch(endpoint, {
				method: "POST",
				headers: { "x-viral-media": "avatar" },
				body: blob,
			});
			const result = await response.json();
			if (!response.ok || !result.saved)
				throw Error(result.error || "No s’ha pogut desar la foto.");
			await send("sync");
			setNotice("Foto de perfil actualitzada.");
		} catch (error) {
			setNotice(
				error instanceof Error
					? error.message
					: "No s’ha pogut llegir la foto.",
			);
		} finally {
			wait(false);
		}
	}
	return (
		<div className="profilePhoto">
			{v.media ? (
				<>
					<label>
						Foto de perfil
						<input
							type="file"
							accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
							disabled={busy}
							onChange={(event) => {
								const file = event.target.files?.[0];
								event.target.value = "";
								if (file) void upload(file);
							}}
						/>
					</label>
					<small>
						La foto es mostra als membres de la sala. Trieu una imatge que
						tingueu permís per compartir.
					</small>
				</>
			) : (
				<small>
					El cap ha d’activar les fotos i vídeos perquè pugueu posar una imatge
					pròpia.
				</small>
			)}
			{team.photo && (
				<button
					type="button"
					className="link"
					disabled={busy}
					onClick={async () => {
						if (await send("clearPhoto")) setNotice("Foto de perfil retirada.");
					}}
				>
					Treu la foto de perfil
				</button>
			)}
			<p role="status">{busy ? "Preparant la miniatura…" : notice}</p>
		</div>
	);
}
