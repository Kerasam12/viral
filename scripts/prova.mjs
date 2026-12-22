import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";

const port = Number(process.env.VIRAL_PROVA_PORT ?? 3010);
if (!Number.isInteger(port) || port < 1024 || port > 65535)
	throw Error("Port de prova no vàlid.");
const root = mkdtempSync(join(tmpdir(), "viral-prova-"));
for (const name of [
	"content",
	"public",
	"src",
	"supabase",
	"package.json",
	"tsconfig.json",
	"next.config.mjs",
])
	cpSync(resolve(name), join(root, name), { recursive: true });
symlinkSync(resolve("node_modules"), join(root, "node_modules"), "junction");

const examples = join(root, "public", "prova-exemples");
mkdirSync(examples);
await sharp({
	create: { width: 320, height: 240, channels: 3, background: "#86183f" },
})
	.composite([
		{
			input: Buffer.from(
				'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><circle cx="160" cy="120" r="72" fill="#ffdc57"/></svg>',
			),
		},
	])
	.png()
	.toFile(join(examples, "foto.png"));
const video = join(examples, "video.mp4");
const ff = spawnSync(
	"ffmpeg",
	[
		"-v",
		"error",
		"-f",
		"lavfi",
		"-i",
		"testsrc2=size=320x240:rate=15",
		"-t",
		"2",
		"-threads",
		"1",
		"-c:v",
		"libx264",
		"-movflags",
		"+faststart",
		video,
	],
	{ stdio: "ignore" },
);
if (
	ff.status !== 0 ||
	spawnSync("ffprobe", ["-version"], { stdio: "ignore" }).status !== 0
)
	rmSync(video, { force: true });

const env = {
	...process.env,
	VIRAL_PROVA: "1",
	VIRAL_HOST_KEY: randomBytes(18).toString("base64url"),
	VIRAL_DATABASE_URL: "",
	VIRAL_DATA_DIR: join(root, "db"),
	VIRAL_MEDIA_DIR: join(root, "media"),
};
const child = spawn(
	process.execPath,
	[
		"node_modules/next/dist/bin/next",
		"dev",
		"--webpack",
		"--hostname",
		"127.0.0.1",
		"--port",
		String(port),
	],
	{
		cwd: root,
		env,
		stdio: "inherit",
	},
);
console.log(`Prova local · http://127.0.0.1:${port}/prova`);
for (const signal of ["SIGINT", "SIGTERM"])
	process.on(signal, () => child.kill(signal));
child.on("exit", (code) => {
	rmSync(root, { recursive: true, force: true });
	process.exitCode = code ?? 0;
});
child.on("error", (error) => {
	rmSync(root, { recursive: true, force: true });
	console.error(error.message);
	process.exitCode = 1;
});
