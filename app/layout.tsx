import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Alexandria, Schibsted_Grotesk } from "next/font/google";
import { SITE } from "@/lib/seo";
import "./site.css";

// No fallback metrics: the generated fallback fonts carry Arabic letters and would be used before Alexandria.
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--schibsted", display: "swap", adjustFontFallback: false });
const alexandria = Alexandria({ subsets: ["arabic", "latin"], variable: "--alexandria", display: "swap", adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "BLACKCODE, a software agency", template: "%s" },
  description: "A software agency in Cairo and Riyadh. We build the sites, apps and systems your business runs on, from the first question to launch and after it.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f5f4",
  colorScheme: "light",
};

/* The page opens in the visitor's language, or the one they chose before. The style sheet runs the scroll scenes itself where the browser can (tl); engine/scroll.js does it elsewhere (nt). */
const boot = `(function(){var h=document.documentElement,l;try{l=localStorage.getItem("bc-lang")}catch(e){}if(l!=="ar"&&l!=="en")l=/^ar\\b/i.test(navigator.language||"")?"ar":"en";h.lang=l;h.dir=l==="ar"?"rtl":"ltr";h.classList.add("js",window.CSS&&CSS.supports("animation-timeline:view()")?"tl":"nt")})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${schibsted.variable} ${alexandria.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
