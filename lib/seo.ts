import type { Metadata } from "next";
import type { Pair } from "./site/types";

export const SITE = "https://www.black-code.tech";

/** Title, description and address of a page. Search reads the English, as the server sends it; a shared link shows the Arabic, with the picture made for it. */
export const page = (path: string, title: Pair, description: Pair): Metadata => ({
  title: title[0],
  description: description[0],
  alternates: { canonical: path },
  openGraph: {
    type: "website", siteName: "BLACKCODE", locale: "ar_EG", url: path, title: title[1], description: description[1],
    images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "BLACKCODE، نبني المواقع والتطبيقات والأنظمة التي يقوم عليها عملك" }],
  },
  twitter: { card: "summary_large_image" },
});
