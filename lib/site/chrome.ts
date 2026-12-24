/* What stays on every page: the skip link, the bar, and on small screens the dock with its menu. */
import { dress } from "./overlay";
import { el, label, logo, places, two } from "./parts";
import type { Pair, SiteData } from "./types";

export function chromeHtml(d: SiteData) {
  const start = el("a", "t.header.6", ["Start a project", "ابدأ مشروعك"] as Pair, 'class="cta" href="/#contact"'), P = places(d), menu = label(["Menu", "القائمة"]);
  return dress(d, `${el("a", "t.misc.1", ["Skip to content", "انتقل إلى المحتوى"], 'class="skip" href="/#why"')}
<header id="bar"><div class="nb">${logo()}<span class="here" aria-hidden="true"></span><nav id="links" ${label(["Main", "القائمة الرئيسية"])}><div><i class="hl" aria-hidden="true"></i>${P.map(([k, h, n]) => el("a", k, n, `href="${h}"`)).join("")}</div></nav><button id="lang" class="lg" type="button" ${label(["اعرض الموقع بالعربية", "Show the site in English"])}><span class="e" lang="ar">عربي</span><span class="a" lang="en">EN</span></button>${start}<div class="prog" aria-hidden="true"></div></div></header>
<div id="veil"></div><nav id="sheet" ${menu} inert><a href="/#top" style="--i:0"><span>${two(["Home", "الرئيسية"])}</span></a>${P.map(([k, h, n], i) => `<a href="${h}" style="--i:${i + 1}">${el("span", k, n)}</a>`).join("")}</nav>
<div id="dock"><button id="burger" type="button" aria-expanded="false" aria-controls="sheet" ${menu}><i></i><span class="here"></span></button>${d.o.bot?.off ? "" : `<button id="dock-b" type="button" aria-controls="bot-p" ${label(["Ask the AI assistant", "اسأل المساعد الذكي"])}><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#chat"/></svg></button>`}${start}</div>`);
}
