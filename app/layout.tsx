import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, IBM_Plex_Mono, Manrope } from "next/font/google";
import "./globals.css";
import "./site.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BLACKCODE — Software studio",
    template: "%s — BLACKCODE",
  },
  description: "BLACKCODE is a two-person software studio building web platforms, mobile apps and internal systems.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const boot = `(function(){var h=document.documentElement,rm=matchMedia("(prefers-reduced-motion: reduce)").matches,path=location.pathname,home=path==="/"||path==="";h.classList.add("js");try{if(sessionStorage.getItem("bc-veil"))h.classList.add("veil-in");else if(home&&!rm&&!sessionStorage.getItem("bc-seen"))h.classList.add("preload")}catch(e){}setTimeout(function(){h.classList.remove("veil-in")},2500);setTimeout(function(){h.classList.add("booted")},4000)})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <div id="boot" aria-hidden="true" />
        <div id="inkveil" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
