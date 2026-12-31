import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { teamToolsEnabled } from "@/lib/teamtools";
import LabClient from "./LabClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Lab del equipo",
  robots: { index: false, follow: false },
};

export default function LabPage() {
  if (!teamToolsEnabled()) notFound();
  return <LabClient />;
}
