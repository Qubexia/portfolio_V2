"use client";

import { useEffect } from "react";

/** The script in app/layout.tsx picks the language before the page is drawn. It does not run when Next draws a missing page in the browser, so this does it there. */
export default function Language() {
  useEffect(() => {
    const h = document.documentElement;
    if (h.classList.contains("js")) return;
    let l: string | null = null;
    try { l = localStorage.getItem("bc-lang") } catch {}
    h.lang = l === "ar" || l === "en" ? l : /^ar\b/i.test(navigator.language) ? "ar" : "en";
    h.dir = h.lang === "ar" ? "rtl" : "ltr";
  }, []);
  return null;
}
