import { useState, useRef, useEffect } from "react";
import {
	Heart,
	UsersRound,
	ArrowUp,
	BookOpen,
	Camera,
	UserRound,
	Tent,
	Mountain,
	Zap,
	Music,
	Star,
	Flame,
	ChartColumn,
	Gift,
	Handshake,
	Mail,
	Newspaper,
	PenLine,
	ShoppingBag,
	Target,
	X,
} from "lucide-react";

export function Landscape() {
	return (
		<svg
			className="landscape"
			viewBox="0 0 360 218"
			preserveAspectRatio="xMidYMid slice"
			aria-hidden="true"
		>
			<rect width="360" height="218" fill="#f9af7c" />
			<circle cx="269" cy="69" r="45" fill="#ffdd89" />
			<path
				d="M0 104 70 52 102 76 172 16 226 77 251 55 332 99 360 68V218H0Z"
				fill="#b96047"
			/>
			<path d="m140 44 32-28 29 33-16-9-9 5-10-11-9 10-5-5Z" fill="#fff3cd" />
			<path d="M0 65Q60 60 162 106T360 82V218H0" fill="#23594f" />
			<path d="M0 131Q83 98 181 128T360 112V218H0Z" fill="#133f39" />
			<path d="M0 175Q128 113 360 152L360 218H0Z" fill="#9ab766" />
			<path d="M0 192Q128 141 360 189V218H0Z" fill="#548359" />
			<path
				d="M245 157Q198 175 245 184T293 218H172Q258 208 209 191T245 157Z"
				fill="#e9c78e"
			/>
			<g fill="#102f2e">
				<path d="M33 22 17 58h9L8 92h12L0 132h22L4 160h26v35h6v-35h27l-19-28h20L45 92h13L41 58h8ZM325 53l-14 32h7l-14 30h7l-17 32h28v26h6v-26h26l-15-32h8l-15-30h7Z" />
				<path d="M76 78 61 108h8l-16 31h20v23h5v-23h22l-16-31h7Z" />
			</g>
			<ellipse cx="149" cy="178" rx="72" ry="9" fill="#365b42" />
			<path d="m84 175 46-65 47 69Z" fill="#ffca64" />
			<path d="m130 110 61 9 44 52-58 8Z" fill="#da562a" />
			<path d="m105 176 25-53 24 55Z" fill="#5c3025" />
			<path d="M130 123v54l-14-1Z" fill="#fb9434" />
			<path d="m234 151 21-32 25 35Z" fill="#ffe189" />
			<path d="m255 119 26 5 26 26-27 4Z" fill="#ce5a34" />
			<path d="m245 152 10-26 10 27Z" fill="#703b2c" />
			<g fill="none" stroke="#1b3831" strokeWidth="1.7" strokeLinecap="round">
				<path d="M203 34q5-1 8 4 2-6 7-6M225 23q4-1 7 3 2-5 5-5M55 150l75-40 70 72M130 110l-2-5" />
			</g>
			<path d="M0 194q45-17 103 24H0Zm360-30q-35 6-78 54h78Z" fill="#112f2a" />
		</svg>
	);
}
export function Practice() {
	const dialog = useRef<HTMLDialogElement>(null);
	const [step, go] = useState(0);
	const [choice, choose] = useState<number | null>(null);
	const [text, write] = useState("");
	return (
		<>
			<button
				className="tryGame"
				type="button"
				onClick={() => {
					go(0);
					choose(null);
					write("");
					dialog.current?.showModal();
				}}
			>
				<BookOpen size={18} /> Prova una ronda
			</button>
			<dialog
				className="practice"
				onClose={() => {
					go(0);
					write("");
					choose(null);
				}}
				aria-labelledby="practice-title"
				ref={dialog}
			>
				<div className="inside">
					<button
						className="smallbtn close"
						type="button"
						aria-label="Surt de la pràctica"
						onClick={() => dialog.current?.close()}
					>
						<X size={18} />
					</button>
					<div className="kicker">Pràctica · {step + 1} de 3</div>
					<progress value={step + 1} max={3} />
					<div aria-live="polite">
						<h2 id="practice-title">
							{
								[
									"El sorteig sense bases",
									"Escriviu la resposta",
									"Ja sabeu jugar!",
								][step]
							}
						</h2>
						{step === 0 ? (
							<>
								<p>
									Una marca us demana que anuncieu un sorteig, però encara no ha
									publicat les normes. Què fareu?
								</p>
								{[
									"Demanem les bases abans de publicar.",
									"Anunciem el sorteig avui mateix.",
								].map((x, i) => (
									<button
										type="button"
										className="trialChoice"
										key={x}
										aria-pressed={choice === i}
										onClick={() => choose(i)}
									>
										{i ? "B" : "A"} · {x}
									</button>
								))}
								<small>
									És un assaig. Res del que feu aquí es desa o es publica.
								</small>
							</>
						) : step === 1 ? (
							<>
								<strong>
									{choice === 0
										? "Demanem les bases abans de publicar."
										: "Anunciem el sorteig avui mateix."}
								</strong>
								<label>
									Què diríeu als seguidors?
									<textarea
										maxLength={180}
										placeholder="Escriviu un missatge de prova"
										value={text}
										onChange={(e) => write(e.target.value)}
									/>
								</label>
							</>
						) : (
							<>
								<p className="brief">{text}</p>
								<p>
									{choice === 0
										? "Heu prioritzat la confiança. Potser perdreu la campanya, però eviteu prometre un premi sense garanties."
										: "La notícia pot atraure seguidors, però us poden reclamar unes normes que encara no teniu."}
								</p>
								<p>
									En una partida, dos caps valoren la resposta. Al mur veureu
									les conseqüències. <b>Guanya qui completa més missions.</b>
								</p>
							</>
						)}
					</div>
					<button
						type="button"
						className="trialNext"
						disabled={
							step === 0 ? choice === null : step === 1 ? !text.trim() : false
						}
						onClick={() =>
							step === 2 ? dialog.current?.close() : go(step + 1)
						}
					>
						{["Continua", "Veure el resultat", "Torna al joc"][step]}
					</button>
					{step > 0 && (
						<button type="button" className="link" onClick={() => go(step - 1)}>
							Enrere
						</button>
					)}
				</div>
			</dialog>
		</>
	);
}
const apps = [
	["news", "Notícia", Newspaper],
	["missions", "Missions", Target],
	["stats", "Stats", ChartColumn],
	["create", "Crear", PenLine],
	["media", "Foto i vídeo", Camera],
	["profile", "Perfil", UserRound],
	["mail", "Bústia", Mail],
	["shop", "Botiga", ShoppingBag],
	["pair", "Col·labora", Handshake],
	["gifts", "Regals", Gift],
] as const;
function visit(target: HTMLElement) {
	if (target instanceof HTMLDetailsElement) target.open = true;
	const focus = target.querySelector<HTMLElement>("summary") ?? target;
	focus.focus({ preventScroll: true });
	target.scrollIntoView({ block: "start" });
}
export function Desktop({
	done,
	mail,
	shopModal,
}: {
	done: number;
	mail?: number;
	shopModal?: boolean;
}) {
	const ref = useRef<HTMLDivElement>(null);
	return (
		<div ref={ref} className="osDesk" tabIndex={-1}>
			<div className="osScene">
				<Landscape />
				<div>
					<span>ARRELS OS</span>
					<strong>Debat i creació</strong>
					<small>{done} de 5 missions</small>
				</div>
			</div>
			<nav aria-label="Aplicacions d’Arrels OS" className="osApps">
				{apps.map(([id, name, Icon]) => (
					<button
						type="button"
						key={id}
						data-icon={id}
						onClick={() => {
							if (id === "shop" && shopModal) return openShop();
							const target = ref.current
								?.closest(".panel")
								?.querySelector<HTMLElement>(`[data-app="${id}"]`);
							if (target) visit(target);
						}}
					>
						<span>
							<Icon size={24} aria-hidden="true" />
							{id === "mail" && !!mail && <b>{mail}</b>}
						</span>
						{name}
					</button>
				))}
			</nav>
		</div>
	);
}
export function Dock() {
	const bar = useRef<HTMLDivElement>(null);
	const [visible, show] = useState(false);
	useEffect(() => {
		const apps = bar.current?.closest(".panel")?.querySelector(".osApps");
		if (!apps) return;
		const update = () => show(apps.getBoundingClientRect().bottom <= 0);
		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, []);
	return (
		<div ref={bar} className="osDock" hidden={!visible}>
			<button
				type="button"
				onClick={(e) => {
					const desk = e.currentTarget
						.closest(".panel")
						?.querySelector<HTMLElement>(".osDesk");
					if (desk) visit(desk);
				}}
			>
				<ArrowUp size={17} />
				Inici
			</button>
			<button
				type="button"
				onClick={(e) => {
					const target = e.currentTarget
						.closest(".panel")
						?.querySelector<HTMLElement>('[data-app="create"]');
					if (target) visit(target);
				}}
			>
				<PenLine size={17} />
				Respon
			</button>
			<button
				type="button"
				onClick={(e) => {
					const target = e.currentTarget
						.closest(".panel")
						?.querySelector<HTMLElement>('[data-app="missions"]');
					if (target) visit(target);
				}}
			>
				<Target size={17} />
				Missions
			</button>
		</div>
	);
}

export function StatMeter({
	diff = 0,
	name,
	stat,
	value,
}: {
	diff?: number;
	name: string;
	stat: string;
	value: number;
}) {
	if (
		!["popularitat", "polemica", "credibilitat", "salutMental"].includes(stat)
	)
		return null;
	return (
		<div className="statTrack">
			<meter
				className="statAccessible"
				aria-label={name}
				min={0}
				max={100}
				value={value}
			/>
			<span
				aria-hidden="true"
				className="statFill"
				data-from={diff ? Math.max(0, Math.min(100, value - diff)) : undefined}
				style={{ width: `${value}%` }}
			/>
		</div>
	);
}

export function WrittenFormat({
	format,
	checked,
	set,
}: {
	format: string;
	checked: boolean;
	set: (checked: boolean) => void;
}) {
	return (
		<label className="tick writtenFormat">
			<input
				type="checkbox"
				checked={checked}
				onChange={(event) => set(event.target.checked)}
			/>
			<span>
				<b>Alternativa escrita · {format}</b>
				<small>
					Descriviu la peça o escriviu-ne el guió per optar a la bonificació de
					format.
				</small>
			</span>
		</label>
	);
}

const avatars = [
	{ name: "Tenda", Icon: Tent },
	{ name: "Muntanya", Icon: Mountain },
	{ name: "Llamp", Icon: Zap },
	{ name: "Música", Icon: Music },
	{ name: "Estrella", Icon: Star },
	{ name: "Flama", Icon: Flame },
] as const;

export function Avatar({
	index = 0,
	photo,
}: {
	index?: number;
	photo?: string;
}) {
	const { Icon } = avatars[index] ?? avatars[0];
	return (
		<span className="gameAvatar" data-avatar={index} aria-hidden="true">
			{photo ? (
				// biome-ignore lint/performance/noImgElement: miniatura privada del servidor, integrada a la vista de sala
				<img src={photo} alt="" width={40} height={40} />
			) : (
				<Icon size={22} />
			)}
		</span>
	);
}

export function AvatarPicker({
	avatar,
	setAvatar,
}: {
	avatar: number;
	setAvatar: (value: number) => void;
}) {
	return (
		<fieldset className="avatarPicker">
			<legend>Avatar del canal</legend>
			<div>
				{avatars.map(({ name }, i) => (
					<button
						key={name}
						type="button"
						aria-pressed={i === avatar}
						onClick={() => setAvatar(i)}
					>
						<Avatar index={i} />
						{name}
					</button>
				))}
			</div>
		</fieldset>
	);
}

const compactCount = new Intl.NumberFormat("ca-ES", {
	notation: "compact",
	maximumFractionDigits: 1,
});
const exactCount = new Intl.NumberFormat("ca-ES", { maximumFractionDigits: 2 });
const counters = ["seguidors", "likes", "diners", "premis"] as const;
const meterOrder = ["popularitat", "polemica", "credibilitat", "salutMental"];
const compactOrder = [...meterOrder, ...counters];
export function Metrics({
	values,
	labels,
	compact = false,
}: {
	values: { key: string; value: number; diff: number }[];
	labels: Record<string, string>;
	compact?: boolean;
}) {
	const ordered = compact
		? [...values].sort(
				(a, b) => compactOrder.indexOf(a.key) - compactOrder.indexOf(b.key),
			)
		: values;
	return (
		<div className={compact ? "stats metrics metricsCompact" : "stats metrics"}>
			{ordered.map((x) => {
				const social = x.key === "seguidors" || x.key === "likes";
				const counter = counters.some((key) => key === x.key);
				const exact = exactCount.format(x.value);
				const abbreviated =
					(social && x.value >= 1000) ||
					(compact && x.key === "diners" && x.value >= 10000);
				return (
					<div
						key={x.key}
						className={counter ? "metricCount" : "metricBar"}
						data-stat={x.key}
					>
						<small title={labels[x.key]}>
							{compact && x.key === "salutMental" ? "Salut" : labels[x.key]}
						</small>
						<b title={abbreviated ? exact : undefined}>
							{x.key === "seguidors" ? (
								<UsersRound aria-hidden="true" size={17} />
							) : x.key === "likes" ? (
								<Heart aria-hidden="true" size={17} />
							) : null}
							{abbreviated ? (
								<>
									<span aria-hidden="true">{compactCount.format(x.value)}</span>
									<span className={compact ? "metricSrOnly" : "metricExact"}>
										{exact}
									</span>
								</>
							) : (
								exact
							)}
							{x.key === "diners" ? (
								" €"
							) : !counter ? (
								compact ? (
									""
								) : (
									<small> / 100</small>
								)
							) : (
								""
							)}
						</b>
						<StatMeter
							name={labels[x.key]}
							stat={x.key}
							value={x.value}
							diff={x.diff}
						/>
						{Math.abs(x.diff) > 0.001 && (
							<small
								title={exactCount.format(x.diff)}
								className={x.diff > 0 ? "up" : "down"}
							>
								{x.diff > 0 ? "+" : ""}
								{compact && Math.abs(x.diff) >= 1000
									? compactCount.format(x.diff)
									: exactCount.format(x.diff)}
							</small>
						)}
					</div>
				);
			})}
		</div>
	);
}

export function openShop() {
	document.querySelector<HTMLDialogElement>("#arrels-shop")?.showModal();
}
