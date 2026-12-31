import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { teamToolsEnabled } from "@/lib/teamtools";
import MirrorClient from "./MirrorClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Espejo de identidad",
  robots: { index: false, follow: false },
};

export default function MirrorPage() {
  if (!teamToolsEnabled()) notFound();
  return <MirrorClient />;
}
