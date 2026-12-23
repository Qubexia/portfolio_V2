/* What the assistant may tell visitors when it asks Claude: what the site says, and nothing else. */
import { siteData } from "./data";
import { homeHtml } from "./home";
import { type Overlay, plain } from "./overlay";

export function facts(o: Overlay) {
  const d = siteData(o), texts: Record<string, string> = {};
  /* the texts of the home page as visitors see them, by key */
  const home = homeHtml({ ...siteData(o, { keep: true }), o: d.o });
  for (const [, tag, attrs, k, more, en] of home.matchAll(/<(\w+)((?:\s+[\w-]+(?:="[^"]*")?)*?) data-k="([tdq]\.[\w.-]+)"((?:\s+[\w-]+(?:="[^"]*")?)*)>([\s\S]*?)<\/\1>/g)) if (tag && !/ hidden/.test(attrs + more)) texts[k] ??= plain(en);
  const two = (p: string[]) => p.map(plain), group = (letter: string) => [...new Set(Object.keys(texts).filter((k) => k[0] === letter).map((k) => k.split(".")[1]))];
  return {
    company: { name: "BLACKCODE", what: texts["t.top.2"], cities: "Cairo, Riyadh", email: plain(d.email), whatsapp: d.whatsapp || undefined },
    services: d.services.filter((s) => !o.hide?.["s." + s.s]).map((s) => ({ id: s.s, name: two(s.n), about: plain(s.d[0]), you_get: s.g.map(([t]) => plain(t[0])) })),
    projects: d.cases.map((c) => ({ id: c.s, name: two([c.n, c.ar.n]), type: plain(c.t), about: plain(c.d), we_did: plain(c.did), runs_on: plain(c.on), took: plain(c.tm), built_with: plain(c.k) })),
    questions: group("q").map((i) => ({ q: texts[`q.${i}.0`], a: texts[`q.${i}.1`] })),
    more: d.know.map(([q, a]) => ({ q: two(q), a: two(a) })),
    start: group("d").map((i) => Object.entries(texts).filter(([k]) => k.startsWith(`d.${i}.`)).map(([, t]) => t).join(" ")),
  };
}
