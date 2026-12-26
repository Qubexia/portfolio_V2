import type { Metadata } from "next";
import { inLang, type Lang } from "./site/lang";
import type { Pair } from "./site/types";

export const SITE = "https://www.black-code.tech";
export const AGENCY: Pair = [
  "A software company in Cairo. We build websites, mobile apps, online stores and business systems for clients in Saudi Arabia, Yemen and beyond.",
  "شركة برمجيات في القاهرة. نصمم ونبرمج المواقع وتطبيقات الموبايل والمتاجر الإلكترونية وأنظمة الشركات لعملاء في السعودية واليمن ودول أخرى.",
];

/** The addresses of a page in both languages, as search engines ask for them. */
export const languages = (path: string) => ({ en: SITE + path.replace(/^\/$/, ""), ar: SITE + inLang(path, "ar"), "x-default": SITE + path.replace(/^\/$/, "") });

/** Title, description and addresses of a page. A shared link shows the Arabic from either address, with the picture made for it. */
export const page = (lang: Lang, path: string, title: Pair, description: Pair): Metadata => {
  const i = lang === "ar" ? 1 : 0;
  return {
    title: title[i],
    description: description[i],
    alternates: { canonical: inLang(path, lang), languages: languages(path) },
    openGraph: {
      type: "website", siteName: "BLACKCODE", locale: "ar_EG", url: inLang(path, lang), title: title[1], description: description[1],
      images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "BLACKCODE، نبني المواقع والتطبيقات والأنظمة التي يقوم عليها عملك" }],
    },
    twitter: { card: "summary_large_image" },
  };
};
