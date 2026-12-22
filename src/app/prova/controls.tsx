"use client";

import { useState } from "react";
import { testRoles } from "./rols";

async function localCommand(payload: Record<string, string | number>) {
	const response = await fetch("/api/prova", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	if (!response.ok) throw Error(data.error ?? "No s’ha pogut obrir la prova.");
}

export function TestRoomSetup() {
	const [count, setCount] = useState(3);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	async function open(op: string) {
		setBusy(true);
		setError("");
		try {
			await localCommand({ op, count });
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
				Crea una sala amb dos caps i dos equips. Les fotos i els vídeos ja estan
				activats.
			</p>
			<label>
				Rondes de prova
				<select
					value={count}
					disabled={busy}
					onChange={(e) => setCount(Number(e.target.value))}
				>
					{[2, 3, 5, 6, 8].map((n) => (
						<option key={n} value={n}>
							{n} rondes
						</option>
					))}
				</select>
			</label>
			<button
				className="cta"
				type="button"
				disabled={busy}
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
			<small>
				Crear una sala nova substitueix la prova anterior d’aquest navegador.
			</small>
		</section>
	);
}

export function TestRoleBar({
	role,
	alias,
	team,
}: {
	role: string;
	alias: string;
	team: number;
}) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const active =
		role === "cap"
			? alias === "Cap 2"
				? "cap2"
				: "cap1"
			: team === 1
				? "rosa"
				: "groc";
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
	return (
		<aside className="testRoles" aria-label="Mode de prova local">
			<div>
				<b>Mode de prova</b>
				<a href="/prova">Sales de prova</a>
			</div>
			<nav aria-label="Canvia de rol">
				{testRoles.map(({ id, label }) => (
					<button
						type="button"
						key={id}
						disabled={busy}
						aria-pressed={id === active}
						onClick={() => {
							if (id !== active) void switchRole(id);
						}}
					>
						{label}
					</button>
				))}
			</nav>
			{error && <p role="alert">{error}</p>}
		</aside>
	);
}
