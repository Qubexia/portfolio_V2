import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";
import { SITE } from "@/lib/seo";

/** Every page a visitor can reach, with what the dashboard added and without what it hid. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await getSite();
  const paths = ["/", "/projects", ...d.services.filter((s) => !d.o.hide?.["s." + s.s]).map((s) => "/services/" + s.s), ...d.cases.map((c) => "/work/" + c.s), "/privacy"];
  return paths.map((p) => ({ url: SITE + p }));
}
