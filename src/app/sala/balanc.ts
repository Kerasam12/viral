import type { View } from "../../server/sala";
import { useLayoutEffect, useRef } from "react";

// Una mateixa resolució es rep en moltes sincronitzacions i pot canviar al mur.
export function useBalanceMotion(v: View, round: number) {
	const board = useRef<HTMLElement>(null);
	const seat =
		v.practiceRoles?.find((x) => x.active)?.seat ?? `${v.role}-${v.me}`;
	const key = `viral-balanc-${v.code}-${seat}`;
	const played = useRef("");
	useLayoutEffect(() => {
		const root = board.current;
		const token = `${key}-${round}`;
		if (!round || !root || played.current === token) return;
		played.current = token;
		try {
			if (sessionStorage.getItem(key) === String(round)) return;
			sessionStorage.setItem(key, String(round));
		} catch {
			// Sense emmagatzematge de sessió, la referència cobreix les sincronitzacions.
		}
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		for (const bar of root.querySelectorAll<HTMLElement>("[data-from]")) {
			const from = bar.dataset.from;
			const projected = bar.tagName === "METER";
			const property = projected ? "backgroundSize" : "width";
			const start = projected ? `${from}% 100%` : `${from}%`;
			const end = bar.style[property];
			if (!end || start === end) continue;
			bar.animate([{ [property]: start }, { [property]: end }], {
				id: "balanc-ronda",
				duration: 1050,
				easing: "cubic-bezier(.22,.7,.25,1)",
			});
		}
	}, [key, round]);
	return board;
}
