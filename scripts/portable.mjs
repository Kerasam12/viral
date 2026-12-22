import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
const result = await build({
	stdin: {
		contents:
			'import {createRoot} from "react-dom/client";import Home from "./src/app/page.tsx";createRoot(document.getElementById("app")).render(<Home/>);',
		resolveDir: process.cwd(),
		loader: "tsx",
	},
	jsx: "automatic",
	bundle: true,
	write: false,
	minify: true,
	legalComments: "inline",
	define: { "process.env.NODE_ENV": '"production"' },
});
const data = (file) => readFileSync(file).toString("base64");
const font = (id, family, range) =>
	`@font-face{font-family:"${family} Variable";src:url(data:font/woff2;base64,${data(`node_modules/@fontsource-variable/${id}/files/${id}-latin-wght-normal.woff2`)}) format("woff2");font-weight:${range}}`;
const style = readFileSync("src/app/style.css", "utf8").replace(
	"/mascota.svg",
	`data:image/svg+xml;base64,${data("public/mascota.svg")}`,
);
const notices = [
	"@fontsource-variable/dm-sans",
	"@fontsource-variable/bricolage-grotesque",
	"lucide-react",
	"react",
	"react-dom",
]
	.map((id) => readFileSync(`node_modules/${id}/LICENSE`, "utf8"))
	.join("\n")
	.replaceAll("--", "–");
writeFileSync(
	"VIRAL.html",
	`<!doctype html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:"><title>VIRAL! · Arrels OS</title><style>${font("dm-sans", "DM Sans", "100 1000")}${font("bricolage-grotesque", "Bricolage Grotesque", "200 800")}${style}</style></head><body><div id="app"></div><script>${result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")}</script><!--${notices}--></body></html>`,
);
