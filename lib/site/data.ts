/* What the pages are built from: the copy written for this design, in both languages (data/*.json), with the dashboard's changes over it. */
import cases from "./data/cases.json";
import lens from "./data/lens.json";
import services from "./data/services.json";
import { type AddedCase, esc, htm, isHttps, isPair, type Overlay } from "./overlay";
import { isWide } from "./parts";
import type { Case, Pair, Service, SiteData } from "./types";

const EMAIL = "info@black-code.tech", LINKEDIN = "https://www.linkedin.com/company/blackcodeeg", FACEBOOK = "https://www.facebook.com/people/BlackCode/61597933320623/";
export const CARDS = ["molnz", "visionway", "evo", "darzah"];
/** Keys of the archive's own short descriptions. */
const SHORT: Record<string, string> = { fawateer: "t.archive.14", darzah: "t.archive.15", asema: "t.archive.16" };

const line = (s: unknown) => esc(s).replace(/\s*\n\s*/g, " ");
/** Long texts keep their line breaks; names and facts are one line. */
const both = (v: Pair, long: boolean) => v.map(long ? htm : line) as Pair;
const color = (s: unknown) => (typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s) ? s : null);
const index = (s: string | undefined) => (/^\d{1,2}$/.test(s ?? "") ? +s! : -1);

function fresh(p: AddedCase): Case {
  const rows = (r: string[][] = [], long = true) => r.map((x) => [line(x[0]), long ? htm(x[1]) : line(x[1])] as [string, string]);
  const say = (x: AddedCase | AddedCase["ar"]) => ({ n: line(x.n), t: line(x.t), d: htm(x.d), did: line(x.did), on: line(x.on), tm: line(x.tm), q: htm(x.q), a: htm(x.a) });
  return { ...say(p), s: p.s, y: +p.y || 0, c: color(p.c) ?? "#3f6a8a", sh: line(p.sh), k: line(p.k), tg: line(p.tg ?? "web"), added: true, f: rows(p.f).map(([a, b], i) => [a, b, line(p.f[i][2])]), r: rows(p.r, false), ar: { ...say(p.ar), ...(p.ar.k ? { k: line(p.ar.k) } : {}), f: rows(p.ar.f), r: rows(p.ar.r, false) } };
}

/** Writes one row of a list, filling any gap before it. */
function row<T extends string[]>(list: T[], i: number, j: number, t: string) {
  while (list.length <= i) list.push(["", "", ""] as unknown as T);
  list[i][j] = t;
}

const LONG = new Set(["d", "q", "a"]);
function editCase(c: Case, [, , f, i, j]: string[], v: Pair) {
  if (f === "f" || f === "r") {
    const at = index(i), side = j === "1" ? 1 : 0, t = both(v, f === "f" && side === 1);
    if (at < 0) return;
    row(c[f] as string[][], at, side, t[0]);
    row(c.ar[f] as string[][], at, side, t[1]);
  } else if (["n", "t", "d", "did", "on", "tm", "q", "a", "k"].includes(f)) {
    const t = both(v, LONG.has(f)), k = f as "n";
    c[k] = t[0];
    c.ar[k] = t[1];
  }
}

/** Year, colour, ink shape, kinds of work and pictures. */
function editOne(c: Case, [, , f, i]: string[], v: unknown) {
  if (f === "y" && +(v as string)) c.y = +(v as string);
  if (f === "c") c.c = color(v) ?? c.c;
  if (f === "sh" && /^\w+$/.test(String(v))) c.sh = String(v);
  if (f === "tg") c.tg = line(v);
  if (f === "fi" && c.f[index(i)]) c.f[index(i)][2] = line(v);
  if (f === "v") {
    const now = [c.v?.[0] ?? "", c.v?.[1] ?? ""];
    now[i === "1" ? 1 : 0] = line(v);
    const [a, b] = now.filter(Boolean);
    if (a) c.v = [a, b ?? "", isWide(a) ? 1 : 0];
    else delete c.v;
  }
}

function editService(s: Service, [, , f, i, j]: string[], v: unknown) {
  if (f === "p") { if (Array.isArray(v)) s.p = v.map(String); return }
  if (!isPair(v)) return;
  const at = index(i);
  if (f === "n") s.n = both(v, false);
  if (f === "d" || f === "h") s[f] = both(v, true);
  if (f === "w" && at >= 0 && s.w[at]) s.w[at] = both(v, false);
  if (f === "g" && at >= 0 && s.g[at]) s.g[at][j === "1" ? 1 : 0] = both(v, j === "1");
}

const byOrder = <T,>(list: T[], id: (x: T) => string, order?: string[]) => {
  if (!order) return list;
  const at = (x: T) => { const i = order.indexOf(id(x)); return i < 0 ? 999 : i };
  return [...list].sort((a, b) => at(a) - at(b));
};

