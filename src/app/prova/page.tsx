import { notFound } from "next/navigation";
import { testEnabled } from "../../server/prova";
import { TestRoomSetup } from "./controls";

export const dynamic = "force-dynamic";
export default function LocalTestPage() {
	if (!testEnabled()) notFound();
	return (
		<main>
			<TestRoomSetup />
		</main>
	);
}
