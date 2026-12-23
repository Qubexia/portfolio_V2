import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Preview from "@/components/preview";

export const metadata: Metadata = { title: "BLACKCODE", robots: { index: false } };

/** The site as the dashboard shows it, with the draft over it. Only DASHBOARD_URL may frame it (next.config.ts) and talk to it. */
export default function Page() {
  if (!process.env.DASHBOARD_URL) notFound();
  return <Preview dashboard={new URL(process.env.DASHBOARD_URL).origin} />;
}