/** Only what the templates still ask for. The rest is already in the projects and services, and what is switched off must not travel with the page. */
function trim({ v = {}, hide = {}, order, add, bot, theme, link, seo, reviews }: Overlay): Overlay {
  return { v: Object.fromEntries(Object.entries(v).filter(([k]) => /^[tdogq]\./.test(k) && !hide[k] && !hide[k.replace(/\.[01]$/, "")])), hide, order: { sec: order?.sec, q: order?.q }, add: { q: add?.q }, bot, theme, link, seo, reviews: hide["sec.reviews"] ? [] : reviews };
}

export function siteData(o: Overlay, { keep = false, inbox = false, ai = false } = {}): SiteData {
  const v = o.v ?? {}, hide = o.hide ?? {}, link = o.link ?? {};
  const all = [...(structuredClone(cases) as unknown as Case[]), ...(o.add?.p ?? []).map(fresh)], S = structuredClone(services) as unknown as Service[];
  const words: SiteData["words"] = {
    case: {
      en: ["All work", "What we did", "Runs on", "Built in", "The problem", "The solution", "", "In numbers", "Built with", "Next project", "main screen", "Previous project"],
      ar: ["كل الأعمال", "ما أنجزناه", "يعمل على", "مدة البناء", "المشكلة", "الحل", "", "بالأرقام", "مبني بـ", "المشروع التالي", "الشاشة الرئيسية", "المشروع السابق"],
    },
    serv: {
      en: ["Ask for this service", "What you get", "You need this when", "We have done it before", "More services", "All services"],
      ar: ["اطلب هذه الخدمة", "ماذا تستلم", "تحتاجها حين", "فعلناها من قبل", "خدمات أخرى", "كل الخدمات"],
    },
  };

  const singles: [Case, string[], unknown][] = [];
  for (const k in v) {
    const p = k.split("."), x = v[k];
    if (p[0] === "p" && isPair(x)) { const c = all.find((c) => c.s === p[1]); if (c) editCase(c, p, x) }
    if (p[0] === "x") { const c = all.find((c) => c.s === p[1]); if (c) singles.push([c, p, x]) }
    if (p[0] === "s") { const s = S.find((s) => s.s === p[1]); if (s) editService(s, p, x) }
    if (p[0] === "w" && isPair(x) && (p[1] === "case" || p[1] === "serv")) { const w = words[p[1]], i = index(p[2]); if (w.en[i]) [w.en[i], w.ar[i]] = both(x, false) }
  }
  singles.sort((a, b) => (a[1][3] ?? "").localeCompare(b[1][3] ?? "")).forEach((x) => editOne(...x)); // after the texts, so the rows are there

  /* what is switched off. Rows keep their number in the dashboard for the keys of what is left */
  const shown = <T,>(list: T[], key: string) => list.map((_, i) => i).filter((i) => !hide[`${key}.${i}`]);
  for (const c of all) {
    c.fk = shown(c.f, `p.${c.s}.f`); c.rk = shown(c.r, `p.${c.s}.r`);
    c.ar.f = c.fk.map((i) => c.ar.f[i] ?? [c.f[i][0], c.f[i][1]]); c.f = c.fk.map((i) => c.f[i]);
    c.ar.r = c.rk.map((i) => c.ar.r[i] ?? c.r[i]); c.r = c.rk.map((i) => c.r[i]);
    const short = v[SHORT[c.s]];
    if (isPair(short)) c.ds = both(short, true);
  }
  const list = byOrder(all.filter((c) => !hide["p." + c.s]), (c) => c.s, o.order?.p), has = (s: string) => list.some((c) => c.s === s);
  for (const s of S) {
    s.gk = shown(s.g, `s.${s.s}.g`); s.wk = shown(s.w, `s.${s.s}.w`);
    s.g = s.gk.map((i) => s.g[i]); s.w = s.wk.map((i) => s.w[i]); s.p = s.p.filter(has);
  }

  const img: Record<string, string> = {}, lenses: Record<string, number[]> = { ...lens };
  for (const f in o.img) if (/^\/[\w./-]+$/.test(o.img[f])) { img[f] = o.img[f]; delete lenses[f] }
  const cards = (o.cards ?? CARDS).filter(has).slice(0, 4), social = (k: string, was: string) => (k in link ? (isHttps(link[k]) ? esc(link[k]) : "") : was);
  return {
    o: keep ? o : trim(o), keep, inbox, ai: ai && !o.bot?.noai, cases: list, services: S, lens: lenses, img, words, cards,
    know: (o.add?.k ?? []).filter((i) => !hide["k." + i]).map((i) => [v[`k.${i}.0`], v[`k.${i}.1`]]).filter((x): x is [Pair, Pair] => x.every(isPair)),
    email: esc((link.mail ?? "").trim() || EMAIL), linkedin: social("in", LINKEDIN), facebook: social("fb", FACEBOOK), whatsapp: (link.wa ?? "").replace(/\D/g, ""),
  };
}
