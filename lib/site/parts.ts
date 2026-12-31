/* The parts the pages share. English is the text, Arabic waits beside it in data-ar until bilingual() (overlay.ts) puts both on the page. */
import { esc, isHttps, markup } from "./overlay";
import type { Case, Pair, SiteData } from "./types";

/** One element in both languages. The key says where its text is edited (see overlay.ts). */
export const el = (tag: string, k: string, [en, ar]: Pair, attrs = "") => `<${tag}${attrs && " " + attrs}${k && ` data-k="${k}"`} data-ar="${markup(ar)}">${en}</${tag}>`;
/** Both languages where an element holds more than its own text. */
export const two = ([en, ar]: Pair) => `<span class="e">${en}</span><span class="a">${ar}</span>`;
/** A label for screen readers in both languages. */
export const label = ([en, ar]: Pair) => `aria-label="${en}" data-ar-label="${ar}"`;

/** A part that moves with the scroll: its keyframes, and the slice of its scene it plays in, in percent. */
export const m = (k: string, s: number, e: number, cls = "", style = "") => `class="m${cls && " " + cls}" style="--k:${k};--s:${+s.toFixed(1)};--e:${+e.toFixed(1)}${style && ";" + style}"`;

/** A service that is switched off loses its links. */
export const off = (d: SiteData, service: string) => (d.o.hide?.["s." + service] ? " hidden" : "");

/* ---- pictures ---- */
/** Sharper copies of two old screens. */
const BETTER: Record<string, string> = { evo1: "/img/w-evo1.webp", evo2: "/img/w-evo2.webp" };
/** Wide screens, by name. Uploads that are wider than tall are named so by the dashboard. */
export const isWide = (f: string) => /^(molnz|haraj)|bookings|dashboard|review|admin|orders|reports|celebs/.test(f);
/** The widths the image optimizer may serve (next.config.ts). */
export type Width = 420 | 750 | 1080;
export const src = (d: Pick<SiteData, "img">, f: string, w: Width) => `/_next/image?url=${encodeURIComponent(d.img[f] ?? BETTER[f] ?? `/img/${f}.jpg`)}&amp;w=${w}&amp;q=75`;
/** A screen at the size it is shown. The first pictures of a page pass their own attributes; every other one waits until it is near. */
export function pic(d: Pick<SiteData, "img">, f: string, w: Width, attrs = 'loading="lazy"') {
  const [W, H] = isWide(f) ? [1600, 1000] : [739, 1600], big = w === 420 ? 750 : 1080;
  return `<img src="${src(d, f, w)}"${w < 1080 ? ` srcset="${src(d, f, big)} 2x"` : ""} width="${W}" height="${H}" alt="" data-n="${f}" ${attrs}>`;
}
/** Every picture of the project once: the main screen first, then the ones the features talk about. */
export const pictures = (c: Case) => [...new Set([...(c.v ? c.v.slice(0, 2) : []), ...c.f.map((x) => x[2])] as string[])].filter(Boolean);
export const phone = (inner: string) => `<div class="dev"><div class="gl">${inner}</div></div>`;
export const browser = (inner: string) => `<div class="br"><i></i>${inner}</div>`;

/* ---- time ---- */
const amount = (c: Case) => parseInt(c.tm) || 0, months = (c: Case) => /month/.test(c.tm);
export const weeks = (c: Case) => amount(c) * (months(c) ? 4.35 : 1);
/** The same on a ruler where a month is four ticks. */
export const ticks = (c: Case) => amount(c) * (months(c) ? 4 : 1);
export const ruler = (n: number, all = n) => `<i class="dots" style="--n:${n};--a:${all}" aria-hidden="true"></i>`;

