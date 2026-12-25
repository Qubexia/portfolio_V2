"use client";

/** The language button of a page that stands alone, outside the engine. */
export default function Turn() {
  const turn = () => {
    const h = document.documentElement;
    h.lang = h.lang === "ar" ? "en" : "ar";
    h.dir = h.lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem("bc-lang", h.lang) } catch {}
  };
  return <button className="lang" type="button" onClick={turn}><span className="e" lang="ar">عربي</span><span className="a" lang="en">EN</span></button>;
}
