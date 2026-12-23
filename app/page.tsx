import type { Metadata } from "next";
import Site from "@/components/site";
import { getOverlay, getSite } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getOverlay();
  return { ...(seo?.title?.[0] && { title: seo.title[0] }), ...(seo?.desc?.[0] && { description: seo.desc[0] }) };
}

export default async function Page() {
  return <Site data={await getSite()} view={{ k: "home" }} />;
}
