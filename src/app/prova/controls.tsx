"use client";

import { useState } from "react";
import { defaults } from "../../game/regals";
import { Advanced, validSettings } from "../regals";
import type { View } from "../../server/sala";
import { testCapCounts, testRoundCounts, testTeamCounts } from "./rols";

async function localCommand(payload: {
	op: string;
	role?: string;
	count?: number;
	teams?: number;
	caps?: number;
	media?: boolean;
	config?: typeof defaults;
}) {
	const response = await fetch("/api/prova", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	if (!response.ok) throw Error(data.error ?? "No s’ha pogut obrir la prova.");
}

export function TestRoomSetup({ video }: { video: boolean }) {
	const [count, setCount] = useState(6);
	const [teams, setTeams] = useState(4);
	const [caps, setCaps] = useState(2);
	const [config, configure] = useState(defaults);
	const [media, setMedia] = useState(true);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	async function open(op: string) {
		setBusy(true);
		setError("");
		try {
			await localCommand(
				op === "create"
					? {
							op,
							count,
							teams,
							caps,
							media,
							config: count >= 5 ? config : undefined,
						}
					: { op },
			);
			location.assign("/sala");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Error de sala.");
			setBusy(false);
		}
	}
	return (
		<section className="panel testSetup">
			<h1>Prova VIRAL! en un navegador</h1>
			<p>
				Canvia entre els caps, els equips, els seus ajudants i ArrelsLive. Amb
				sis rondes pots provar també missions, campanyes, botiga i regals.
			</p>
			<label>
				Rondes de prova
				<select
					value={count}
					disabled={busy}
					onChange={(e) => setCount(Number(e.target.value))}
				>
					{testRoundCounts.map((n) => (
						<option key={n} value={n}>
							{n} rondes
						</option>
					))}
				</select>
			</label>
			<label>
				Equips de prova
				<select
					value={teams}
					disabled={busy}
					onChange={(e) => setTeams(Number(e.target.value))}
				>
					{testTeamCounts.map((n) => (
						<option key={n} value={n}>
							{n} equips
						</option>
					))}
				</select>
			</label>
			<label>
				Caps de prova
				<select
					value={caps}
					disabled={busy}
					onChange={(e) => setCaps(Number(e.target.value))}
				>
					{testCapCounts.map((n) => (
						<option key={n} value={n}>
							{n} caps
						</option>
					))}
				</select>
			</label>
			<label className="tick">
				<input
					type="checkbox"
					checked={media}
					disabled={busy}
					onChange={(e) => setMedia(e.target.checked)}
				/>
				Fotos i vídeos activats
			</label>
			{count >= 5 && <Advanced value={config} set={configure} />}
			<button
				className="cta"
				type="button"
				disabled={busy || (count >= 5 && !validSettings(config))}
				onClick={() => open("create")}
			>
				Crea una sala de prova
			</button>
			<button
				className="link"
				type="button"
				disabled={busy}
				onClick={() => open("resume")}
			>
				Reprèn la sala de prova
			</button>
			{error && <p role="alert">{error}</p>}
			<details>
				<summary>Què puc provar?</summary>
				<ul>
					<li>
						<b>Equips i ajudants.</b> Foto de perfil, adjunts, històries,
						enquestes, coautoria, reaccions i republicacions. L’ajudant pot
						proposar una resposta al principal.
					</li>
					<li>
						<b>Caps.</b> Moderació, dues notes per peça, pausa, canvis de
						notícia, regals, comptes ficticis i control d’ArrelsLive.
					</li>
					<li>
						<b>Temporada de 5 rondes o més.</b> Missions, botiga, ofertes,
						esdeveniments i reptes. Les ofertes i sorpreses depenen de la
						partida. Amb tres equips o més també pots provar un vot de desempat
						si hi ha empat.
					</li>
					<li>
						<b>ArrelsLive.</b> Canvia al rol del projector. Per deixar-lo obert
						mentre jugues, el cap pot prémer «Obre el projector» i enviar
						ArrelsLive a una altra pestanya del mateix navegador.
					</li>
				</ul>
			</details>
			<details>
				<summary>Fitxers de mostra</summary>
				<p>
					<a href="/prova-exemples/foto.png" download>
						Descarrega una foto de prova
					</a>
				</p>
				{video ? (
					<p>
						<a href="/prova-exemples/video.mp4" download>
							Descarrega un vídeo de prova
						</a>
					</p>
				) : (
					<p>
						Instal·la FFmpeg i ffprobe a l’ordinador del joc per generar i
						validar vídeos.
					</p>
				)}
			</details>
			<small>
				Crear una sala nova substitueix la prova anterior d’aquest navegador.
			</small>
		</section>
	);
}

export function TestRoleBar({
	roles,
}: {
	roles: NonNullable<View["practiceRoles"]>;
}) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const helpers = roles.filter((role) => role.role === "ajudant");
	async function switchRole(id: string) {
		setBusy(true);
		setError("");
		try {
			await localCommand({ op: "switch", role: id });
			location.assign("/sala");
		} catch (e) {
			setError(
				e instanceof Error ? e.message : "No s’ha pogut canviar el rol.",
			);
			setBusy(false);
		}
	}
	function button({ seat, label, active }: (typeof roles)[number]) {
		return (
			<button
				type="button"
				key={seat}
				disabled={busy}
				aria-pressed={active}
				onClick={() => {
					if (!active) void switchRole(seat);
				}}
			>
				{label}
			</button>
		);
	}
	return (
		<aside className="testRoles" aria-label="Mode de prova local">
			<div>
				<b>Mode de prova</b>
				<a href="/prova">Sales de prova</a>
			</div>
			<nav aria-label="Canvia de rol">
				<div className="testRoleGrid">
					{roles.filter((role) => role.role !== "ajudant").map(button)}
				</div>
				{helpers.length > 0 && (
					<details open={helpers.some((role) => role.active) || undefined}>
						<summary>Ajudants</summary>
						<div className="testRoleGrid">{helpers.map(button)}</div>
					</details>
				)}
			</nav>
			{error && <p role="alert">{error}</p>}
		</aside>
	);
}
