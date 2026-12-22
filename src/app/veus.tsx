import {
	BadgeCheck,
	Flag,
	Heart,
	MessageCircle,
	Radio,
	Tent,
	ThumbsDown,
	UsersRound,
} from "lucide-react";
import { useState } from "react";
import type { Line, Profile } from "../game/veus";
import type { Cmd, View } from "../server/sala";

type Props = {
	v: View;
	send: (op: string, fields?: Partial<Cmd>) => Promise<boolean>;
};
type Data = NonNullable<View["voices"]>;
type Note = Data["notes"][number];
function Avatar({ p }: { p: Profile }) {
	return (
		<span className="voiceAvatar" data-kind={p.kind}>
			{p.kind === "Cau" ? (
				<Tent />
			) : p.kind.startsWith("Mitjà") ? (
				<Radio />
			) : (
				p.name
					.split(" ")
					.slice(0, 2)
					.map((x) => x[0])
					.join("")
			)}
		</span>
	);
}
export function Voice({
	p,
	line,
	children,
}: {
	p: Profile | undefined;
	line: Line;
	children?: React.ReactNode;
}) {
	if (!p) return null;
	return (
		<section className="voiceNote">
			<details>
				<summary>
					<Avatar p={p} />
					<span>
						<b>
							{p.name} <BadgeCheck aria-label="Compte fictici" size={16} />
						</b>
						<small>
							@{p.handle} · {p.kind === "Cau" ? "Cau fictici" : "Ficció"}
						</small>
					</span>
				</summary>
				<p>{p.bio}</p>
				<small>
					{p.network}
					{p.followers !== null &&
						` · ${p.followers.toLocaleString("ca-ES")} seguidors`}
				</small>
			</details>
			<p>
				<strong>{line.action}</strong> {line.body}
			</p>
			{children}
		</section>
	);
}
export function Thread({
	v,
	send,
	target = -1,
	item = 0,
}: { target?: number; item?: number } & Props) {
	const data = v.voices;
	if (!data) return null;
	return data.notes
		.filter((n) => n.target === target && n.item === item)
		.map((n) => (
			<NoteCard
				v={v}
				send={send}
				data={data}
				key={[n.index, n.revision, v.round].join("-")}
				n={n}
			/>
		));
}
function NoteCard({ v, send, n, data }: Props & { n: Note; data: Data }) {
	const p = data.roster.find((a) => a.id === n.actor);
	const args = { target: n.index, version: n.revision, name: n.actor };
	const [body, set] = useState("");
	const cap = v.role === "cap";
	if (!p) return null;
	return (
		<Voice p={p} line={n}>
			{cap ? (
				<>
					<small>
						{n.by ? `Publicat per ${n.by}` : "Automàtic"}
						{n.flagged ? " · Avís de moderació" : ""}
					</small>
					<div className="voiceBtns">
						<button type="button" onClick={() => send("voiceHide", args)}>
							Retira el missatge
						</button>
						{p.control?.free && (
							<button
								type="button"
								onClick={() => send("voiceTake", { name: n.actor })}
							>
								Interpreta @{p.handle}
							</button>
						)}
					</div>
					{p.control?.mine && (
						<details>
							<summary>Edita el missatge</summary>
							<form
								onSubmit={(e) => {
									e.preventDefault();
									if (
										confirm(
											"En editar es retiraran les respostes i reaccions anteriors. Continuem?",
										)
									)
										send("voiceEdit", {
											...args,
											body: String(new FormData(e.currentTarget).get("text")),
										});
								}}
							>
								<textarea
									name="text"
									aria-label="Nou text del compte"
									required
									maxLength={180}
									defaultValue={n.body}
								/>
								<button type="submit">Desa el missatge</button>
							</form>
						</details>
					)}
				</>
			) : (
				<>
					<small>
						Afinitat · {p.relation}
						{p.exact !== undefined && ` (${p.exact})`}
					</small>
					<div className="voiceBtns">
						{[1, -2].map((grade) => (
							<button
								type="button"
								key={grade}
								aria-label={`${grade === 1 ? "M’agrada" : "No m’agrada"} de @${p.handle}`}
								disabled={!data.canVote}
								aria-pressed={n.mine === grade}
								onClick={() =>
									send("voiceVote", {
										...args,
										grade: n.mine === grade ? 0 : grade,
										previous: n.mine,
									})
								}
							>
								{grade === 1 ? <Heart size={16} /> : <ThumbsDown size={16} />}
								{grade === 1 ? n.likes : n.dislikes}
							</button>
						))}
						<button
							type="button"
							aria-label="Avisa els caps del missatge"
							disabled={n.flagged}
							onClick={() => send("voiceFlag", args)}
						>
							<Flag size={14} />
							{n.flagged ? "Avisat" : "Avisa"}
						</button>
					</div>
				</>
			)}
			<details open={(cap && n.flagged) || undefined}>
				<summary>
					<MessageCircle size={16} /> Respostes ({n.replies.length})
				</summary>
				{n.replies.map((x) => (
					<p key={x.team}>
						<b>{v.teams[x.team].name}</b> {x.body}{" "}
						{cap && (
							<button
								type="button"
								onClick={() =>
									send("voiceRemoveReply", { ...args, item: x.index })
								}
							>
								Retira la resposta
							</button>
						)}
					</p>
				))}
				{!cap && data.canReply && !n.answered && (
					<form
						onSubmit={async (e) => {
							e.preventDefault();
							if (await send("voiceReply", { ...args, body })) set("");
						}}
					>
						<textarea
							required
							maxLength={140}
							aria-label={`Resposta a @${p.handle}`}
							value={body}
							placeholder="Una resposta pública per equip"
							onChange={(e) => set(e.target.value)}
						/>
						<button type="submit" disabled={!body.trim()}>
							Respon a @{p.handle}
						</button>
					</form>
				)}
			</details>
		</Voice>
	);
}
export function Directory({ v }: { v: View }) {
	const [general, toggle] = useState(true);
	if (!v.voices) return null;
	const people = v.voices.roster;
	const list = [
		...v.teams.map((t) => ({
			name: t.name,
			label: "Equip",
			followers: t.values[0].value,
		})),
		...people
			.filter((x) => general && x.followers !== null)
			.map((x) => ({
				name: x.name,
				label: "Personatge",
				followers: x.followers ?? 0,
			})),
	].sort((a, b) => b.followers - a.followers);
	return (
		<details className="directory">
			<summary>
				<UsersRound size={18} /> Perfils i classificació
			</summary>
			<div className="voiceBtns">
				{["General", "Equips"].map((x, i) => (
					<button
						type="button"
						key={x}
						aria-pressed={general === (i === 0)}
						onClick={() => toggle(i === 0)}
					>
						{x}
					</button>
				))}
			</div>
			<small>Per seguidors. Només els equips poden guanyar per missions.</small>
			{list.map((t) => (
				<p key={t.label + t.name}>
					<span>
						{t.name}
						<small>{t.label}</small>
					</span>
					<b>{t.followers.toLocaleString("ca-ES")}</b>
				</p>
			))}
			<h3>Comptes de ficció</h3>
			{people.map((p) => (
				<details key={p.id}>
					<summary>
						<Avatar p={p} />
						{p.name}
					</summary>
					<p>
						@{p.handle} · {p.kind}
					</p>
					<p>{p.bio}</p>
					<small>
						Afinitat · {p.relation} {p.exact}
					</small>
				</details>
			))}
		</details>
	);
}
export function Studio({ v, send }: Props) {
	const data = v.voices;
	const [actor, pick] = useState(""),
		[address, select] = useState("-1:0"),
		[message, write] = useState("");
	if (!data || v.role !== "cap") return null;
	const p =
		data.roster.find((x) => x.id === actor) ??
		data.roster.find((x) => x.control?.mine) ??
		data.roster.find((x) => x.active);
	if (!p?.control) return null;
	const owner = p.control;
	const [target, item] = address.split(":").map(Number);
	const visible = v.teams.flatMap((t, k) =>
		t.posts
			.filter((n) => !n.hidden)
			.map((n) => ({
				key: [k, n.item].join(":"),
				name: `${t.name} · Peça ${n.item + 1}`,
			})),
	);
	return (
		<details className="desk studio">
			<summary>
				<Radio /> Comptes de ficció{" "}
				{data.notes.some((n) => n.flagged) && "· Avís"}
			</summary>
			<label>
				Interpreta un compte
				<select
					value={p.id}
					onChange={(e) => {
						pick(e.target.value);
						write("");
					}}
				>
					{[...data.roster]
						.sort((a, b) => Number(b.active) - Number(a.active))
						.map((a) => (
							<option key={a.id} value={a.id}>
								{a.name}
								{a.control?.owner
									? ` · ${a.control.owner}`
									: a.active
										? " · Actiu"
										: ""}
							</option>
						))}
				</select>
			</label>
			<p>{p.bio}</p>
			<small>
				{owner.voice} {owner.goal}
			</small>
			<div className="voiceBtns">
				{owner.mine ? (
					<button
						type="button"
						onClick={() => send("voiceRelease", { name: p.id })}
					>
						Torna al mode automàtic
					</button>
				) : owner.free ? (
					<button
						type="button"
						onClick={() => send("voiceTake", { name: p.id })}
					>
						Assumeix el control
					</button>
				) : (
					<b>En mans de {owner.owner}</b>
				)}
			</div>
			{owner.mine &&
				(v.phase !== "mur" ? (
					<p>Automatització aturada. Podràs escriure quan s’obri el mur.</p>
				) : (
					<form
						onSubmit={async (e) => {
							e.preventDefault();
							if (
								await send("voicePost", {
									name: p.id,
									body: message,
									version: data.count,
									target,
									item,
									choice:
										target < 0
											? "Publicació"
											: String(new FormData(e.currentTarget).get("action")),
								})
							)
								write("");
						}}
					>
						<label>
							Destinació
							<select value={address} onChange={(e) => select(e.target.value)}>
								<option value="-1:0">Publicació pròpia</option>
								{visible.map((x) => (
									<option key={x.key} value={x.key}>
										{x.name}
									</option>
								))}
							</select>
						</label>
						{target >= 0 && (
							<label>
								Interacció
								<select name="action">
									{[
										"Respon",
										"Comparteix",
										"M’agrada",
										"No m’agrada",
										"Proposa col·laborar",
									].map((x) => (
										<option key={x}>{x}</option>
									))}
								</select>
							</label>
						)}
						<label>
							Text públic de @{p.handle}
							<textarea
								maxLength={180}
								value={message}
								onChange={(e) => write(e.target.value)}
							/>
						</label>
						<button
							type="submit"
							disabled={
								!message.trim() ||
								(data.count ?? 0) >= 8 ||
								data.notes.some(
									(n) =>
										n.actor === p.id && n.target === target && n.item === item,
								) ||
								(target >= 0 && !visible.some((x) => x.key === address))
							}
						>
							Publica com a @{p.handle}
						</button>
						<small>
							Una intervenció per compte i destinació. Fins a vuit per ronda.
							Eviteu dades personals i informació privada.
						</small>
					</form>
				))}
			{data.log?.length ? (
				<details>
					<summary>Activitat dels caps</summary>
					{data.log.map((x, i) => (
						<small key={[x.at, x.actor, i].join("-")}>
							R{x.round + 1} · {x.by} ·{" "}
							{data.roster.find((a) => a.id === x.actor)?.name} ·{" "}
							{
								(
									{
										voiceTake: "Control manual",
										voiceRelease: "Automàtic",
										voiceEdit: "Edició",
										voicePost: "Publicació",
										voiceHide: "Retirada",
										voiceRemoveReply: "Resposta retirada",
									} as Record<string, string>
								)[x.op]
							}
						</small>
					))}
				</details>
			) : null}
		</details>
	);
}
