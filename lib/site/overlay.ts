/* What the dashboard publishes: only the differences from the original content, as notes over it. The API checks its shape (backend/src/overlay.ts).
   Every text of the site has a key, written in the templates as data-k="t.top.1":
   t.<part>.<n> headings and labels    d.<i>.<j> where to start      q.<id>.<0|1> questions      k.<id>.<0|1> what only the assistant knows
   p.<project>.… and x.<project>.…     s.<service>.…                 w.case|serv.<i> words of the inner pages
   o.<blank>.<choice> and g.<blank> the sentence of the request form */
import type { Pair, SiteData } from "./types";

/** A project added in the dashboard: a case whose features may still lack a picture. */
export type AddedCase = { s: string; n: string; t: string; y: number; c: string; sh: string; d: string; did: string; on: string; tm: string; q: string; a: string; k: string; tg?: string; f: string[][]; r: string[][]; ar: { n: string; t: string; d: string; did: string; on: string; tm: string; q: string; a: string; k?: string; f: string[][]; r: string[][] } };

/** What a client said about us, as the API gives it. Plain text. */
export type Review = { id: string; at: number; name: string; role: string; work: string; text: string; src: string; url: string };

export type Overlay = {
  v?: Record<string, unknown>;
  hide?: Record<string, unknown>;
  order?: { sec?: string[]; p?: string[]; q?: string[] };
  add?: { p?: AddedCase[]; q?: string[]; k?: string[] };
  bot?: { off?: unknown; nonudge?: unknown; noai?: unknown };
  theme?: { paper?: string; ink?: string; seal?: string; hw?: number; size?: number; th?: number; flat?: unknown; still?: unknown };
  link?: Record<string, string>;
  img?: Record<string, string>;
  seo?: { title?: Pair; desc?: Pair };
  cards?: string[];
  /** the approved ones. They are not part of what the dashboard publishes: the API adds them */
  reviews?: Review[];
};

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Text with its line breaks. The archive's descriptions carry a second line in <small>. */
export const htm = (s: unknown) => esc(s).replace(/\n/g, "<br>").replace(/&lt;(\/?small)&gt;/g, "<$1>");
/** Markup kept in an attribute, to be put on the page later. */
export const markup = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
/** HTML-safe text back to plain text, for titles and descriptions. */
export const plain = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
export const isPair = (x: unknown): x is Pair => Array.isArray(x) && x.length === 2 && x.every((t) => typeof t === "string");
export const isHttps = (u: unknown): u is string => typeof u === "string" && /^https:\/\/[^\s"<>]+$/.test(u);
/** The dashboard names places by the hash they had in the design: #why, #projects, #case-evo, #service-web. */
export const place = (h: string) => (h === "#projects" ? "/projects" : h.startsWith("#case-") ? "/work/" + h.slice(6) : h.startsWith("#service-") ? "/services/" + h.slice(9) : "/" + h);

const ATTRS = String.raw`(?:\s+[\w-]+(?:="[^"]*")?)`;
const KEYED = new RegExp(String.raw`<([a-z][a-z0-9]*)(${ATTRS}*?)(\s+data-k="([a-z]\.[\w.-]+)")(${ATTRS}*\s*)>`, "g");

const PAIRED = /<([a-z]\w*)([^<>]*?) data-ar="([^"]*)"([^<>]*)>/g;
/** Puts both languages on the page: the text of every element that carries data-ar becomes two spans, and the style sheet shows the one being read.
    So either language is there before any script runs, and switching is instant. Such an element holds text only (or <br> and <small>). */
export function bilingual(html: string) {
  let out = "", at = 0;
  PAIRED.lastIndex = 0;
  for (let m = PAIRED.exec(html); m; m = PAIRED.exec(html)) {
    const [all, tag, before, ar, after] = m, start = m.index + all.length, end = html.indexOf(`</${tag}>`, start);
    out += html.slice(at, m.index) + `<${tag}${before}${after}><span class="e">${html.slice(start, end)}</span><span class="a">${ar.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")}</span>`;
    at = PAIRED.lastIndex = end;
  }
  return out + html.slice(at);
}

/** Puts the dashboard's texts, links and hidden parts into finished markup. The keys themselves stay only where the dashboard edits the page.
    A keyed element holds text only (or <br> and <small>), so it ends at the first closing tag of its kind.
    One without data-ar has put its text in place itself (the promise in home.ts, which is cut into words). */
export function dress(d: SiteData, html: string) {
  const { v = {}, hide = {}, link = {} } = d.o;
  let out = "", at = 0;
  KEYED.lastIndex = 0;
  for (let m = KEYED.exec(html); m; m = KEYED.exec(html)) {
    const [all, tag, before, key, k, after] = m, end = m.index + all.length, to = link["to:" + k], text = "tdq".includes(k[0]) && isPair(v[k]) && / data-ar="/.test(before + after) ? (v[k] as Pair) : null;
    let attrs = before + (d.keep ? key : "") + after;
    if (tag === "a" && to) { const href = isHttps(to) ? to : /^#[\w-]+$/.test(to) ? place(to) : ""; if (href) attrs = attrs.replace(/ href="[^"]*"/, () => ` href="${esc(href)}"`) }
    if (text) attrs = attrs.replace(/ data-ar="[^"]*"/, () => ` data-ar="${markup(htm(text[1]))}"`);
    if (hide[k]) attrs += " hidden";
    out += html.slice(at, m.index) + `<${tag}${attrs}>`;
    at = end;
    if (text) { out += htm(text[0]); at = html.indexOf(`</${tag}>`, end) }
  }
  out += html.slice(at);
  if (!d.keep) out = out.replace(/ data-n="[^"]*"/g, "");

  /* links to a hidden section go with it. A section is named by its id, wherever it stands in the tag */
  for (const k in hide) {
    const id = /^sec\.([\w-]+)$/.exec(k)?.[1];
    if (!id) continue;
    out = out.replace(new RegExp(`<section(?=[^<>]* id="${id}")`), "<section hidden")
      .replace(new RegExp(`<a (?=(?:[\\w-]+="[^"]*"\\s+)*href="/#${id}")`, "g"), "<a hidden ");
  }
  /* the choices of the request form */
  for (const k in v) {
    const [kind, name, value] = k.split("."), t = v[k];
    if (!isPair(t) || !/^\w+$/.test(name ?? "")) continue;
    if (kind === "o") out = out.replace(new RegExp(`(name="${name}" value="${value}") data-p="[^"]*" data-pa="[^"]*"`), (_, a) => `${a} data-p="${esc(t[0])}" data-pa="${esc(t[1])}"`);
    if (kind === "g") out = out.replace(new RegExp(`(<u data-g="${name}") data-ph="[^"]*" data-pha="[^"]*"`), (_, a) => `${a} data-ph="${esc(t[0])}" data-pha="${esc(t[1])}"`);
  }
  for (const k in hide) {
    const m = /^o\.(\w+)\.(\w+)$/.exec(k);
    if (m) out = out.replace(new RegExp(`<label>(?=<input type="\\w+" name="${m[1]}" value="${m[2]}")`), "<label hidden>");
  }
  return out;
}
