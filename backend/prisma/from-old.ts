/* Turns the content of the previous dashboard into an overlay. That content was English only and started as seed.json,
   so only what differs from seed.json was really edited. An edited sentence keeps its Arabic, which has to be reviewed in the dashboard;
   facts (numbers, durations, years) change in both languages. Parts with no place in the new design (founders, testimonials, stack,
   tagline, quotes, live links) stay in the "old-content" row. */
import original from "./original.json";
import seed from "./seed.json";

type Pair = [string, string];
type OldProject = {
  slug: string; published?: boolean; title: string; category: string; kind: string; year: number; color: string; tags: string[]; desc: string;
  role: string; duration: string; platforms: string; challenge: string; solution: string;
  features: { title: string; desc: string }[]; results: { value: string | number; suffix?: string; label: string }[]; shots?: string[];
};
type OldSite = { email: string; stats: { value: string | number; suffix?: string; label: string }[]; services: { icon: string; title: string; desc: string }[]; socials?: { name: string; url: string }[] };
export type Old = { site: OldSite | null; projects: OldProject[] };

const V = original.v as unknown as Record<string, Pair>;
/** Colours and ink shapes for projects the design does not know, in turn. */
const LOOK = [["#4f5f8a", "spiral"], ["#5c7d4a", "arch"], ["#a94a5f", "loop"], ["#2f7a74", "road"], ["#b9782a", "sweep"], ["#7a6448", "steps"]];
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const commas = (s: string) => s.replace(/ · /g, ", ");
const number = (r: { value: string | number; suffix?: string }) => String(r.value) + (r.suffix ?? "");

/** "18 weeks" → "18 أسبوعًا" */
function durationAr(s: string) {
  const m = /^(\d+)\s*(week|month)s?$/.exec(s.trim());
  if (!m) return s;
  const n = +m[1], [one, two, few, many] = m[2] === "week" ? ["أسبوع", "أسبوعان", "أسابيع", "أسبوعًا"] : ["شهر", "شهران", "أشهر", "شهرًا"];
  return n === 1 ? one : n === 2 ? two : `${n} ${n < 11 ? few : many}`;
}

export function overlayFromOld(old: Old) {
  const v: Record<string, unknown> = {}, hide: Record<string, 1> = {}, cnt: Record<string, number> = {}, img: Record<string, string> = {}, link: Record<string, string> = {}, order: Record<string, string[]> = {}, added: object[] = [];
  /** New English over the Arabic there is; with nothing in Arabic, the English stands in for it. */
  const text = (k: string, en: string, ar = V[k]?.[1] ?? en) => { v[k] = [en, ar] };
  const seeds = (seed as unknown as { site: OldSite; projects: OldProject[] });

  /** The first two screenshots lead, and the ones after the cover go with the features, in order. */
  const pictures = (p: OldProject) => (p.shots ?? []).map((path, i) => {
    const name = `old-${p.slug}-${i + 1}${p.kind === "web" ? "-dashboard" : ""}`; // the site draws "dashboard" pictures as wide screens
    img[name] = path;
    return name;
  });

  for (const p of old.projects) {
    const was = seeds.projects.find((x) => x.slug === p.slug), s = `p.${p.slug}`;
    if (p.published === false) hide[s] = 1;
    if (!was) {
      const [c, sh] = LOOK[added.length % LOOK.length], shots = pictures(p);
      const f = p.features.map((x, i) => [x.title, x.desc, shots[i + 1] ?? ""]), r = p.results.map((x) => [number(x), x.label]);
      const say = { n: p.title, t: p.category, d: p.desc, did: p.role, on: commas(p.platforms), q: p.challenge, a: p.solution };
      added.push({ ...say, s: p.slug, y: p.year, c: p.color || c, sh, tm: p.duration, f, r, k: p.tags.join(", "), v: null, tg: p.kind === "web" ? "web" : "mobile", ar: { ...say, tm: durationAr(p.duration), f: f.map(([t, d]) => [t, d]), r } });
      if (shots[0]) v[`x.${p.slug}.v.0`] = shots[0];
      if (shots[1]) v[`x.${p.slug}.v.1`] = shots[1];
      continue;
    }
    for (const [k, f] of [["n", "title"], ["t", "category"], ["d", "desc"], ["did", "role"], ["q", "challenge"], ["a", "solution"]] as const) if (p[f] !== was[f]) text(`${s}.${k}`, p[f]);
    if (p.platforms !== was.platforms) text(`${s}.on`, commas(p.platforms));
    if (p.duration !== was.duration) text(`${s}.tm`, p.duration, durationAr(p.duration));
    if (!same(p.tags, was.tags)) text(`${s}.k`, p.tags.join(", "), p.tags.join(", "));
    if (p.year !== was.year) v[`x.${p.slug}.y`] = p.year;
    if (p.color !== was.color) v[`x.${p.slug}.c`] = p.color;
    const rows = (part: "f" | "r", now: Pair[], before: Pair[]) => {
      if (same(now, before)) return;
      now.forEach((x, i) => { if (!same(x, before[i])) { text(`${s}.${part}.${i}.0`, x[0], part === "r" ? x[0] : undefined); text(`${s}.${part}.${i}.1`, x[1]) } });
      if (now.length > before.length) cnt[`${s}.${part}`] = now.length;
      for (let i = now.length; i < before.length; i++) hide[`${s}.${part}.${i}`] = 1;
    };
    rows("f", p.features.map((x) => [x.title, x.desc]), was.features.map((x) => [x.title, x.desc]));
    rows("r", p.results.map((x) => [number(x), x.label]), was.results.map((x) => [number(x), x.label]));
    if (!same(p.shots ?? [], was.shots ?? [])) {
      const shots = pictures(p);
      v[`x.${p.slug}.v.0`] = shots[0] ?? "";
      v[`x.${p.slug}.v.1`] = shots[1] ?? "";
      p.features.forEach((_, i) => { v[`x.${p.slug}.fi.${i}`] = shots[i + 1] ?? "" });
    }
  }
  const slugs = old.projects.map((p) => p.slug);
  for (const s of original.order) if (!slugs.includes(s)) hide[`p.${s}`] = 1; // deleted there: hidden here
  if (!same(slugs, original.order.filter((s) => slugs.includes(s)))) order.p = slugs;

  if (old.site) {
    old.site.stats.slice(0, 4).forEach((x, i) => {
      const was = seeds.site.stats[i];
      if (number(x) !== number(was)) text(`t.top.${5 + i * 2}`, number(x), number(x));
      if (x.label !== was.label) text(`t.top.${6 + i * 2}`, x.label);
    });
    if (old.site.email !== seeds.site.email) link.mail = old.site.email;
    for (const x of old.site.services) {
      const was = seeds.site.services.find((y) => y.icon === x.icon), id = x.icon === "system" ? "systems" : x.icon;
      if (was && V[`s.${id}.n`]) { if (x.title !== was.title) text(`s.${id}.n`, x.title); if (x.desc !== was.desc) text(`s.${id}.d`, x.desc) }
    }
    for (const [k, name] of [["in", "LinkedIn"], ["fb", "Facebook"]]) {
      const url = (s: OldSite) => s.socials?.find((x) => x.name === name)?.url;
      if (url(old.site) !== url(seeds.site)) link[k] = url(old.site) ?? "";
    }
  }
  return { v, hide, order, add: { p: added, q: [], k: [] }, bot: {}, cnt, theme: {}, link, img, seo: {} };
}
