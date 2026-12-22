import { execFile } from "node:child_process";
import { readFile, stat, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import sharp from "sharp";
import { ensure } from "./sala.ts";

const exec = promisify(execFile);
const limits = {
	timeout: 45000,
	maxBuffer: 64000,
	killSignal: "SIGKILL" as const,
};
export async function convert(dir: string, kind: "foto" | "video") {
	const input = `${dir}/original`,
		out = `${dir}/clean`;
	const buf = await readFile(input);
	if (kind === "foto") {
		ensure(buf.length <= 5000000);
		const source = sharp(buf, { limitInputPixels: 40000000, failOn: "error" });
		const info = await source.metadata();
		ensure(
			["jpeg", "png", "webp"].includes(info.format) && (info.pages ?? 1) === 1,
			"Cal una foto JPEG, PNG o WebP.",
		);
		await source
			.rotate()
			.resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
			.jpeg({ quality: 84 })
			.toFile(out);
	} else {
		const mov = buf.toString("ascii", 4, 8) === "ftyp";
		ensure(
			mov || buf.subarray(0, 4).toString("hex") === "1a45dfa3",
			"Cal un vídeo MP4, MOV o WebM.",
		);
		const args = [
			"-v",
			"error",
			"-protocol_whitelist",
			"file",
			"-f",
			mov ? "mov" : "matroska",
			"-i",
			input,
		];
		const { stdout } = await exec(
			"ffprobe",
			[
				...args,
				"-show_entries",
				"format=duration:stream=codec_type,width,height,duration",
				"-of",
				"json",
			],
			limits,
		);
		const meta = JSON.parse(stdout);
		const video = meta.streams.find(
			(s: { codec_type: string }) => s.codec_type === "video",
		);
		ensure(
			video &&
				video.width * video.height <= 9000000 &&
				meta.streams.length <= 8,
			"Resolució de vídeo no admesa.",
		);
		const length = Number(meta.format.duration ?? video.duration);
		ensure(
			!Number.isFinite(length) || length <= 20,
			"El vídeo supera els 20 segons.",
		);
		await exec(
			"ffmpeg",
			[
				"-nostdin",
				"-xerror",
				"-threads",
				"2",
				...args,
				"-map",
				"0:v:0",
				"-map",
				"0:a:0?",
				"-map_metadata",
				"-1",
				"-map_chapters",
				"-1",
				"-t",
				"21",
				"-vf",
				"scale=960:960:force_original_aspect_ratio=decrease:force_divisible_by=2,fps=25",
				"-c:v",
				"libx264",
				"-threads",
				"2",
				"-preset",
				"veryfast",
				"-pix_fmt",
				"yuv420p",
				"-maxrate",
				"3000k",
				"-bufsize",
				"3000k",
				"-c:a",
				"aac",
				"-ac",
				"2",
				"-b:a",
				"96k",
				"-movflags",
				"+faststart",
				"-f",
				"mp4",
				out,
			],
			limits,
		);
		const check = await exec(
			"ffprobe",
			[
				"-v",
				"error",
				"-show_entries",
				"format=duration",
				"-of",
				"csv=p=0",
				out,
			],
			limits,
		);
		ensure(
			+check.stdout > 0 && +check.stdout <= 20.05,
			"El vídeo supera els 20 segons o no es pot llegir.",
		);
		await writeFile(`${dir}/ms`, String(Math.ceil(+check.stdout * 1000)));
		await exec(
			"ffmpeg",
			[
				"-nostdin",
				"-v",
				"error",
				"-i",
				out,
				"-frames:v",
				"1",
				"-vf",
				"scale=480:-2",
				`${dir}/thumb.jpg`,
			],
			limits,
		);
	}
	ensure((await stat(out)).size <= 15000000);
	if (kind === "foto")
		await sharp(out)
			.resize({ width: 480, withoutEnlargement: true })
			.jpeg()
			.toFile(`${dir}/thumb.jpg`);
}