/* ---- colour: every ground of a project is made from the one colour it has in the dashboard ---- */
function hsl(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(h * 60), d ? d / (1 - Math.abs(2 * l - 1)) : 0];
}
/** A light ground, a dark one for text and full panels, and one between them for its column. */
export function tones(c: Case) {
  const [h, s] = hsl(c.c), k = Math.min(1, s / 0.2), t = (sat: number, light: number) => `hsl(${h} ${Math.round(sat * k)}% ${light}%)`;
  return { soft: t(38, 88), deep: t(42, 23), mid: t(36, 64) };
}

/* ---- names and links ---- */
/** Kinds of work of the first projects. Those added or changed in the dashboard carry their own (tg). */
const TG: Record<string, string> = { molnz: 'web mobile shop', evo: 'mobile', visionway: 'mobile', realestate: 'mobile shop', buildstore: 'mobile shop', harajcom: 'web shop', fawateer: 'mobile api', darzah: 'web mobile shop', asema: 'web mobile shop', 'orbit-hr': 'web systems', throwline: 'mobile', 'bayan-learn': 'web', 'waypoint-maps': 'mobile', 'ledger-pro': 'web systems', 'souq-express': 'web shop api', 'pulse-clinic': 'web mobile systems', 'atlas-crm': 'web systems' };
export const kinds = (c: Case) => c.tg ?? TG[c.s] ?? "";
export const name = (c: Case): Pair => [c.n, c.ar.n];
export const type = (c: Case): Pair => [c.t, c.ar.t];
export const about = (c: Case): Pair => [c.d, c.ar.d];
export const time = (c: Case): Pair => [c.tm, c.ar.tm];
export const work = (c: Case) => `/work/${c.s}`;
/** Arabic counts: three to ten take the plural, more take the singular. */
export const projectsAr = (n: number) => (n > 2 && n < 11 ? `${n} مشاريع` : `${n} مشروعًا`);

export const logo = (cls = "") => `<a class="logo${cls && " " + cls}" href="/#top" ${label(["BLACKCODE, back to the top", "BLACKCODE، إلى أعلى الصفحة"])}><i></i><b></b></a>`;

/** The places of the bar, the menu and the footer: key, address, name. */
export const places = (d: SiteData): [string, string, Pair][] => ([
  ["t.header.4", "/projects", ["Projects", "مشاريعنا"]], ["t.header.1", "/#services", ["Services", "خدماتنا"]], ["t.header.3", "/#why", ["Why us", "لماذا نحن"]], ["t.header.2", "/#start", ["Where to start", "نقاط البداية"]], ["t.header.5", "/#reviews", ["Reviews", "الآراء"]],
] as [string, string, Pair][]).filter(([, h]) => h !== "/#reviews" || d.o.reviews?.length);

export const footer = (d: SiteData) => {
  const out = (url: string, k: string, name: Pair) => (url ? el("a", k, name, `href="${url}" target="_blank" rel="noopener"`) : "");
  return `<footer><div class="in">${el("p", "t.footer.1", ["We build it, and we stay.", "نبنيه، ونبقى معك."], 'class="fl"')}<nav ${label(["Footer", "روابط آخر الصفحة"])}>${places(d).map(([k, h, n]) => el("a", k, n, `href="${h}"`)).join("")}</nav>
${logo("big")}<div class="fb"><span>BLACKCODE © ${new Date().getFullYear()}</span><a class="mailx" dir="ltr" href="mailto:${d.email}">${d.email}</a>${out(d.whatsapp && `https://wa.me/${d.whatsapp}`, "", ["WhatsApp", "واتساب"])}${out(d.linkedin, "t.footer.11", ["LinkedIn", "لينكدإن"])}${out(d.facebook, "t.footer.12", ["Facebook", "فيسبوك"])}${out(d.instagram, "", ["Instagram", "إنستجرام"])}${out(d.tiktok, "", ["TikTok", "تيك توك"])}${el("span", "t.header.7", ["Cairo, Egypt", "القاهرة، مصر"])}${el("a", "", ["Privacy", "الخصوصية"], 'href="/privacy"')}</div></div></footer>`;
};

