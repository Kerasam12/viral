export const localTestHost = "127.0.0.1";
export const testCookie = "viral_prova";

export function testEnabled() {
	return process.env.VIRAL_PROVA === "1";
}

export function deviceCookie(projector = false) {
	const name = projector ? "viral_projector" : "viral_device";
	return testEnabled() ? `${name}_prova` : name;
}
