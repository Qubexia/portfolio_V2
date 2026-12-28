import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Alexandria, Schibsted_Grotesk } from "next/font/google";
import { AGENCY, SITE } from "@/lib/seo";
import type { Lang } from "@/lib/site/lang";
import "@/app/site.css";
import "@/app/studio.css";

// No fallback metrics: the generated fallback fonts carry Arabic letters and would be used before Alexandria.
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--schibsted", display: "swap", adjustFontFallback: false });
const alexandria = Alexandria({ subsets: ["arabic", "latin"], variable: "--alexandria", display: "swap", adjustFontFallback: false });

export const base: Metadata = { metadataBase: new URL(SITE), title: { default: "BLACKCODE", template: "%s" }, description: AGENCY[0] };

export const look: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f5f4",
  colorScheme: "light",
};

/* The style sheet runs the scroll scenes itself where the browser can (tl); engine/scroll.js does it elsewhere (nt). */
const classes = `h.classList.add("js",window.CSS&&CSS.supports("animation-timeline:view()")?"tl":"nt")`;
/* An Arabic page is Arabic for everyone. An English address opens the Arabic page for whoever chose Arabic, or reads it and has not chosen.
   Pages without an Arabic address (a review, the dashboard's preview, a missing page) change their language in place. */
const boot = {
  ar: `(function(){var h=document.documentElement;${classes}})();`,
  en: `(function(){var h=document.documentElement,p=location.pathname,l;try{l=localStorage.getItem("bc-lang")}catch(e){}if(l!=="ar"&&l!=="en")l=/^ar\\b/i.test(navigator.language||"")?"ar":"en";if(l==="ar"&&/^\\/($|projects\\/?$|privacy\\/?$|work\\/|services\\/)/.test(p)){try{sessionStorage.setItem("bc-from",document.referrer)}catch(e){}return location.replace("/ar"+(p==="/"?"":p)+location.search+location.hash)}h.lang=l;h.dir=l==="ar"?"rtl":"ltr";${classes}})();`,
};

/** The document around every page. */
export default function Root({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${schibsted.variable} ${alexandria.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot[lang] }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