/** The closing invitation of the inner pages. */
export const invite = (k: string, text: Pair, attrs = "") => `<section class="pgs"><div class="in"><a class="last" href="/#contact"${attrs && " " + attrs}><span class="v" style="--k:liftup;--s:0;--e:34">${el("span", k, text)}</span>${el("span", "t.askus.2", ["Start a project", "ابدأ مشروعك"], 'class="cta"')}</a></div></section>`;

/* ---- the card of a project. On the projects page some take two places (field is set); under a service all are alike ---- */
export function projectCard(d: SiteData, c: Case, field?: string) {
  const P = pictures(c), [a, b] = P.filter((f) => !isWide(f)), main = P[0], lead = field != null && d.cards.includes(c.s) && a && b, wide = !lead && main && isWide(main), k = (f: string) => `p.${c.s}.${f}`, shot = `data-shot="${c.s}" loading="lazy"`;
  const art = lead ? `<span class="pa two">${pic(d, b, 420, 'class="b2" loading="lazy"')}${pic(d, a, 420, `class="b1" ${shot}`)}</span>` : wide ? `<span class="pa wdx">${pic(d, main, 750, shot)}</span>` : main ? `<span class="pa">${pic(d, main, 420, `class="b1" ${shot}`)}</span>` : `<span class="pa ty">${el("span", k("d"), about(c))}</span>`;
  return `<li class="pc${field == null ? (wide ? " wd1" : "") : lead || wide ? " w2" : ""}"${field && ` data-c="${field}"`}><div class="v" style="--k:tilt;--s:0;--e:34;--c:${tones(c).soft}"><a href="${work(c)}"><span class="pt1">${el("b", k("n"), name(c))}${el("span", k("t"), type(c))}${field != null && (lead || wide) ? el("span", k("d"), about(c), 'class="pd"') : ""}</span>${art}${el("em", k("tm"), time(c))}</a></div></li>`;
}

/* ---- what clients said ---- */
/** Each in the language it was written in, with where it comes from, and stamped with the place and the month. Newest first, and the ones of a few words after the others. */
export function reviews(d: SiteData) {
  const all = d.o.reviews ?? [], few = (r: { text: string }) => r.text.length < 40;
  return [...all.filter((r) => !few(r)), ...all.filter(few)].map((r) => {
    const arabic = /[\u0590-\u08ff]/.test(r.text), n = r.text.length, open = r.src !== "form" && isHttps(r.url), host = open ? new URL(r.url).hostname.replace(/^www\./, "") : "";
    const month = (l: string) => new Date(r.at).toLocaleDateString(l, { month: "short", timeZone: "UTC" }), where: Pair = r.src === "mostaql" ? ["Mostaql", "مستقل"] : host ? [esc(host), esc(host)] : ["Direct", "مباشرة"];
    const stamp = `<div class="stamp${where[0].length > 9 ? " lg" : ""}" aria-hidden="true">${el("em", "", where)}${el("strong", "", [month("en-GB"), month("ar-EG")])}<em>${new Date(r.at).getUTCFullYear()}</em></div>`;
    const from = open ? el("a", "", r.src === "mostaql" ? ["Read it on Mostaql", "اقرأه على مستقل"] : ["Read the original", "اقرأ الأصل"], `href="${esc(r.url)}" target="_blank" rel="noopener nofollow"`) : el("span", "", ["Written to us directly", "كتبه لنا مباشرة"]);
    return `<li dir="${arabic ? "rtl" : "ltr"}"><blockquote lang="${arabic ? "ar" : "en"}"${n > 300 ? ' class="q2"' : n > 110 ? ' class="q1"' : n < 60 ? ' class="q0"' : ""}>${esc(r.text).replace(/\n/g, "<br>")}</blockquote><div class="by"><p><b dir="auto">${esc(r.name)}</b>${[r.role, r.work].filter(Boolean).map((t) => `<span dir="auto">${esc(t)}</span>`).join("")}${from}</p>${stamp}</div></li>`;
  });
}
