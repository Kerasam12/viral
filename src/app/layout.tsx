import "@fontsource-variable/dm-sans";
import "@fontsource-variable/bricolage-grotesque";
import "./style.css";
export const metadata = {
	title: "VIRAL! · Arrels OS",
	description: "Un joc d’influencers per equips del Cau Arrels.",
};
export default function Root({ children }: { children: React.ReactNode }) {
	return (
		<html lang="ca">
			<body>{children}</body>
		</html>
	);
}
