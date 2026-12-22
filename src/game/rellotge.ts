export function position(
	list: { ms: number }[],
	control: { pausedAt: number | null; start: number } | undefined,
	now: number,
) {
	if (!control) return { elapsed: 0, index: 0 };
	let elapsed = Math.max(0, (control.pausedAt ?? now) - control.start);
	let index = 0;
	while (index < list.length && elapsed >= list[index].ms) {
		elapsed -= list[index].ms;
		index++;
	}
	return { index, elapsed };
}
