import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";
import { languages } from "@/lib/seo";

/** Every page a visitor can reach, in both languages, with what the dashboard added and without what it hid. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await getSite();
  const paths = ["/", "/projects", ...d.services.filter((s) => !d.o.hide?.["s." + s.s]).map((s) => "/services/" + s.s), ...d.cases.map((c) => "/work/" + c.s), "/privacy"];
  return paths.flatMap((p) => { const both = languages(p); return [both.en, both.ar].map((url) => ({ url, alternates: { languages: both } })) });
}
