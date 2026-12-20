import type { Metadata } from "next";
import { HighlightsScreen } from "@/components/control-room/content/HighlightsScreen";

export const metadata: Metadata = { title: "Highlights" };

export default function Page() {
  return <HighlightsScreen />;
}
