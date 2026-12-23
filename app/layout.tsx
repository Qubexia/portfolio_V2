import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Manrope, Tajawal } from "next/font/google";
import "./site.css";

// No fallback metrics: the generated fallback fonts carry Arabic letters and would be used before Tajawal.
const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--fraunces", display: "swap", adjustFontFallback: false });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--manrope", display: "swap", adjustFontFallback: false });
const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["300", "400", "500", "700"], variable: "--tajawal", display: "swap", adjustFontFallback: false });

export const metadata: Metadata = {
  title: { default: "BLACKCODE, a software agency", template: "%s" },
  description: "A software agency in Cairo and Riyadh. We build the sites, apps and systems your business runs on, from the first question to launch and after it.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

/* The page opens in the visitor's language, or the one they chose before. Arabic stays hidden until its text is in place. */
const boot = `(function(){var l;try{l=localStorage.getItem("bc-lang")}catch(e){}if(l!=="ar"&&l!=="en")l=/^ar\\b/i.test(navigator.language||"")?"ar":"en";var h=document.documentElement;h.lang=l;h.dir=l==="ar"?"rtl":"ltr";if(l==="ar"){h.classList.add("sw");setTimeout(function(){h.classList.remove("sw")},4000)}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${fraunces.variable} ${manrope.variable} ${tajawal.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
