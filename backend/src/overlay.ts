import { BadRequestException } from "@nestjs/common";

/* An overlay is what the dashboard changed on the site's original content, and nothing else:
   v      { key: [english, arabic] }. Keys starting with "x." hold one value, "s.<service>.p" holds project slugs
   hide   { key: 1 }                  order  { sec, p, q }: sections, projects, questions
   add    { p: projects, q: question ids, k: ids of things only the assistant knows }
   cards  the projects on the home page               cnt    how many features and numbers a project has
   bot, theme, link, img (name → uploaded path), seo { title, desc }
   The website reads it (lib/site/overlay.ts), so a wrong shape is refused here. */
export type Overlay = Record<string, unknown>;

type Check = (x: unknown) => boolean;
const text = (max: number): Check => (x) => typeof x === "string" && x.length <= max;
const num: Check = (x) => typeof x === "number" && Number.isFinite(x);
const list = (item: Check, max: number): Check => (x) => Array.isArray(x) && x.length <= max && x.every(item);
const pair: Check = (x) => Array.isArray(x) && x.length === 2 && x.every(text(8000));
const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const map = (key: RegExp, value: (k: string) => Check, max = 5000): Check => (x) => isObject(x) && Object.keys(x).length <= max && Object.entries(x).every(([k, v]) => key.test(k) && value(k)(v));
/** Every key is optional; none may be unknown. */
const only = (keys: Record<string, Check>): Check => (x) => isObject(x) && Object.entries(x).every(([k, v]) => Object.hasOwn(keys, k) && keys[k](v));

const KEY = /^[\w.-]{1,120}$/, NAME = /^[\w-]{1,80}$/;
const slug: Check = (x) => typeof x === "string" && NAME.test(x);
const flag: Check = (x) => x === 1 || x === true;
const words: Check = text(8000);
const texts = { n: words, t: words, d: words, did: words, on: words, tm: words, q: words, a: words, k: words };
/** A new project. The website reads every field of it, so all are needed. */
const project: Check = (x) => {
  const row = (n: number): Check => (r) => list(words, n)(r) && (r as unknown[]).length >= 2;
  const full = only({ ...texts, s: slug, y: num, c: text(40), sh: text(20), tg: text(80), v: (v) => v === null, f: list(row(3), 40), r: list(row(3), 40), ar: only({ ...texts, f: list(row(3), 40), r: list(row(3), 40) }) });
  if (!full(x)) return false;
  const p = x as Record<string, unknown>, ar = p.ar as Record<string, unknown> | undefined, base = ["n", "t", "d", "did", "on", "tm", "q", "a"];
  return !!ar && [...base, "s", "y", "c", "sh", "f", "r", "k"].every((k) => k in p) && [...base, "f", "r"].every((k) => k in ar);
};

const PARTS: Record<string, Check> = {
  v: map(KEY, (k) => (k.startsWith("x.") ? (x) => text(500)(x) || num(x) : /^s\.[\w-]+\.p$/.test(k) ? list(slug, 12) : pair)),
  hide: map(KEY, () => flag),
  order: only({ sec: list(slug, 40), p: list(slug, 500), q: list(slug, 200) }),
  add: only({ p: list(project, 300), q: list(slug, 200), k: list(slug, 200) }),
  cards: list(slug, 4),
  cnt: map(KEY, () => num),
  bot: only({ off: flag, nonudge: flag, noai: flag }),
  theme: only({ paper: text(20), ink: text(20), seal: text(20), hw: num, size: num, th: num, flat: flag, still: flag }),
  link: map(/^(mail|wa|in|fb|to:[\w.-]{1,120})$/, () => text(500)),
  img: map(NAME, () => (x) => typeof x === "string" && x.length <= 300 && /^\/(uploads|work)\/[\w./-]+$/.test(x) && !x.includes("..")),
  seo: only({ title: pair, desc: pair }),
};

export function checkOverlay(data: Overlay): Overlay {
  if (!isObject(data)) throw new BadRequestException("Not a content file");
  for (const [k, v] of Object.entries(data)) {
    if (!Object.hasOwn(PARTS, k)) throw new BadRequestException("Unknown part: " + k.slice(0, 40));
    if (!PARTS[k](v)) throw new BadRequestException("Wrong shape in: " + k);
  }
  return data;
}

/** What anyone may read: the overlay without the texts of what is switched off. */
export function publicView(data: Overlay): Overlay {
  const { v, hide = {}, add, ...rest } = data as { v?: Record<string, unknown>; hide?: Record<string, unknown>; add?: { p?: { s: string }[]; q?: string[]; k?: string[] } };
  /* p.<project>.…, x.<project>.… , q.<id>.… and k.<id>.… belong to something that hides as a whole */
  const gone = (k: string) => { const [kind, id] = k.split("."); return hide[k] || ("pqk".includes(kind) && hide[`${kind}.${id}`]) || (kind === "x" && hide["p." + id]) };
  return {
    ...rest, ...(data.hide ? { hide } : {}), ...(v && { v: Object.fromEntries(Object.entries(v).filter(([k]) => !gone(k))) }),
    ...(add && { add: { ...add, ...(add.p && { p: add.p.filter((p) => !hide["p." + p.s]) }), ...(add.k && { k: add.k.filter((k) => !hide["k." + k]) }) } }),
  };
}
