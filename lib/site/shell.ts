/* The one document behind every address. The server fills in the page that was asked for; the browser adds the others
   (see fill) and then moves between them without reloading, so the ink flows from one page into the next. */
import { assistantHtml } from "./assistant";
import { chromeHtml } from "./chrome";
import { homeHtml } from "./home";
import { caseHtml, serviceHtml } from "./pages";
import { projectsHtml } from "./projects";
import type { SiteData, View } from "./types";

export function shellHtml(d: SiteData, view: View) {
  const open = (id: string, on: boolean, html: () => string) => `<div id="${id}"${on ? "" : " hidden"}>${on ? html() : ""}</div>`;
  const one = view.k === "case" || view.k === "serv";
  const page = () => (view.k === "case" ? caseHtml(d, d.cases.find((c) => c.s === view.s)!, false) : view.k === "serv" ? serviceHtml(d, d.services.find((s) => s.s === view.s)!, false) : "");
  return `<canvas id="ink" aria-hidden="true"></canvas>
${chromeHtml(d)}
<main>
${open("home", view.k === "home", () => homeHtml(d))}
${open("proj", view.k === "proj", () => projectsHtml(d))}
${open("case", one, page)}
</main>
${assistantHtml(d)}${whatsapp(d)}${look(d)}`;
}

const color = (c?: string) => (c && /^#[0-9a-f]{6}$/i.test(c) ? c : ""), number = (n: unknown, a: number, b: number) => (Number(n) ? Math.min(b, Math.max(a, Number(n))) : 0);
/** Colours, weight and size chosen in the dashboard. */
function look({ o: { theme: t = {} } }: SiteData) {
  const vars = (["paper", "ink", "seal"] as const).filter((k) => color(t[k])).map((k) => `--${k}:${t[k]}`).join(";"), hw = number(t.hw, 100, 900), size = number(t.size, 0.7, 1.5);
  const css = (vars ? `:root:root{${vars}}` : "") + (hw ? `html:lang(ar) :is(h1,h2,h3,.h1):not(#_#_){font-weight:${hw}!important}` : "") + (size && size !== 1 ? `body{zoom:${size}}` : "");
  return css ? `<style>${css}</style>` : "";
}
const whatsapp = (d: SiteData) => (d.whatsapp ? `<a class="wafix"${d.o.bot?.off ? "" : ' style="--bot:78px"'} href="https://wa.me/${d.whatsapp}" target="_blank" rel="noopener" data-ar="واتساب">WhatsApp</a>` : "");

/** Adds the pages the server left out. */
export function fill(d: SiteData) {
  const home = document.getElementById("home")!, proj = document.getElementById("proj")!;
  if (!home.childElementCount) home.innerHTML = homeHtml(d);
  if (!proj.childElementCount) proj.innerHTML = projectsHtml(d);
}
