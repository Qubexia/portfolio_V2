/* What stays on every page: the skip link, the bar, and the menu sheet of small screens. */
import { dress } from "./overlay";
import type { SiteData } from "./types";

export const chromeHtml = (d: SiteData) => dress(d, `<a class="skip" href="/#services" data-k="t.misc.1" data-ar="انتقل إلى المحتوى">Skip to content</a>
<header id="bar">
  <a class="logo" href="/#top" aria-label="BLACKCODE, back to the top" data-ar-label="BLACKCODE، إلى أعلى الصفحة"><i></i><b>BLACKCODE</b></a>
  <nav id="links" aria-label="Main" data-ar-label="القائمة الرئيسية"><a href="/#services" data-k="t.header.1" data-ar="الخدمات">Services</a><a href="/#start" data-k="t.header.2" data-ar="نقاط البداية">Where to start</a><a href="/#process" data-k="t.header.3" data-ar="طريقة العمل">How we work</a><a href="/projects" data-k="t.header.4" data-ar="المشاريع">Projects</a><a href="/#faq" data-k="t.header.5" data-ar="الأسئلة">Questions</a><span id="mark"></span></nav>
  <div class="side"><button class="lang" id="lang" lang="ar" aria-label="اعرض الموقع بالعربية">عربي</button><a class="btn" href="/#contact" data-k="t.header.6" data-ar="ابدأ مشروعك">Start a project</a>
  <button id="burger" aria-label="Menu" aria-expanded="false" aria-controls="sheet"></button></div>
</header>
<div id="sheet" role="dialog" aria-label="Menu" data-ar-label="القائمة"><ul><li><a href="/#services" style="--n:0" data-k="t.header.1" data-ar="الخدمات">Services</a></li><li><a href="/#start" style="--n:1" data-k="t.header.2" data-ar="نقاط البداية">Where to start</a></li><li><a href="/#process" style="--n:2" data-k="t.header.3" data-ar="طريقة العمل">How we work</a></li><li><a href="/projects" style="--n:3" data-k="t.header.4" data-ar="المشاريع">Projects</a></li><li><a href="/#faq" style="--n:4" data-k="t.header.5" data-ar="الأسئلة">Questions</a></li><li><a href="/#contact" style="--n:5" data-k="t.header.6" data-ar="ابدأ مشروعك">Start a project</a></li></ul>
  <div><a class="mail u" href="mailto:${d.email}">${d.email}</a><p data-k="t.header.7" data-ar="القاهرة والرياض وعن بُعد">Cairo, Riyadh and remote</p></div></div>`);
