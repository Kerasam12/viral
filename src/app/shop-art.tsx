// Cada caràcter és un píxel. Els punts deixen veure el fons de la fitxa.
const palette: Record<string, string> = {
	k: "#281931",
	d: "#514165",
	s: "#9285ab",
	w: "#fffdeb",
	r: "#b52451",
	p: "#ff5671",
	h: "#ffb39e",
	o: "#ed8830",
	y: "#ffda45",
	b: "#265680",
	a: "#44bcc5",
	m: "#93ffe1",
};
const sprites: Record<string, string> = {
	camera: `
......kkkkkk
..kkk.kwsssk
.kppppkkkkkkppkk
kphpppppppppwyyk
krppppkkkkpppppk
kkkkkkwssskkkkkk
kdddkwkkkkakdddk
ksdkskbwmkbskdsk
kddkskbabkbskddk
kdddkakkkkbkdddk
krrrkkabbkkrrrrk
.kppppkkkkppppk
..kkkkkkkkkkkk`,
	cotxe: `
.....kkkkkkkk
....kwmmkmmmak
...kwmmakmaabk..kk
..kmmmaakaabbkkkkk
.kkkkkkkkkkkkpppk
kwhppppppppppphprk
kyypkkkpppkkkprrrk
krrkdwdkkkdwdkrrrk
.kkksdskkksdskkkk
....kkk...kkk`,
	radar1: `
....kkkkkk
..kkwmmmmaak
.kmaabbbbaakk
.kabbbabmmabk
kwabbabmmabbbk
kmabbbmmbaabbk
kmbaaammmabbak
kmabbbmbbbmabak
kaabmmbbbabbak
.kabbbabbbbak
.kkabbbbbaakk
..kkmaaaaakk
....kkkkkk`,
	radar2: `
..............k
....kkkkkk...kyk
..kkwyyyyokkkywyk
.kyoorrrrookkkyk
.kyrrrprwwrok.k
kworrprwwprrrk
kyorrrwwrppprk
kyrpppwwwprrok
kyorrrwrrryrok
kooryyrrrprrok
.korrrprrrrok
.kkorrrrrookk
..kkyoooookk
....kkkkkk`,
	llum: `
....kkkkkk
..kkwwwwwwkk
.kkwyyyyyywkk
.kwyykkkkyywk
kwyyk....kyywk
kwyk..kk..kywk
kwyk.kmak.kywk
kyyk.kbak.kyyk
kyyyk.kk.kyyyk
.kyyykddkyyyk
.kkyyyyyyyykk
..kkooooookk
....kkddkk
.....ksdk
...kkkddkkk
..ksssssssdk
...kkkkkkkk`,
	micro: `
.....kkkk
....kwsssk
...kwsdsdsk
...ksdsdsdk
...kssssssk
.k.kppppprk.k
kskkprrrprkksk
kskkppppprkksk
ksk.krrrrk.ksk
.kdk.kkkk.kdk
..kddddddddk
...kkksskkk
.....ksdk
...kkkddkkk
..ksssssssdk
...kkkkkkkk`,
	tripode: `
...kkkkkkkkkk
..kpwpppppprrk
..krrrrrrrwyak
...kkkkkkkkkk
......kssk
.....kddddkkkkkk
......krrk..kkkdkk
.....ksksk.....kk
.....kdksdk
....kskksdk
....kdkkdkdk
...ksk.kdksk
...kdk.kdkkdk
..ksk..kdk.ksk
..krk..krk.krk
..kkk..kkk.kkk`,
	motxilla: `
.....kkkkkk
....kskkkkdk
...kkppppprkk
..kphhpppppprk
.kphppkkkkpprrk
.kpppkywwykpprk
.kprppkyykpprrk
.krrrrrkkrrrrrk
kkppppppppppprkk
kykppkkkkkkpprkyk
kokpkyyyyyykprkok
krkpkrrrwyrkprkrk
krkpkppppprkprkrk
.kkpkrrrrrrkprkk
..krrrrrrrrrrk
...kkkkkkkkkk`,
	auriculars: `
.....kkkkkk
...kkppppprkk
..kphhrrrrrrrk
.kppkkddddkkrrk
.kpkk.kkkk.kkpk
ksdk........ksdk
ksdk........ksdk
kdkkk......kkkdk
kkpkddk....kddkpkk
kyphksk....kskhpyk
koppksk....kskppok
krppkdk....kdkpprk
.kkpkdk....kdkpkk
...kkk......kkk`,
	gabinet: `
.....kkkkkk
....kyyyyyok
....kokkkkok
.kkkkkkkkkkkkkk
ksssssssssssssdk
ksdddddddddddddk
kddddddddddddddk
kkkkkkyyyokkkkkk
ksddddkwwkdddddk
ksddddkyykdddddk
ksdddddkkddddddk
ksdddddddddddddk
kddddddddddddddk
.kkkkkkkkkkkkkk`,
	agenda: `
..kkkkkkkkkkk
.kahmmmmmmmaak
.kabaaaaaaaabk
kkwbawwwwwwabk
.kabayyyyyyabk
.kabaaaaaaaabk
kkwbaaaaaaaabkk
.kabaaaawaaabkyk
.kabaaawaawabkaok
kkwbaaaawwaaabkk
.kabaaaaaaaabk
.kbbbbbbbbbbbk
.kwwwwwwwwwwsk
.kssssssrrsssk
..kkkkkkppkkk
........kk`,
	cartell: `
kkkkkkkkkkkkkkkk
kwyyyyyyyyyyyyok
kypppppppppppprk
kypprrrrwyrrpprk
kyprrrrwwyrrrprk
kyprwwwwwyrwrprk
kyprwwwwwyrrrprk
kyprrdkwwyrwrprk
kypprdkryyrrpprk
kypprrrrrrrrpprk
kooooooooooooork
kkkkkkkkkkkkkkkk
..kok......kok
..kok......kok
..kkk......kkk`,
};

export function ShopArt({ id }: { id: string }) {
	const rows = sprites[id].trim().split("\n");
	const width = Math.max(...rows.map((row) => row.length));
	const paths: Record<string, string> = {};
	rows.forEach((row, y) => {
		for (const [x, color] of [...row].entries()) {
			if (palette[color])
				paths[color] = `${paths[color] ?? ""}M${x} ${y}h1v1h-1z`;
		}
	});
	return (
		<svg
			aria-hidden="true"
			data-sprite={id}
			width="100"
			height="100"
			viewBox="0 0 20 20"
			shapeRendering="crispEdges"
		>
			<g
				transform={`translate(${Math.floor((20 - width) / 2)} ${Math.floor((20 - rows.length) / 2)})`}
			>
				{Object.entries(paths).map(([color, d]) => (
					<path key={color} fill={palette[color]} d={d} />
				))}
			</g>
		</svg>
	);
}
