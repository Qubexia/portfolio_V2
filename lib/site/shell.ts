/* The one document behind every address. The server fills in the page that was asked for; the browser adds the others
   (see fill) and then moves between them without reloading, so a picture can grow from one page into the next. */
import { assistantHtml } from "./assistant";
import { chromeHtml } from "./chrome";
import { homeHtml } from "./home";
import { type Lang, localize, single } from "./lang";
import { bilingual } from "./overlay";
import { caseHtml, serviceHtml } from "./pages";
import { name, pictures, src, type } from "./parts";
import { projectsHtml } from "./projects";
import type { SiteData, View } from "./types";

/** In one language, or in both for the dashboard's preview, which changes the language in place. */
export function shellHtml(d: SiteData, view: View, lang?: Lang) {
  const open = (id: string, on: boolean, html: () => string) => `<div id="${id}"${on ? "" : " hidden"}>${on ? html() : ""}</div>`;
  const one = view.k === "case" || view.k === "serv";
  const page = () => (view.k === "case" ? caseHtml(d, d.cases.find((c) => c.s === view.s)!) : view.k === "serv" ? serviceHtml(d, d.services.find((s) => s.s === view.s)!) : "");
  const html = bilingual(`${chromeHtml(d)}
<main>
${open("home", view.k === "home", () => homeHtml(d))}
${open("proj", view.k === "proj", () => projectsHtml(d))}
${open("case", one, page)}
</main>
${assistantHtml(d)}${whatsapp(d)}${look(d)}`);
  return lang ? localize(single(view.k === "case" ? described(d, html, lang) : html, lang), lang) : html;
}

/** On the page of a project its screens say whose they are, for picture search. Elsewhere the name stands beside them. */
function described(d: SiteData, html: string, lang: Lang) {
  const i = lang === "ar" ? 1 : 0, says = new Map(d.cases.flatMap((c) => pictures(c).map((f) => [src(d, f, 420).split("&amp;")[0], `${name(c)[i]}: ${type(c)[i]}`] as const)));
  return html.replace(/<img src="([^"&]*)([^>]*?) alt=""/g, (all, file: string, rest: string) => (says.has(file) ? `<img src="${file}${rest} alt="${says.get(file)!.replace(/"/g, "&quot;")}"` : all));
}

/** Whether this document is the Arabic one, by its address. */
export const arabicAddress = () => /^\/ar(\/|$)/.test(location.pathname);

const color = (c?: string) => (c && /^#[0-9a-f]{6}$/i.test(c) ? c : ""), number = (n: unknown, a: number, b: number) => (Number(n) ? Math.min(b, Math.max(a, Number(n))) : 0);
/** Colours, weight and size chosen in the dashboard. */
function look({ o: { theme: t = {} } }: SiteData) {
  const vars = ([["paper", "bg"], ["ink", "ink"], ["seal", "accent"]] as const).filter(([k]) => color(t[k])).map(([k, v]) => `--${v}:${t[k]}`).join(";"), hw = number(t.hw, 100, 900), size = number(t.size, 0.7, 1.5);
  const css = (vars ? `:root:root{${vars}}` : "") + (hw ? `html:lang(ar) :is(h1,h2,h3):not(#_#_){font-weight:${hw}}` : "") + (size && size !== 1 ? `:root:root{--size:${size}}` : "");
  return css ? `<style>${css}</style>` : "";
}
const whatsapp = (d: SiteData) => (d.whatsapp ? `<a class="wafix"${d.o.bot?.off ? "" : ' style="--bot:74px"'} href="https://wa.me/${d.whatsapp}" target="_blank" rel="noopener" data-ar="واتساب">WhatsApp</a>` : "");

/** Adds a page the server left out, and says whether it did. Its pictures wait until it is shown. */
export function fill(d: SiteData, id: "home" | "proj") {
  const box = document.getElementById(id)!;
  if (box.childElementCount) return false;
  box.innerHTML = localize(bilingual(id === "home" ? homeHtml(d) : projectsHtml(d)), arabicAddress() ? "ar" : "en").replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" ');
  return true;
}
