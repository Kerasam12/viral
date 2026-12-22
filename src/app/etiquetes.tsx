import { type Tag, tags } from "../game/etiquetes";
export function Tags({
	value,
	set,
}: {
	value: Tag[];
	set: (a: Tag[]) => void;
}) {
	return (
		<>
			<details className="ratingTags">
				<summary>Guia per posar la nota</summary>
				<p>
					Respon al repte? Té una idea pròpia? S’entén? Encaixa amb el perfil?
					Les aportacions funcionen juntes?
				</p>
				<small>
					5 compleix els mínims · 7 convenç · 9 destaca. Valora només allò que
					es veu. No cal que aparegui tot l’equip.
				</small>
			</details>
			<details className="ratingTags">
				<summary>Etiquetes opcionals · {value.length}/3</summary>
				<small>
					La nota és global. Les tres últimes etiquetes només s’apliquen si
					coincidiu tots dos caps.
				</small>
				<div>
					{tags.map((x, i) => (
						<button
							type="button"
							key={x}
							className={i >= 7 ? "risk" : ""}
							aria-pressed={value.includes(x)}
							disabled={value.length >= 3 && !value.includes(x)}
							onClick={() =>
								set(
									value.includes(x)
										? value.filter((t) => t !== x)
										: [...value, x],
								)
							}
						>
							{x}
						</button>
					))}
				</div>
			</details>
		</>
	);
}
