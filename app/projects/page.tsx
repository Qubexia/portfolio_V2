import type { Metadata } from "next";
import Site from "@/components/site";
import { getSite } from "@/lib/content";

export const metadata: Metadata = {
  title: "BLACKCODE projects",
  description: "Sites, apps and systems BLACKCODE has delivered since 2023.",
};

export default async function Page() {
  return <Site data={await getSite()} view={{ k: "proj" }} />;
}
