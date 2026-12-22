import { existsSync } from "node:fs";
import { notFound } from "next/navigation";
import { testEnabled } from "../../server/prova";
import { TestRoomSetup } from "./controls";

export const dynamic = "force-dynamic";
export default function LocalTestPage() {
	if (!testEnabled()) notFound();
	return (
		<main>
			<TestRoomSetup video={existsSync("public/prova-exemples/video.mp4")} />
		</main>
	);
}
