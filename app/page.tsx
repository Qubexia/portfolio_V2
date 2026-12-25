import type { Metadata } from "next";
import Site from "@/components/site";
import { getOverlay, getSite } from "@/lib/content";
import { page } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getOverlay();
  return page("/", [seo?.title?.[0] || "BLACKCODE, a software agency", seo?.title?.[1] || "BLACKCODE، وكالة برمجيات"], [
    seo?.desc?.[0] || "A software agency in Cairo and Riyadh. We build the sites, apps and systems your business runs on, from the first question to launch and after it.",
    seo?.desc?.[1] || "وكالة برمجيات في القاهرة والرياض. نأخذ فكرتك من أول سؤال حتى الإطلاق، ونبقى معك بعده.",
  ]);
}

export default async function Page() {
  return <Site data={await getSite()} view={{ k: "home" }} />;
}
