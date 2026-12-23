/* The parts of the pages that repeat for every project or service. English is the text, Arabic waits beside it in data-ar. */
import { esc, htm, isHttps, markup } from "./overlay";
import type { Review } from "./overlay";
import type { Case, Pair, SiteData } from "./types";

const attr = (s: string) => s.replace(/"/g, "&quot;");
/** One element in both languages. The key says where its text is edited (see overlay.ts). */
const el = (tag: string, k: string, [en, ar]: Pair, attrs = "") => `<${tag}${attrs && " " + attrs}${k && ` data-k="${k}"`} data-ar="${markup(ar)}">${en}</${tag}>`;

/** A service that is switched off loses its links. */
export const off = (d: SiteData, service: string) => (d.o.hide?.["s." + service] ? " hidden" : "");

export const img = (d: Pick<SiteData, "img">, f: string, ext = "jpg") => d.img[f] ?? `/img/${f}.${ext}`;
/** Wide screens, by name. Uploads that are wider than tall are named so by the dashboard. */
export const isWide = (f: string) => /^(molnz|haraj)|bookings|dashboard|review|admin|orders|reports|celebs/.test(f);
export const weeks = (c: Case) => parseInt(c.tm) * (/month/.test(c.tm) ? 4.35 : 1) || 0;
const name = (c: Case): Pair => [c.n, c.ar.n];
const typeYear = (c: Case): Pair => [`${c.t}, ${c.y}`, `${c.ar.t}، ${c.y}`];
const work = (c: Case) => `/work/${c.s}`;
/** The three facts of a project. Their labels are texts of the page they stand on, numbered from `n`. */
const facts = (c: Case, zone: string, n: number) => `<dl>${([[["What we did", "ما أنجزناه"], [c.did, c.ar.did], "did"], [["Runs on", "يعمل على"], [c.on, c.ar.on], "on"], [["Built in", "مدة البناء"], [c.tm, c.ar.tm], "tm"]] as [Pair, Pair, string][]).map(([t, d, k], i) => `<div>${el("dt", `t.${zone}.${n + i}`, t)}${el("dd", `p.${c.s}.${k}`, d)}</div>`).join("")}</dl>`;

/* ---- numbers written out in running text. Past twenty they are plain digits ---- */
const EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const en = (n: number) => EN[n] ?? String(n);
const En = (n: number) => en(n)[0].toUpperCase() + en(n).slice(1);
const ALL_AR: Record<number, string> = { 17: "السبعة عشر" };
const REST_AR: Record<number, string> = { 11: "أحد عشر مشروعًا آخر" };

/* ---- home ---- */
const STATS: [string, Pair][] = [["40+", ["projects delivered", "مشروعًا سلّمناه"]], ["6", ["years", "سنوات"]], ["12", ["industries", "قطاعًا"]], ["99%", ["on time", "في الموعد"]]];
export const stats = () => STATS.map(([n, label], i) => `<div>${el("b", `t.top.${5 + i * 2}`, [n, n])}${el("span", `t.top.${6 + i * 2}`, label)}</div>`).join("");

/** The four folders: tint of the paper, colour behind the pieces, and where each piece of the product stands. */
const FOLDERS = [
  { s: "molnz", tint: "#f3d8cd", bg: "160deg,#a8412b,#86301f", ratio: "640/609", pieces: [["w-cats", "mo", 0, 0, 48.7, 60], ["w-stores", "", 51.3, 0, 48.7, 100], ["w-orders", "", 0, 53.7, 100, 150]] },
  { s: "visionway", tint: "#d0e4dc", bg: "200deg,#2f7264,#1f5348", ratio: "528/545", pieces: [["vision1", "ph mo", 0, 0, 47, 60], ["vision2", "ph", 53, 0, 47, 120]] },
  { s: "evo", tint: "#dcd4ec", bg: "170deg,#584a80,#33294f", ratio: "534/540", pieces: [["w-evo1", "ph dk mo", 0, 0, 47, 60], ["w-evo2", "ph dk", 53, 0, 47, 120]] },
  { s: "darzah", tint: "#edd9b8", bg: "165deg,#b98a58,#94683b", ratio: "688/542", pieces: [["darzah1", "ph mo", 0, 0, 36.3, 60], ["w-sales", "", 39.8, 0, 60.2, 100], ["w-tailor", "", 39.8, 57.2, 60.2, 150]] },
] as const;

type Folder = { c: Case; tint: string; bg: string; ratio: string; back: string; plain?: boolean; pieces: readonly (readonly [string, string, number, number, number, number])[] };
/** Any other project gets a folder in its own colour, with its first screens. */
function folder(c: Case, i: number): Folder {
  const P = [...new Set([...(c.v ? c.v.slice(0, 2) as string[] : []), ...c.f.map((x) => x[2])])].filter(Boolean), tall = P.filter((f) => !isWide(f)).slice(0, 2), wide = P.find(isWide);
  const [ratio, on, at]: [string, string[], number[][]] = tall.length > 1 ? ["528/545", tall, [[0, 47], [53, 47]]] : wide ? ["640/400", [wide], [[0, 100]]] : tall.length ? ["250/542", tall, [[0, 100]]] : ["1/1", [], []];
  return { c, tint: `color-mix(in srgb, ${c.c} 24%, #f7f1e6)`, bg: `165deg, ${c.c}, color-mix(in srgb, ${c.c} 72%, #120d08)`, ratio, back: FOLDERS[i % 4].s, plain: true, pieces: on.map((f, n) => [f, `${isWide(f) ? "" : "ph"}${n ? "" : " mo"}`.trim(), at[n][0], 0, at[n][1], 60 + n * 60] as const) };
}

export function folders(d: SiteData) {
  const F = d.cards.map((s, i): Folder => { const c = d.cases.find((c) => c.s === s)!, f = FOLDERS.find((f) => f.s === s); return f ? { ...f, c, back: s } : folder(c, i) }), n = F.length, k = (c: Case, f: string) => `p.${c.s}.${f}`;
  const rail = F.map(({ c }) => el("button", k(c, "n"), name(c), 'type="button"')).join("");
  /* the page is drawn for four folders; another number shares the width */
  const tab = (i: number) => (n === 4 ? "" : ` style="width:${100 / n}%;inset-inline-start:${(100 / n) * i}%"`);
  const card = ({ c, tint, bg, ratio, back, plain, pieces }: Folder, i: number) =>
    `<div class="card" style="--i:${i};--c:${c.c};--t:${tint}"><article class="scene" style="--bg:linear-gradient(${bg})"><i class="tb" aria-hidden="true"${tab(i)}>${el("span", k(c, "n"), name(c))}</i><div class="fc"><div class="wd">${el("h3", k(c, "n"), name(c))}${el("p", k(c, "t"), typeYear(c), 'class="kind"')}${el("p", k(c, "d"), [c.d, c.ar.d], 'class="say1"')}${facts(c, "works", 3)}${el("a", "t.works.6", ["See the project", "شاهد المشروع"], `class="btn" href="${work(c)}"`)}</div><div class="vw" style="--r:${ratio}"><img class="bk" src="/img/ink-${back}.webp" alt=""${plain ? ' style="filter:saturate(.2)"' : ""}><div class="cp">${pieces.map(([src, cl, x, y, w, m]) => `<img class="${cl}" src="${img(d, src, src.startsWith("w-") ? "webp" : "jpg")}" data-n="${src}" alt="" loading="lazy" style="--x:${x};--y:${y};--w:${w};--m:${m}">`).join("")}</div></div></div></article></div>`;
  return `<div class="rail" role="group" aria-label="Projects" data-ar-label="المشاريع"${n === 4 ? "" : ` style="grid-template-columns:repeat(${n || 1},1fr)"`}>${rail}</div>${F.map(card).join("")}`;
}

/** Every project by name, twice, so the line can pass without a seam. */
export function names(d: SiteData) {
  const li = (hidden: string) => d.cases.map((c) => `<li style="--c:${c.c}">${el("a", `p.${c.s}.n`, name(c), `href="${work(c)}"${hidden}`)}</li>`).join("");
  return li("") + li(' tabindex="-1" aria-hidden="true"');
}

/** One ink line through six services, in working order. The first and last of a row carry the line on to the edge of the screen. */
export function services(d: SiteData) {
  const bg = (cl: string, f: string, o?: number) => `<i class="${cl}" style="${o === undefined ? "" : `--o:${o};`}background-image:url(/img/f-${f}.webp)"></i>`;
  return [["design", "web", "mobile"], ["systems", "api", "cloud"]].map((row, r) => `<ul class="frow">${row.map((id, k) => {
    const s = d.services.find((x) => x.s === id)!, edge = (n: number, o: number) => bg("eg", `e${r + 1}${n}`, o);
    return `<li class="sv" style="--k:${k}"${off(d, id)}><div class="fg" aria-hidden="true">${k === 0 ? edge(0, -2) + edge(1, -1) : k === 2 ? edge(2, 1) + edge(3, 2) : ""}${bg("bl", id)}${bg("rd", id + "-r")}</div><div class="tx"><h3>${el("a", `s.${id}.n`, s.n, `href="/services/${id}"`)}</h3>${el("p", `s.${id}.d`, s.d)}<ul>${s.g.slice(0, 3).map(([t], i) => el("li", `s.${id}.g.${s.gk?.[i] ?? i}.0`, t)).join("")}</ul>${el("span", "t.services.3", ["All the details", "كل التفاصيل"], 'class="u go2" aria-hidden="true"')}</div></li>`;
  }).join("")}</ul>`).join("");
}

/** Delivered projects on one scale of eight months, shortest first. */
const TIMELINE = ["fawateer", "darzah", "evo", "harajcom", "asema", "molnz", "realestate", "visionway"];
const timed = (d: SiteData) => TIMELINE.flatMap((s) => d.cases.filter((c) => c.s === s)).sort((a, b) => weeks(a) - weeks(b));
export const timeline = (d: SiteData) => timed(d).map((c) => `<li><a class="line" href="${work(c)}"><span class="nm3">${el("b", `p.${c.s}.n`, name(c))}${el("span", `p.${c.s}.did`, [c.did, c.ar.did])}</span><span class="lane"><i class="bar" style="width:${Math.min(100, (weeks(c) / 34.8) * 100).toFixed(2)}%"></i>${el("em", `p.${c.s}.tm`, [c.tm, c.ar.tm])}</span></a></li>`).join("");
export const timelineLead = (d: SiteData) => { const n = timed(d).length; return el("p", "t.proof.2", [`${En(n)} delivered projects on one scale. The longer the stroke, the longer the build.`, `${n === 8 ? "ثمانية مشاريع" : `عدد ${n} من المشاريع`} سلّمناها على مقياس واحد. كلما طالت الضربة، طال البناء.`], 'class="lead2"') };
export const allProjects = (d: SiteData) => { const n = d.cases.length; return el("a", "t.proof.11", [`See all ${en(n)} projects`, `شاهد كل المشاريع ${ALL_AR[n] ?? `(${n})`}`], 'class="brush" href="/projects"') };

/* month names are written here: asking the browser for them takes a phone a tenth of a second while the page opens */
const MONTHS: Pair[] = [["Jan", "يناير"], ["Feb", "فبراير"], ["Mar", "مارس"], ["Apr", "أبريل"], ["May", "مايو"], ["Jun", "يونيو"], ["Jul", "يوليو"], ["Aug", "أغسطس"], ["Sept", "سبتمبر"], ["Oct", "أكتوبر"], ["Nov", "نوفمبر"], ["Dec", "ديسمبر"]];

/** What clients said: a pile of letters, each in the language it was written in, signed, and stamped with where it comes from and when.
    The first lies on top; engine/letters.js brings the others up. */
export function letters(d: SiteData) {
  /* newest first, and the ones of a few words after the others */
  const all = d.o.reviews ?? [], few = (r: Review) => r.text.length < 40, L = [...all.filter((r) => !few(r)), ...all.filter(few)], n = L.length;
  const sheet = (r: Review, i: number) => {
    const month = MONTHS[new Date(r.at).getUTCMonth()], y = String(new Date(r.at).getUTCFullYear()), arabic = /[\u0590-\u08ff]/.test(r.text), open = r.src !== "form" && isHttps(r.url), host = open ? new URL(r.url).hostname.replace(/^www\./, "") : "";
    const where: Pair = r.src === "mostaql" ? ["Mostaql", "مستقل"] : host ? [esc(host), esc(host)] : ["Direct", "مباشرة"], about = [r.role, r.work].filter(Boolean).map((t) => `<bdi>${esc(t)}</bdi>`).join('<i aria-hidden="true">/</i>'), size = r.text.length < 130 ? "a" : r.text.length < 300 ? "b" : r.text.length < 620 ? "c" : "d";
    const from = open ? el("a", "", r.src === "mostaql" ? ["Read it on Mostaql", "اقرأه على مستقل"] : ["Read the original", "اقرأ الأصل"], `class="u" href="${esc(r.url)}" target="_blank" rel="noopener nofollow"`) : el("span", "", ["Written to us directly", "كتبه لنا مباشرة"]);
    return `<li data-p="${i}"${i ? " inert" : ""}><figure dir="${arabic ? "rtl" : "ltr"}" lang="${arabic ? "ar" : "en"}"><blockquote class="${size}"${size > "b" ? ' tabindex="0"' : ""}>${htm(r.text)}</blockquote><figcaption><div><b dir="auto">${esc(r.name)}</b>${about && `<span>${about}</span>`}<small>${from}</small></div><div class="stamp${where[0].length > 9 ? " lg" : ""}" aria-hidden="true">${el("em", "", where)}${el("strong", "", month)}<em>${y}</em></div></figcaption></figure></li>`;
  };
  const arrow = (to: number, label: Pair) => `<button type="button" data-to="${to}" aria-label="${label[0]}" data-ar-label="${label[1]}"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M3 12.500C12 11 24 12.600 36 11.600M27 3.500C30 7 33 10 37 11.600 33 13.500 30 16.500 28 20.500"/></svg></button>`;
  const pick = n > 1 ? `<div class="turn"><ul${n > 12 ? ' class="many"' : n > 6 ? ' class="two"' : ""}>${L.map((r, i) => `<li><button type="button" data-i="${i}"${i ? "" : ' aria-current="true"'}><bdi>${esc(r.name)}</bdi>${n > 12 && r.work ? ` <small><bdi>${esc(r.work)}</bdi></small>` : ""}</button></li>`).join("")}</ul><div class="arrows">${arrow(-1, ["Previous letter", "الرسالة السابقة"])}<span dir="ltr"><b>1</b> / ${n}</span>${arrow(1, ["Next letter", "الرسالة التالية"])}</div></div>` : "";
  return { pick, pile: `<ol class="pile${n > 1 ? "" : " one"}">${L.map(sheet).join("")}</ol>` };
}

/* ---- projects page ---- */
/** The six looked at closely. Everything else, new projects included, is in the archive. */
const REEL = ["molnz", "evo", "visionway", "realestate", "buildstore", "harajcom"];
const reelOf = (d: SiteData) => d.cases.filter((c) => c.v && REEL.includes(c.s));
const restOf = (d: SiteData) => { const R = reelOf(d); return d.cases.filter((c) => !R.includes(c)).sort((a, b) => b.y - a.y) };
const yearsOf = (d: SiteData) => [...new Set(restOf(d).map((c) => c.y))];

export const projectsLead = (d: SiteData) => { const n = d.cases.length, r = reelOf(d).length; return el("p", "t.work.2", [`${En(r)} to look at closely, then the rest of the ${en(n)}.`, `${r === 6 ? "ستة" : r} نتأملها عن قرب، ثم بقية ${ALL_AR[n] ?? `المشاريع (${n})`}.`], 'class="lead2" style="margin-top:14px"') };
export const archiveLead = (d: SiteData) => { const n = restOf(d).length, y = yearsOf(d).at(-1) ?? ""; return el("p", "t.archive.13", [`${En(n)} more, going back to ${y}.`, `${REST_AR[n] ?? `مشاريع أخرى (${n})`}، منذ ${y}.`], 'class="lead"') };

/** The enlarged detail that hangs over a wide screen. */
export function lens(d: Pick<SiteData, "lens">, f: string, lazy = "") {
  const z = d.lens[f];
  if (!z) return "";
  const [x, , w, h, W] = z, left = x + w / 2 < W * 0.5;
  return `<span class="lens${left ? " lf" : ""}" style="--w:${(Math.min(0.6, (w / W) * 1.62) * 100).toFixed(1)}%;aspect-ratio:${w}/${h}" aria-hidden="true"><img src="/img/z-${f}.webp" alt=""${lazy}></span>`;
}

export function reel(d: SiteData) {
  const R = reelOf(d), lazy = ' loading="lazy"';
  const dev = (c: Case, i: number) => {
    const [a, b, wide] = c.v!, main = `<img src="${img(d, a)}" data-n="${a}" alt="${attr(c.n)} screen" data-ar-alt="شاشة من ${attr(c.ar.n)}"${lazy}>`;
    return `<div class="dev ${wide ? "wide" : "tall"}" data-i="${i}"><div class="tilt">${wide ? `<figure class="pr l s1">${main}${lens(d, a, lazy)}</figure>` : `${b ? `<figure class="pr t s2"><img src="${img(d, b)}" data-n="${b}" alt=""${lazy}></figure>` : ""}<figure class="pr t s1">${main}</figure>`}</div></div>`;
  };
  const dab = (c: Case, i: number) => `<button style="--c:${c.c}" data-i="${i}" aria-label="Show ${attr(c.n)}" data-ar-label="اعرض ${attr(c.ar.n)}"><i></i></button>`;
  const text = (c: Case, i: number) => `<article class="case" data-i="${i}" data-s="${c.s}" style="--c:${c.c}"><div class="slot"></div><div class="txt">${el("h3", `p.${c.s}.n`, name(c))}${el("p", `p.${c.s}.t`, typeYear(c), 'class="ty"')}${el("p", `p.${c.s}.d`, [c.d, c.ar.d])}${facts(c, "work", 3)}${el("a", `p.${c.s}.n`, [`Open the ${c.n} project`, `افتح مشروع ${c.ar.n}`], `class="read" href="${work(c)}"`)}</div></article>`;
  return `<div class="stage" id="stage"><div class="spot" id="a4"></div>${R.map(dev).join("")}<div class="dabs" id="dabs">${R.map(dab).join("")}</div></div><div class="cases">${R.map(text).join("")}</div>`;
}

const short = (c: Case): Pair => c.ds ?? [c.d, c.ar.d];
/** The archive's texts have their own keys: long ones for these projects, and three short ones. */
const DETAILS = ["fawateer", "darzah", "asema", "orbit-hr", "throwline", "bayan-learn", "waypoint-maps", "ledger-pro", "souq-express", "pulse-clinic", "atlas-crm"];
const detailKey = (c: Case) => { const i = DETAILS.indexOf(c.s); return i < 0 ? `p.${c.s}.d` : `t.archive.${i + 1}` };
const shortKey = (c: Case) => { const i = DETAILS.indexOf(c.s); return c.ds && i >= 0 && i < 3 ? `t.archive.${14 + i}` : `p.${c.s}.d` };
const and = (s: string) => { const a = s.replace(/^Web/, "web").split(", ").slice(0, 3); return a.length < 2 ? a[0] : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}` };
/** The dial: the first three digits of the year stay, the last one turns. */
export const dial = (d: SiteData) => { const Y = yearsOf(d).map(String); return `<span>${(Y[0] ?? "").slice(0, 3)}</span><span>${Y.map((y) => `<i>${y.slice(3)}</i>`).join("")}</span>` };
export const details = (d: SiteData) => restOf(d).map((c) => el("p", detailKey(c), [`${short(c)[0]}<small>Built in ${c.tm} for ${and(c.on)}.</small>`, `${short(c)[1]}<small>بُني في ${c.ar.tm}، ويعمل على ${c.ar.on}.</small>`])).join("");
export const archive = (d: SiteData) => yearsOf(d).map((y, i) => `<section class="grp"><h3 class="gy"><span>${y}</span></h3><ul>${restOf(d).filter((c) => c.y === y).map((c) => `<li><a class="row" data-y="${i}" href="${work(c)}">${el("span", `p.${c.s}.n`, name(c), 'class="nm"')}${el("span", `p.${c.s}.t`, [c.t, c.ar.t], 'class="ty"')}${el("span", shortKey(c), short(c), 'class="ds"')}</a></li>`).join("")}</ul></section>`).join("");

/* ---- every page ---- */
export const footer = (d: SiteData) => {
  const social = (url: string, n: number, name: Pair) => (url ? `<li>${el("a", `t.footer.${n}`, name, `href="${url}" target="_blank" rel="noopener"`)}</li>` : ""), year = `BLACKCODE © ${new Date().getFullYear()}`;
  return `<footer class="in ft"><div><span class="seal" aria-hidden="true"></span>${el("p", "t.footer.1", ["BLACKCODE builds web platforms, apps and internal systems from Cairo and Riyadh.", "BLACKCODE تبني منصات الويب والتطبيقات والأنظمة الداخلية من القاهرة والرياض."])}</div>
<div>${el("h3", "t.footer.2", ["Services", "الخدمات"])}<ul>${d.services.map((s) => `<li${off(d, s.s)}>${el("a", `s.${s.s}.n`, s.n, `href="/services/${s.s}"`)}</li>`).join("")}</ul></div>
<div>${el("h3", "t.footer.3", ["Agency", "الوكالة"])}<ul>${([["/#why", "Why us", "لماذا نحن"], ["/#start", "Where to start", "نقاط البداية"], ["/#process", "How we work", "طريقة العمل"], ["/projects", "Projects", "المشاريع"], ["/#faq", "Questions", "الأسئلة"]]).map(([h, a, b], i) => `<li>${el("a", `t.footer.${4 + i}`, [a, b], `href="${h}"`)}</li>`).join("")}</ul></div>
<div>${el("h3", "t.footer.9", ["Contact", "تواصل معنا"])}<ul><li><a class="mailx" href="mailto:${d.email}">${d.email}</a></li><li>${el("a", "t.footer.10", ["Start a project", "ابدأ مشروعك"], 'href="/#contact"')}</li>${social(d.linkedin, 11, ["LinkedIn", "لينكدإن"])}${social(d.facebook, 12, ["Facebook", "فيسبوك"])}${d.whatsapp ? `<li>${el("a", "", ["WhatsApp", "واتساب"], `target="_blank" rel="noopener" href="https://wa.me/${d.whatsapp}"`)}</li>` : ""}</ul></div>${el("p", "t.footer.13", [year, year], 'class="c"')}</footer>`;
};

/** The closing question with the ink ring beside it. */
export const ask = (d: SiteData, spot: string) => `<section class="askus"><div class="in"><div>${el("h2", "t.askus.1", ["Have something like this in mind?", "لديك شيء مشابه في بالك؟"])}${el("a", "t.askus.2", ["Start a project", "ابدأ مشروعك"], 'class="btn" href="/#contact"')}</div><div class="spot" id="${spot}"></div></div>${footer(d)}</section>`;
/** The same question after a project: smaller, without the ring. */
export const askSlim = (d: SiteData) => ask(d, "s2").replace('class="askus"', 'class="askus slim"').replace('<div class="in"><div>', '<div class="in"><div class="ct">').replace('<div class="spot" id="s2"></div>', "");
