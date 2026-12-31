/* What a page is about, for search engines and AI assistants (schema.org). Only what the page itself says. */
import { SITE } from "./seo";
import { both } from "./site/facts";
import { inLang, type Lang } from "./site/lang";
import { plain } from "./site/overlay";
import { pictures } from "./site/parts";
import type { Pair, SiteData, View } from "./site/types";

const ORG = { "@id": SITE + "/#agency" };

export function ld(d: SiteData, view: View, lang: Lang, about: Pair) {
  const i = lang === "ar" ? 1 : 0, t = (p: Pair) => plain(p[i]), url = (p: string) => SITE + (p === "/" && !i ? "" : inLang(p, lang));
  const agency = {
    "@type": "Organization", ...ORG, name: "BLACKCODE", url: SITE, logo: SITE + "/icon.png", image: SITE + "/share.jpg", description: about[i], email: plain(d.email),
    ...(d.whatsapp && { telephone: "+" + d.whatsapp }),
    address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" }, areaServed: ["Egypt", "Saudi Arabia", "Yemen"],
    knowsLanguage: ["ar", "en"], sameAs: [d.linkedin, d.facebook, d.instagram, d.tiktok].filter(Boolean).map(plain),
    makesOffer: d.services.filter((s) => !d.o.hide?.["s." + s.s]).map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: t(s.n), url: url("/services/" + s.s) } })),
  };
  const crumbs = (...steps: [string, string][]) => ({ "@type": "BreadcrumbList", itemListElement: [["BLACKCODE", "/"], ...steps].map(([name, p], n) => ({ "@type": "ListItem", position: n + 1, name, item: url(p) })) });
  const work = i ? "مشاريعنا" : "Projects", graph: object[] = [];
  if (view.k === "home") {
    const T = both(d.o), ids = [...new Set(Object.keys(T).filter((k) => k.startsWith("q.")).map((k) => k.split(".")[1]))].filter((id) => T[`q.${id}.0`] && T[`q.${id}.1`]);
    graph.push(agency, { "@type": "WebSite", "@id": SITE + "/#site", name: "BLACKCODE", url: url("/"), inLanguage: lang, publisher: ORG });
    if (ids.length) graph.push({ "@type": "FAQPage", inLanguage: lang, mainEntity: ids.map((id) => ({ "@type": "Question", name: T[`q.${id}.0`][i], acceptedAnswer: { "@type": "Answer", text: T[`q.${id}.1`][i] } })) });
  }
  if (view.k === "proj") graph.push(crumbs([work, "/projects"]), { "@type": "CollectionPage", name: work, url: url("/projects"), inLanguage: lang, about: ORG, mainEntity: { "@type": "ItemList", itemListElement: d.cases.map((c, n) => ({ "@type": "ListItem", position: n + 1, name: t([c.n, c.ar.n]), url: url("/work/" + c.s) })) } });
  if (view.k === "serv") {
    const s = d.services.find((x) => x.s === view.s)!;
    graph.push(crumbs([t(s.n), "/services/" + s.s]), { "@type": "Service", name: t(s.n), description: t(s.d), url: url("/services/" + s.s), provider: { "@type": "Organization", ...ORG, name: "BLACKCODE", url: SITE }, hasOfferCatalog: { "@type": "OfferCatalog", name: t(s.n), itemListElement: s.g.map(([g, x]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: t(g), description: t(x) } })) } });
  }
  if (view.k === "case") {
    const c = d.cases.find((x) => x.s === view.s)!, f = pictures(c)[0], file = f && (d.img[f] ?? `/img/${f}.jpg`);
    graph.push(crumbs([work, "/projects"], [t([c.n, c.ar.n]), "/work/" + c.s]), { "@type": "CreativeWork", name: t([c.n, c.ar.n]), genre: t([c.t, c.ar.t]), description: t([c.d, c.ar.d]), url: url("/work/" + c.s), inLanguage: lang, dateCreated: String(c.y), keywords: t([c.k, c.ar.k || c.k]), creator: { "@type": "Organization", ...ORG, name: "BLACKCODE", url: SITE }, ...(file && { image: SITE + file }) });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
