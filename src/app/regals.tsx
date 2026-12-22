import { Gift, SlidersHorizontal, Swords } from "lucide-react";
import { type ReactNode, useState } from "react";
import {
	type Activation,
	type admin,
	catalog,
	defaults,
	type Origin,
	type personal,
	rarities,
	type SendGift,
	type Settings,
	settings,
	useful,
} from "../game/regals";

const names = (code: string) => catalog.find((x) => x.fitxa === code);
type Teams = { name: string }[];
const labels = {
	minutes: "Minuts de creació",
	limit: "Regals manuals per equip · 0 sense límit",
	individual: "Situació individual",
	event: "Esdeveniment entre rondes",
	campaign: "Oferta addicional",
	expense: "Despesa imprevista",
	positiveBase: "Base viral positiva",
	negativeBase: "Base viral negativa",
	small: "Pes de ×2",
	medium: "Pes de ×5",
	large: "Pes de ×10",
	viral: "Límit de viralitat",
	social: "Límit social per signe",
	preference: "Preferències dels remitents",
	easy: "Missió fàcil",
	mission: "Missió mitjana",
	hard: "Missió difícil",
	surprise: "Missió sorpresa",
};
const origins = {
	facil: "Missió fàcil",
	mitjana: "Missió mitjana",
	dificil: "Missió difícil",
	sorpresa: "Missió sorpresa",
	esdeveniment: "Esdeveniment",
	ordinaria: "Situació",
	secreta: "Opció secreta",
	personatge: "Personatge o cau",
	cap: "Cap",
};
export function validSettings(x: Settings) {
	try {
		settings(x);
		return true;
	} catch {
		return false;
	}
}
export function Advanced({
	value: v,
	set,
}: {
	value: Settings;
	set: (x: Settings) => void;
}) {
	const [open, show] = useState(false);
	const number = (
		name: string,
		value: number,
		update: (n: number) => void,
		min = 0,
		max = 100,
	) => (
		<label className="adjust" key={name}>
			{name}
			<input
				type="number"
				min={min}
				max={max}
				value={value}
				onChange={(e) => update(Number(e.target.value))}
			/>
		</label>
	);
	return (
		<section className="kit giftPanel">
			<details onToggle={(e) => show(e.currentTarget.open)}>
				<summary>
					<SlidersHorizontal /> Opcions avançades
				</summary>
				{open && (
					<>
						<small>
							La configuració inicial ja permet jugar. Els percentatges van de 0
							a 100.
						</small>
						<label>
							Freqüència de regals
							<select
								value={v.mode}
								onChange={(e) =>
									set({ ...v, mode: e.target.value as Settings["mode"] })
								}
							>
								{Object.entries({
									escas: "Escassa",
									normal: "Normal",
									generos: "Generosa",
									caotic: "Caòtica",
								}).map(([k, x]) => (
									<option key={k} value={k}>
										{x}
									</option>
								))}
							</select>
						</label>
						<label className="tick">
							<input
								type="checkbox"
								checked={v.manual}
								onChange={(e) => set({ ...v, manual: e.target.checked })}
							/>{" "}
							Els equips activen els premis manuals. Les variants sempre demanen
							una decisió, excepte l’escut.
						</label>
						{(Object.keys(labels) as (keyof typeof labels)[]).map((k) =>
							number(
								labels[k] + (k === "limit" || k === "minutes" ? "" : " (%)"),
								v[k],
								(n) => set({ ...v, [k]: n }),
								k === "minutes" ? 1 : 0,
								k === "minutes" ? 10 : k === "limit" ? 99 : 100,
							),
						)}
						<details>
							<summary>Dificultat de les missions inicials</summary>
							<small>Només canvia la probabilitat i la raresa del regal.</small>
							{[1, 2, 3].map((n) => (
								<label key={n}>
									Missió {n}
									<select
										value={v.difficulty[n - 1]}
										onChange={(e) =>
											set({
												...v,
												difficulty: v.difficulty.map((d, i) =>
													i === n - 1
														? (e.target.value as Settings["difficulty"][number])
														: d,
												),
											})
										}
									>
										<option value="facil">Fàcil</option>
										<option value="mitjana">Mitjana</option>
										<option value="dificil">Difícil</option>
									</select>
								</label>
							))}
						</details>
						<details>
							<summary>Rareses per origen</summary>
							<small>La suma de cada fila ha de ser 100.</small>
							{(Object.keys(origins) as Origin[]).map((k) => (
								<fieldset key={k}>
									<legend>
										{origins[k]} · {v.weights[k].reduce((a, b) => a + b, 0)}%
									</legend>
									{rarities.map((x, j) =>
										number(x, v.weights[k][j], (n) =>
											set({
												...v,
												weights: {
													...v.weights,
													[k]: v.weights[k].map((w, i) => (i === j ? n : w)),
												},
											}),
										),
									)}
								</fieldset>
							))}
						</details>
						<details>
							<summary>Probabilitat de regal per carta</summary>
							{Object.entries(v.bases).map(([k, n]) =>
								number(`${k} (%)`, n, (a) =>
									set({ ...v, bases: { ...v.bases, [k]: a } }),
								),
							)}
						</details>
						<button type="button" onClick={() => set(defaults)}>
							Restaura els valors inicials
						</button>
					</>
				)}
			</details>
			{!validSettings(v) && (
				<p role="alert">
					Revisa les xifres. Els tres pesos virals han de sumar 100, igual que
					cada fila de rareses.
				</p>
			)}
		</section>
	);
}
export function Give({
	data,
	teams,
	count,
	send,
	remove,
	locked = [],
}: {
	data: NonNullable<ReturnType<typeof admin>>;
	teams: Teams;
	count: number;
	send: (x: SendGift) => Promise<boolean>;
	remove: (i: number) => void;
	locked?: boolean[];
}) {
	const [to, choose] = useState<number[]>([]),
		[code, select] = useState("random"),
		[round, schedule] = useState(data.round),
		[reason, why] = useState(""),
		[sender, from] = useState(""),
		[message, write] = useState(""),
		[pending, wait] = useState(false),
		[status, say] = useState("");
	const now = round === data.round;
	const ready =
		to.length > 0 &&
		reason.trim() &&
		(!now || !to.some((i) => locked[i])) &&
		(!names(code) || useful(code, round, count));
	return (
		<section className="kit giftPanel">
			<details>
				<summary>
					<Gift /> Reparteix regals
				</summary>
				<small>
					Registre privat dels caps ·{" "}
					{data.limit ? `Màxim ${data.limit} per canal` : "Sense límit manual"}
				</small>
				<label>
					Quan
					<select
						value={round}
						onChange={(e) => schedule(Number(e.target.value))}
					>
						{Array.from(
							{ length: count - data.round },
							(_, i) => data.round + i,
						).map((n) => (
							<option key={n} value={n}>
								{n !== data.round ? `Ronda ${n + 1}` : "Ara"}
							</option>
						))}
					</select>
				</label>
				<fieldset>
					<legend>Destinataris · regals rebuts</legend>
					{teams.map((t, i) => (
						<label key={t.name} className="tick">
							<input
								type="checkbox"
								checked={to.includes(i)}
								onChange={(e) =>
									choose(
										e.target.checked ? [...to, i] : to.filter((k) => k !== i),
									)
								}
							/>
							{t.name} · {data.counts[i]}
							{now && locked[i] && " · torn tancat"}
						</label>
					))}
				</fieldset>
				{to.some((i) => data.counts[i] + 1 - Math.min(...data.counts) >= 2) && (
					<p role="status">
						Aquest repartiment pot ampliar la diferència de regals entre equips.
					</p>
				)}
				<label>
					Objecte
					<select value={code} onChange={(e) => select(e.target.value)}>
						<option value="random">Aleatori</option>
						{rarities.map((x) => (
							<option key={x} value={x}>
								Aleatori · {x}
							</option>
						))}
						{catalog.map((x) => (
							<option
								key={x.fitxa}
								value={x.fitxa}
								disabled={!useful(x.fitxa, round, count)}
							>
								{x.fitxa} · {x.nom}
							</option>
						))}
					</select>
				</label>
				<small>
					{names(code)?.efecte ??
						"El sorteig ordinari exclou les variants. Tria-les pel nom."}
				</small>
				<label>
					Motiu privat obligatori
					<input
						maxLength={120}
						value={reason}
						onChange={(e) => why(e.target.value)}
					/>
				</label>
				<label>
					Remitent fictici
					<input
						placeholder="Arrels"
						maxLength={32}
						value={sender}
						onChange={(e) => from(e.target.value)}
					/>
				</label>
				<label>
					Missatge privat
					<input
						maxLength={180}
						value={message}
						onChange={(e) => write(e.target.value)}
					/>
				</label>
				<button
					type="button"
					disabled={!ready || pending}
					onClick={async () => {
						wait(true);
						try {
							const ok = await send({
								to,
								round,
								code,
								reason,
								sender,
								message,
							});
							if (ok) {
								say(
									(now ? "Enviat" : "Programat") +
										" · " +
										to.map((i) => teams[i].name).join(", "),
								);
								choose([]);
								why("");
								write("");
							} else say("No s’ha confirmat l’entrega.");
						} finally {
							wait(false);
						}
					}}
				>
					{now ? "Envia el regal" : "Programa el regal"}
				</button>
				<small role="status">{status}</small>
				<h3>Historial de regals</h3>
				{!data.records.length && <small>Sense entregues manuals.</small>}
				{data.records
					.slice()
					.reverse()
					.map((e) => (
						<div key={e.id}>
							<b>
								{teams[e.to].name} · {names(e.code)?.nom}
							</b>
							<small>
								R{e.round + 1} · {e.author} · {e.status} {e.by && `per ${e.by}`}
							</small>
							<small>
								{e.reason} · {e.sender} {e.message}
							</small>
							{["rebut", "pendent"].includes(e.status) ? (
								<button
									type="button"
									onClick={() => {
										if (confirm("Retirar aquest regal sense utilitzar?"))
											remove(e.id);
									}}
								>
									Retira el regal
								</button>
							) : (
								e.status === "usat" && (
									<small>
										Aplicat. Per compensar-lo, registra una altra entrega amb el
										motiu.
									</small>
								)
							)}
						</div>
					))}
			</details>
		</section>
	);
}
export function Bag({
	data,
	teams,
	i,
	round,
	count,
	use,
	reply,
}: {
	data: NonNullable<ReturnType<typeof personal>>;
	teams: Teams;
	i: number;
	round: number;
	count: number;
	use: (x: Activation) => void;
	reply: (v: boolean) => void;
}) {
	const [target, pick] = useState(i === 0 ? 1 : 0),
		[source, set] = useState(-1);
	return (
		<section className="kit giftPanel">
			{data.challenges.map((c) => (
				<div key={`${c.from}-${c.round}`}>
					<b>
						{names(c.code)?.nom} · {teams[c.from === i ? c.to : c.from].name}
					</b>
					{c.status === "pendent" && c.to === i ? (
						<>
							<p>{names(c.code)?.efecte}</p>
							{c.quote && <blockquote>{c.quote}</blockquote>}
							<small>
								Si accepteu, feu la rèplica a la principal d’aquesta ronda.
								Sense cost si rebutgeu.
							</small>
							<button type="button" onClick={() => reply(true)}>
								Accepta el repte
							</button>{" "}
							<button type="button" onClick={() => reply(false)}>
								Rebutja
							</button>
						</>
					) : (
						<small>
							{c.status === "acceptat"
								? "Repte acceptat. A la principal, " +
									({
										V01: "feu una broma fictícia entre canals.",
										V02: "expliqueu si manteniu la posició anterior o matiseu-la.",
										V03: "reprengueu el debat amb una nova rèplica.",
										V04: "defenseu posicions contràries.",
									}[c.code] ?? "feu la rèplica.")
								: c.status === "bloquejat"
									? "Intervenció bloquejada."
									: c.status === "rebutjat"
										? "Proposta rebutjada."
										: c.round > round
											? "Proposta per a la ronda següent."
											: "Pendent de resposta. Prepareu la vostra part."}
						</small>
					)}
				</div>
			))}
			<details data-app="gifts">
				<summary>
					<Gift /> Regals · {data.bag.length}
				</summary>
				<small>
					{data.used
						? "Ja heu activat un objecte aquesta ronda."
						: !data.bag.length
							? "Encara no teniu cap regal. Aquí trobareu els objectes que rebeu durant la partida."
							: "Podeu activar un objecte per ronda. Els reptes es juguen a la ronda següent."}
				</small>
				{data.bag.map((e) => {
					const x = names(e.code);
					if (!x) return null;
					const auto = x.activacio === "Automàtica",
						challenge = e.code.startsWith("V") && !auto,
						ref = ["V02", "V03"].includes(e.code);
					const sources = data.history.flatMap((row, n) =>
						row[target] && (e.code !== "V03" || row[i]) ? [n] : [],
					);
					return (
						<div key={e.id}>
							<b>
								{x.nom} · {x.raresa}
							</b>
							<small>
								De {e.sender} · {e.message}
							</small>
							<p>{x.efecte}</p>
							{challenge && (
								<label>
									Canal rival
									<select
										value={target}
										onChange={(e) => {
											pick(Number(e.target.value));
											set(-1);
										}}
									>
										{teams.map(
											(t, j) =>
												i !== j && (
													<option key={t.name} value={j}>
														{t.name}
													</option>
												),
										)}
									</select>
								</label>
							)}
							{ref && (
								<label>
									Publicació anterior
									<select
										value={source}
										onChange={(e) => set(Number(e.target.value))}
									>
										<option value={-1}>Tria la ronda</option>
										{sources.map((n) => (
											<option key={n} value={n}>
												Ronda {n + 1}
											</option>
										))}
									</select>
									{!sources.length && (
										<small>Encara no hi ha cap peça compatible.</small>
									)}
								</label>
							)}
							{auto ? (
								<small>Automàtic</small>
							) : (
								<button
									type="button"
									disabled={
										data.used ||
										!useful(e.code, round, count) ||
										(ref && !sources.includes(source))
									}
									onClick={() => use({ id: e.id, target, source })}
								>
									{challenge ? "Proposa el repte" : "Activa l’objecte"}
								</button>
							)}
						</div>
					);
				})}
			</details>
		</section>
	);
}
export function Spotlight({
	code,
	children,
}: {
	code: string;
	children: ReactNode;
}) {
	return (
		<aside className="kit giftPanel">
			<strong>
				<Swords size={16} /> {names(code)?.nom}
			</strong>
			{children}
		</aside>
	);
}
