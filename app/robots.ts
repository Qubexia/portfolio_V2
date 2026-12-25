import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

/** /preview and /review ask not to be listed themselves, so they stay readable here. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: SITE + "/sitemap.xml" };
}
