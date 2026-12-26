"use client";

import { inLang, type Lang } from "@/lib/site/lang";

/** The language button of a page that stands alone, outside the engine. */
export default function Turn({ lang }: { lang: Lang }) {
  const to = lang === "ar" ? "en" : "ar";
  const turn = () => { try { localStorage.setItem("bc-lang", to) } catch {} location.replace(inLang(location.pathname, to)) };
  return <button className="lang" type="button" lang={to} onClick={turn}>{to === "ar" ? "عربي" : "EN"}</button>;
}
