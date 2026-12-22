import { networkInterfaces } from "node:os";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const lan = process.argv.includes("--lan");
const prod = lan || process.argv.includes("--production");
const host = lan ? "0.0.0.0" : "127.0.0.1";
if (!process.env.VIRAL_HOST_KEY) {
	process.env.VIRAL_HOST_KEY = randomBytes(9).toString("base64url");
	console.log("Clau temporal del cap (privada)", process.env.VIRAL_HOST_KEY);
}
if (lan)
	for (const ip of Object.values(networkInterfaces()).flat())
		if (ip?.family === "IPv4" && !ip.internal)
			console.log("Adreça per als mòbils", `http://${ip.address}:3000/sala`);
const child = spawn(
	process.execPath,
	[
		"node_modules/next/dist/bin/next",
		prod ? "start" : "dev",
		"--hostname",
		host,
		...(prod ? [] : ["--webpack"]),
	],
	{ stdio: "inherit", env: { ...process.env, VIRAL_PROVA: "0" } },
);
child.on("exit", (code) => {
	process.exitCode = code ?? 1;
});
