/* The agency page: a first scene that carries the chosen projects, then the sections in the order the dashboard keeps. */
import { dress, htm, isPair } from "./overlay";
import { about, browser, el, footer, isWide, label, m, name, off, phone, pic, pictures, reviews, ruler, ticks, time, tones, two, type, work } from "./parts";
import type { Case, Pair, SiteData } from "./types";

/** Question and answer, English then Arabic. Questions added in the dashboard come after them. */
const QUESTIONS: [string, string, string, string][] = [
  ["How much does a project cost?", "It depends on the scope, so we do not publish one number for everyone. Send the request below and we reply with questions first, then a clear quote.", "كم يكلّف المشروع؟", "حسب نطاق العمل، لذلك لا ننشر رقمًا واحدًا للجميع. أرسل الطلب بالأسفل، نردّ بأسئلة أولًا ثم بعرض سعر واضح."],
  ["How long will it take?", "Our own projects ran from 5 weeks for a focused app to 8 months for a full mobility platform. The request form shows how long similar projects took.", "كم يستغرق؟", "مشاريعنا امتدت من 5 أسابيع لتطبيق محدد إلى 8 أشهر لمنصة تنقّل كاملة. نموذج الطلب يعرض لك كم أخذت مشاريع مشابهة."],
  ["How do I follow the work?", "Weekly sprints with a live preview. You see the product as it is built, not at the end.", "كيف أتابع العمل؟", "دورات عمل أسبوعية بمعاينة مباشرة. ترى المنتج وهو يُبنى، لا في النهاية."],
  ["Who will I be talking to?", "The two people who design and write your product. There is no account manager in between.", "مع من سأتحدث؟", "مع الشخصين اللذين يصمّمان منتجك ويكتبانه. لا يوجد وسيط بينكم."],
  ["Do you work in Arabic?", "Yes, with you and in the product. Most of our recent apps were designed right to left from the first screen.", "هل تعملون بالعربية؟", "نعم، معك وداخل المنتج. معظم تطبيقاتنا الأخيرة صُمّمت من اليمين لليسار من أول شاشة."],
  ["What happens after launch?", "We stay: monitoring, fixes and new features. You can also hand us a product someone else built.", "ماذا بعد الإطلاق؟", "نبقى معك: مراقبة وإصلاح ومزايا جديدة. ويمكنك تسليمنا منتجًا بناه غيرنا."],
];
function questions(d: SiteData) {
  const { order, add, hide } = d.o, all = [...QUESTIONS.keys()].map(String).concat(add?.q ?? []), ids = [...new Set([...(order?.q ?? []).filter((i) => all.includes(i)), ...all])];
  return ids.filter((i) => !hide?.["q." + i]).map((i) => { const [q, a, qAr, aAr] = QUESTIONS[+i] ?? ["", "", "", ""]; return `<details name="q">${el("summary", `q.${i}.0`, [q, qAr])}${el("p", `q.${i}.1`, [a, aAr])}</details>` }).join("");
}

/* ---- what the headline names, being built beside it: a website on one side, a system on the other, and the app is the phone between them ---- */
/** A piece of a drawing: how it arrives and its paint (l: a line drawn along, b: a bar that rises, p: a panel that settles; f: ink, t: tint, hot: accent), then its place in percent. */
type Piece = [kind: string, x: number, y: number, w: number, h: number];
const SITE: Piece[][] = [
  [["l f", 6, 20, 38, 6], ["l f", 6, 30, 27, 6], ["l", 6, 42, 32, 2.4], ["p hot", 6, 50, 16, 8], ["p t", 54, 19, 40, 39], ["p", 6, 67, 27, 25], ["p", 36.5, 67, 27, 25], ["p", 67, 67, 27, 25]],
  [["p t", 6, 18, 88, 18], ["p", 6, 43, 20, 30], ["p", 28.7, 43, 20, 30], ["p", 51.3, 43, 20, 30], ["p", 74, 43, 20, 30], ["l f", 6, 78, 13, 3], ["l f", 28.7, 78, 13, 3], ["l f", 51.3, 78, 13, 3], ["p hot", 74, 78, 20, 9]],
];
const SYSTEM: Piece[][] = [
  [["p", 24, 19, 21, 17], ["p t", 48.5, 19, 21, 17], ["p", 73, 19, 21, 17], ["b f", 26, 66, 5, 25], ["b f", 34, 57, 5, 34], ["b f", 42, 62, 5, 29], ["b hot", 50, 46, 5, 45], ["b f", 58, 54, 5, 37], ["l", 73, 48, 21, 2.4], ["l", 73, 60, 16, 2.4], ["l", 73, 72, 19, 2.4]],
  [["p", 24, 19, 70, 14], ["p", 24, 38, 70, 14], ["p t", 24, 57, 70, 14], ["p", 24, 76, 70, 14], ["l f", 28, 24.5, 22, 3], ["l f", 28, 43.5, 28, 3], ["l f", 28, 62.5, 18, 3], ["l f", 28, 81.5, 25, 3], ["p hot", 82, 61, 8, 6]],
];
const drawing = (pages: Piece[][], fixed = "") => `<div class="wf"><b></b>${fixed}${pages.map((P, i) => `<div class="pg0">${P.map(([k, x, y, w, h], n) => `<i class="${k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--i:${n}"></i>`).join("")}</div>`).join("")}</div>`;

/* ---- the first scene: screens fan out, gather into one phone, and the phone carries up to four projects ---- */
const tall = (c: Case) => pictures(c).filter((f) => !isWide(f)), wide = (c: Case) => pictures(c).filter(isWide);
/** What the phone shows for a project. The ones with phone screens come first, so the page opens on one. One with wide screens only shows them one above the other. */
function screen(d: SiteData, c: Case, first: boolean) {
  const [f] = tall(c), shot = `data-shot="${c.s}"${first ? ' fetchpriority="high"' : ' loading="lazy"'}`;
  return f ? pic(d, f, 420, shot) : `<div class="stackd" style="background:${tones(c).deep}">${wide(c).slice(0, 3).map((f, i) => pic(d, f, 420, i ? 'loading="lazy"' : shot)).join("")}</div>`;
}
function scenes(d: SiteData) {
  const chosen = d.cards.map((s) => d.cases.find((c) => c.s === s)!), C = [...chosen.filter((c) => tall(c).length), ...chosen.filter((c) => !tall(c).length)], N = C.length, total = 13 + 22 * N, u = (x: number) => (x / total) * 101, at = (i: number) => 13 + 22 * i;
  const others = d.cases.filter((c) => !C.includes(c) && tall(c).length), lead = C[0] ?? others.shift();
  /* the ones nearest the middle come first; the outer two are off a phone's screen */
  const fan = others.slice(0, 6).map((c, i) => ({ f: tall(c)[0], n: (Math.floor(i / 2) + 1) * (i % 2 ? 1 : -1), z: Math.floor(i / 2) + 1 })).reverse();
  const moves = (k: string, s: number, e: number, cls = "", style = "") => (N ? m(k, u(s), u(e), cls, style) : `class="${cls}" style="${style}"`);
  const tint = C.map((c, i) => `<div ${m("show", u(at(i) - 4), u(at(i) + 3), "tint", `--c:${tones(c).soft}`)}></div>`).join("");
  const flying = fan.map(({ f, n, z }) => `<div ${moves("gather", 0, 12, z > 2 ? "ap far" : "ap", `--n:${n};--m:${z}`)}><div class="un">${pic(d, f, 420, z > 2 ? 'loading="lazy"' : "")}</div></div>`).join("");
  const sides = C.map((c, i) => {
    const T = tall(c), W = wide(c), [a, b] = T.length ? [T[1] ?? W[0], T[2] && !W.length ? T[2] : W.find((f) => f !== (T[1] ?? W[0])) ?? T[2]] : W, last = i === N - 1, k = last ? "passL" : "pass", s = at(i) - 3;
    const one = (f: string | undefined, cl: string, s: number, e: number) => (f ? `<div ${m(k, u(s), last ? 101 : u(e), `sd ${cl}${isWide(f) ? " wide" : ""}`)}>${pic(d, f, isWide(f) ? 750 : 420)}</div>` : "");
    return one(a, "s1", s, s + 28) + one(b, "s2", s + 4, s + 31);
  }).join("");
  const screens = C.map((c, i) => {
    const inner = i < N - 1 ? `<div ${m("lift", u(at(i + 1) - 4), u(at(i + 1) + 4), "lf")}>${screen(d, c, !i)}</div>` : `<div class="lf">${screen(d, c, !i)}</div>`;
    return `<div ${i ? m("slideup", u(at(i) - 4), u(at(i) + 4), "scr") : 'class="scr"'}>${inner}</div>`;
  }).join("");
  const words = C.map((c, i) => `<div ${m(i === N - 1 ? "stay" : "txt", u(at(i)), i === N - 1 ? 101 : u(at(i) + 21), "pt", `--k2:${tones(c).deep}`)}>${el("p", `p.${c.s}.t`, type(c), 'class="kd"')}${el("h2", `p.${c.s}.n`, name(c))}${el("p", `p.${c.s}.d`, about(c), 'class="ds"')}<div class="tm">${ruler(ticks(c))}${el("b", `p.${c.s}.tm`, time(c))}</div>${el("a", "t.works.6", ["See the project", "شاهد المشروع"], `class="btn" href="${work(c)}"`)}</div>`).join("");
  return `<section class="sc" id="top" style="--len:${(N ? total / 101 : 0).toFixed(3)}">${N ? '<span class="anc" id="works"></span>' : ""}<div class="pin">${tint}
<div ${moves("join", 0, 9, "mk k1")} aria-hidden="true">${drawing(SITE)}</div><div ${moves("join", 0, 9, "mk k2")} aria-hidden="true">${drawing(SYSTEM, "<u></u>")}</div>
<div ${moves("leave", 0, 9, "hx")}>${el("h1", "t.top.1", ["We build the sites, apps and systems your business runs on.", "نبني المواقع والتطبيقات والأنظمة التي يقوم عليها عملك."])}${el("p", "t.top.2", ["A software agency in Cairo and Riyadh. We take your idea from the first question to launch, and stay after it.", "وكالة برمجيات في القاهرة والرياض. نأخذ فكرتك من أول سؤال حتى الإطلاق، ونبقى معك بعده."], 'class="lead"')}<div class="act">${el("a", "t.top.3", ["Start a project", "ابدأ مشروعك"], 'class="btn" href="/#contact"')}${el("a", "t.top.4", ["See the work", "شاهد أعمالنا"], `class="u" href="${N ? "/#works" : "/projects"}"`)}</div></div>
<div class="fan" aria-hidden="true">${flying}${sides}${lead ? `<div ${moves("settle", 0, 13, "dv")}><div class="un">${phone(screens || screen(d, lead, true))}</div></div>` : ""}</div>
<div class="pts">${words}</div>${N ? `<div ${m("fill", u(13), 100, "pg")} aria-hidden="true"></div>` : ""}</div></section>`;
}

/* ---- the six services at work ---- */
/** A plan of the screen `vision1`, traced over it. It is drawn first, then the screen covers it. */
const PLAN = [[30, 86, 56, 56, 28], [424, 92, 48, 44, 10], [190, 176, 288, 36, 10], [270, 226, 208, 20, 8], [28, 276, 220, 470, 26], [262, 276, 220, 470, 26], [50, 400, 176, 130, 14], [284, 400, 176, 130, 14], [50, 664, 176, 56, 14], [284, 664, 176, 56, 14], [28, 770, 454, 118, 22], [28, 914, 130, 26, 8], [350, 914, 132, 26, 8], [40, 1002, 60, 60, 14], [150, 1002, 60, 60, 14], [262, 1002, 60, 60, 14], [372, 1002, 96, 60, 14]];
const DRAWN = "vision1";
const plan = () => `<svg class="wire" viewBox="0 0 508 1102" preserveAspectRatio="none">${PLAN.map(([x, y, w, h, r]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`).join("")}</svg>`;
const note = (t: Pair) => `<p>${two(t)}</p>`;
/** What plays beside a service, on the home page and on its own page. Its screens come from the projects shown. */
export function demo(d: SiteData, id: string) {
  const tagged = (kind: RegExp) => d.cases.filter((c) => kind.test(c.tg ?? "") || c.v), wides = tagged(/web/).flatMap((c) => wide(c).slice(0, 1)), phones = d.cases.flatMap((c) => tall(c).slice(0, 1)), w = (n: number) => wides[n % (wides.length || 1)], shown = (f: string | undefined, W: 420 | 750) => (f ? pic(d, f, W) : "");
  const D: Record<string, () => string> = {
    web: () => `<div class="d1">${browser(shown(w(0), 750))}${browser(shown(w(1), 750))}</div>`,
    mobile: () => `<div class="d2"><div class="mp">${shown(phones[0], 420)}</div>${note(["Booking confirmed", "تم تأكيد الحجز"])}${note(["Payment received", "وصل الدفع"])}${note(["New message", "رسالة جديدة"])}</div>`,
    systems: () => `<div class="d3">${browser(shown(w(2), 750))}${note(["Leave request approved", "تمت الموافقة على الإجازة"])}${note(["Attendance recorded", "تم تسجيل الحضور"])}</div>`,
    design: () => `<div class="d4"><div class="mp">${shown(DRAWN, 420)}<div class="wv"><div>${plan()}</div></div></div></div>`,
    api: () => `<div class="d5"><b>API</b>${([["Payments", "الدفع"], ["Maps", "الخرائط"], ["ERP", "ERP"], ["Tills", "نقاط البيع"], ["Alerts", "الإشعارات"], ["AI", "الذكاء الاصطناعي"]] as Pair[]).map((t, i) => `<span style="--r:${30 + i * 60}deg"><i></i><em>${two(t)}</em></span>`).join("")}</div>`,
    cloud: () => `<div class="d6">${([["Build", "البناء"], ["Test", "الاختبار"], ["Release", "النشر"], ["Watch", "المراقبة"]] as Pair[]).map((t, i) => `<p style="--n:${i}"><b>${two(t)}</b><i></i><u></u></p>`).join("")}</div>`,
  };
  return `<div class="dm" aria-hidden="true">${D[id]()}</div>`;
}
export const GROUND: Record<string, string> = { web: "#F3DAD4", mobile: "#F6E7C9", systems: "#CFE3DA", design: "#DDD6EF", api: "#D2DFEB", cloud: "#E3E6DD" };
const services = (d: SiteData) => Object.keys(GROUND).map((id) => {
  const s = d.services.find((x) => x.s === id)!, first = s.g.slice(0, 3), all = (i: 0 | 1) => first.map(([t]) => t[i]).join(i ? "، " : ", ");
  return `<article class="cd" style="--c:${GROUND[id]}"${off(d, id)}>${demo(d, id)}<div class="cx">${`<h3>${el("a", `s.${id}.n`, s.n, `href="/services/${id}"`)}</h3>`}${el("p", `s.${id}.d`, s.d)}<p class="gs">${two([all(0), all(1)])}</p>${el("span", "t.services.3", ["All the details", "كل التفاصيل"], 'class="u" aria-hidden="true"')}</div></article>`;
}).join("");

/* ---- the skyline: a column is a project, a block in it is a week ---- */
const [SO, SO_AR] = [" so far", " حتى الآن"];
const part = (t: string) => { const s = [SO, SO_AR].find((x) => t.endsWith(x)); return s ? `${t.slice(0, -s.length)}<small>${s.trim()}</small>` : t };
/** A few projects that stand for all of them: the shortest, the longest, and one from each stretch between, with a phone screen and not already in the first scene where there is a choice. */
function few(d: SiteData, L: Case[], want = 6) {
  if (L.length <= want) return L;
  const worth = (c: Case) => (tall(c).length ? 2 : pictures(c).length ? 1 : 0) + (d.cards.includes(c.s) ? 0 : 1), best = (X: Case[]) => X.reduce((a, b) => (worth(b) > worth(a) ? b : a));
  const [lo, hi] = [ticks(L[0]), ticks(L.at(-1)!)], rest = L.filter((c) => ticks(c) > lo && ticks(c) < hi), z = rest.length / (want - 2), out = [best(L.filter((c) => ticks(c) === lo))];
  for (let i = 0; i < want - 2; i++) { const S = rest.slice(Math.round(i * z), Math.round((i + 1) * z)), later = S.filter((c) => ticks(c) > ticks(out.at(-1)!)); if (later.length) out.push(best(later)) }
  return hi > lo ? [...out, best(L.filter((c) => ticks(c) === hi))] : out;
}
function skyline(d: SiteData) {
  const L = few(d, d.cases.filter(ticks).sort((a, b) => ticks(a) - ticks(b))), n = d.cases.length, all = L.length === n;
  const column = (c: Case) => { const f = pictures(c)[0], { soft, mid } = tones(c), t = time(c); return `<li style="--n:${ticks(c)};--c:${mid}" data-g="${soft}"${f ? ` data-v="${f}"${isWide(f) ? " data-w" : ""}` : ""}><a href="${work(c)}"><span class="sr"><span class="n0">${two(name(c))}</span> <span class="t0">${two(type(c))}</span> <span class="tm0">${two([part(t[0]), part(t[1])])}</span></span></a>${f ? "" : `<span class="d0" hidden>${two(about(c))}</span>`}</li>` };
  return `<section class="sc" id="proof" style="--mx:${Math.max(32, ...L.map(ticks))}"><div class="pin"><div class="sbg"></div><div class="sbg"></div><div class="in sg">${el("h2", "t.proof.1", ["What we built, and how long it took", "ماذا بنينا، وكم استغرق"])}<p class="lead"><b class="num" data-to="${L.length}">${L.length}</b> ${el("span", "t.proof.2", [`${all ? "projects" : `of our ${n} projects`}, shortest first. One block is one week.`, `${all ? "مشاريع" : `من مشاريعنا الـ ${n}`}، من الأقصر إلى الأطول. كل مكعّب أسبوع.`])}</p><div aria-hidden="true"><p class="stm"></p><p class="snm"></p></div><div class="sac">${el("a", "t.works.6", ["See the project", "شاهد المشروع"], 'class="btn" id="sgo" href="/projects"')}${el("a", "t.proof.11", [`All ${n} projects`, `كل المشاريع الـ ${n}`], 'class="btn g" href="/projects"')}</div></div><div id="pv" aria-hidden="true"></div><canvas class="skc" aria-hidden="true"></canvas><ol class="sky" id="ix" style="--cols:${L.length}">${L.map(column).join("")}</ol></div></section>`;
}

const WHY: [Pair, Pair][] = [
  [["The person who answers writes the code", "من يردّ عليك هو من يكتب الكود"], ["There are two of us, and no layers. One builds the screens and apps, the other the servers and data.", "نحن اثنان دون وسطاء. أحدنا يبني الشاشات والتطبيقات، والآخر الخوادم والبيانات."]],
  [["You see it every week", "تراه كل أسبوع"], ["Weekly sprints with a live preview. You can change your mind while it is still cheap.", "دورات عمل أسبوعية بمعاينة مباشرة. يمكنك تغيير رأيك والتغيير لا يزال سهلًا."]],
  [["Arabic from the first screen", "العربية من أول شاشة"], ["Right to left is how we design, not a flip at the end. English comes with it.", "نصمّم من اليمين لليسار من البداية، لا كنسخة معكوسة في النهاية. والإنجليزية معها."]],
  [["On time, then we stay", "في الموعد، ثم نبقى"], ["After launch we monitor, fix and keep building.", "بعد الإطلاق نراقب ونصلح ونواصل البناء."]],
];

/** Where to start: ground, choice of the request form, weeks from and to; then the sentence, the answer, the time and what it holds. */
const DOORS: { c: string; pack: string; from: number; to: number; t: [string, Pair][] }[] = [
  { c: "#F6E7C9", pack: "mvp", from: 5, to: 9, t: [["0", ["I have an idea and want to test it", "لديّ فكرة وأريد أن أختبرها"]], ["1", ["A first version", "نسخة أولى"]], ["2", ["5 to 9 weeks", "من 5 إلى 9 أسابيع"]], ["5", ["The core journey, designed and built", "المسار الأساسي مصمّمًا ومبنيًا"]], ["6", ["One platform: web or mobile", "منصة واحدة: ويب أو موبايل"]], ["7", ["A simple admin", "لوحة تحكم بسيطة"]], ["8", ["Launch to real users", "الإطلاق لمستخدمين حقيقيين"]]] },
  { c: "#CFE3DA", pack: "full", from: 12, to: 32, t: [["0", ["I have a business and need a product it runs on", "لديّ عمل وأحتاج منتجًا يقوم عليه"]], ["1", ["A complete product", "منتج متكامل"]], ["2", ["3 to 8 months", "من 3 إلى 8 أشهر"]], ["5", ["iOS, Android and web together", "iOS وAndroid والويب معًا"]], ["6", ["Full admin dashboard, roles and reports", "لوحة تحكم كاملة وأدوار وتقارير"]], ["7", ["Payments, notifications and integrations", "مدفوعات وإشعارات وربط"]], ["8", ["Launch, monitoring and follow-up", "الإطلاق والمراقبة والمتابعة"]]] },
  { c: "#D2DFEB", pack: "system", from: 12, to: 14, t: [["0", ["My team is buried in sheets and chat groups", "فريقي غارق في الجداول ومجموعات المحادثة"]], ["1", ["An internal system", "نظام داخلي"]], ["2", ["12 to 14 weeks", "من 12 إلى 14 أسبوعًا"]], ["5", ["We map how you work today", "نرسم طريقة عملك الحالية"]], ["6", ["Attendance, projects, clients or bookings", "حضور أو مشاريع أو عملاء أو حجوزات"]], ["7", ["Permissions for every role", "صلاحيات لكل دور"]], ["8", ["Moving your current data in", "نقل بياناتك الحالية"]]] },
];
const doors = () => DOORS.map(({ c, pack, from, to, t }, i) => {
  const [say, answer, long, ...rest] = t, k = (n: string) => `d.${i}.${n}`;
  return `<article class="v" style="--k:deal;--s:8;--e:40;--j:${1 - i};--c:${c}">${el("h3", k("0"), say[1])}<div class="tm">${ruler(from, to)}${el("b", k("2"), long[1])}</div>${el("p", k("1"), answer[1], 'class="an"')}<ul>${rest.map(([n, x]) => el("li", k(n), x)).join("")}</ul>${el("a", k("9"), ["Ask for a quote", "اطلب عرض سعر"], `class="btn" href="/#contact" data-pack="${pack}"`)}</article>`;
}).join("");

const STEPS: [Pair, Pair][] = [
  [["Discover", "الاكتشاف"], ["We dig into the problem, the users and what success looks like.", "نتعمق في المشكلة والمستخدمين وشكل النجاح."]],
  [["Design", "التصميم"], ["Flows, wireframes and a visual system you can click through.", "مسارات ونماذج ونظام بصري تتنقل فيه بنفسك."]],
  [["Build", "البناء"], ["Weekly sprints, live previews and no black boxes.", "دورات عمل أسبوعية ومعاينات مباشرة، ولا شيء مخفي."]],
  [["Launch and scale", "الإطلاق والنمو"], ["Deploy, monitor, iterate. We stay after go-live.", "ننشر ونراقب ونحسّن، ونبقى معك بعد الإطلاق."]],
];
/** One phone goes from questions to a plan, to the finished screen, to a family of screens. */
function process(d: SiteData) {
  const beside = d.cases.flatMap((c) => tall(c).slice(0, 2)).filter((f) => f !== DRAWN), [a, b] = [d.cases.some((c) => c.s === "visionway") ? "vision2" : beside[1], beside[0]];
  const step = ([h, p]: [Pair, Pair], i: number) => `<div ${m(["first", "txt", "txt", "stay"][i], i * 25, i * 25 + 25, "sp")}>${el("h3", `t.process.${3 + i * 2}`, h)}${el("p", `t.process.${4 + i * 2}`, p)}</div>`;
  const ask = (t: Pair, i: number) => `<div ${m("ask", 4 + i * 5, 30 + i * 2, `qz q${i}`)}>${two(t)}</div>`;
  return `<section class="sc" id="process"><div class="pin"><div class="in ps"><div class="pl">${el("h2", "t.process.1", ["From the first question to launch", "من أول سؤال إلى الإطلاق"], 'class="l"')}<div class="stp">${STEPS.map(step).join("")}</div><div class="rl" aria-hidden="true"><div ${m("fill", 0, 100)}></div></div></div>
<div class="pf" aria-hidden="true">${a ? `<div ${m("fanL", 80, 94, "tw")}>${pic(d, a, 420)}</div>` : ""}${b ? `<div ${m("fanR", 80, 94, "tw")}>${pic(d, b, 420)}</div>` : ""}${phone(`<div class="blank"></div><div ${m("wires", 22, 46, "ww")}>${plan()}</div><div ${m("wipe", 50, 74, "wp")}><div ${m("unwipe", 50, 74)}>${pic(d, DRAWN, 420)}</div></div>`)}
${ask(["Who will use it?", "من سيستخدمه؟"], 0)}${ask(["What slows them down?", "ما الذي يعطّلهم؟"], 1)}${ask(["What does success look like?", "كيف يبدو النجاح؟"], 2)}<div ${m("pop", 86, 96, "live")}><i></i>${two(["Live", "يعمل الآن"])}</div></div></div></div></section>`;
}

/* ---- the request ---- */
type Choice = [value: string, key: number, label: Pair, phrase: Pair];
const WHAT: Choice[] = [["web", 8, ["Website or platform", "موقع أو منصة"], ["a website", "موقعًا"]], ["mobile", 9, ["Mobile app", "تطبيق موبايل"], ["a mobile app", "تطبيق موبايل"]], ["shop", 10, ["Store or marketplace", "متجر أو سوق"], ["an online store", "متجرًا إلكترونيًا"]], ["systems", 11, ["Internal system", "نظام داخلي"], ["an internal system", "نظامًا داخليًا"]], ["design", 12, ["Design only", "تصميم فقط"], ["a design", "تصميمًا"]], ["api", 13, ["Integration", "ربط أنظمة"], ["an integration", "ربطًا بين أنظمتنا"]], ["cloud", 14, ["Support for something live", "دعم لمنتج يعمل"], ["support for a live product", "دعمًا لمنتج يعمل"]]];
const STAGE: Choice[] = [["idea", 17, ["Just an idea", "مجرد فكرة"], ["just an idea", "مجرد فكرة"]], ["plan", 18, ["Requirements are ready", "المتطلبات جاهزة"], ["fully specified", "بمتطلبات جاهزة"]], ["live", 19, ["It exists and needs work", "موجود ويحتاج تطويرًا"], ["live and in need of work", "قائم ويحتاج تطويرًا"]]];
const WHEN: Choice[] = [["soon", 21, ["As soon as possible", "في أقرب وقت"], ["as soon as possible", "في أقرب وقت"]], ["quarter", 22, ["Within three months", "خلال ثلاثة أشهر"], ["within three months", "خلال ثلاثة أشهر"]], ["open", 23, ["No fixed date", "لا موعد محدد"], ["with no fixed date", "دون موعد محدد"]]];
/** Drawn on a 24 grid with one line. */
const ICON: Record<string, string> = { web: "M3 5.500h18v13H3zM3 9.500h18", mobile: "M7 3h10v18H7zM10.500 18h3", shop: "M5 8.500h14l-1 11.500H6zM9 8.500V7a3 3 0 0 1 6 0v1.500", systems: "M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z", design: "M4 20l1-4.500L15.500 5 19 8.500 8.500 19zM13 7.500l3.500 3.500", api: "M3 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M9 12h6", cloud: "M3 12h4l3-7 4 14 3-7h4" };
const line = (p: string, cls = "") => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls && ` class="${cls}"`}><path d="${p}" pathLength="1"/></svg>`;
const TICK = "M5 12.500l4.500 4.500L19 7.500";
const choices = (box: string, field: string, key: number, title: Pair, L: Choice[]) => `<fieldset class="q-${field}">${el("legend", `t.contact.${key}`, title)}${L.map(([v, k, t, p]) => `<label><input type="${box}" name="${field}" value="${v}" data-p="${p[0]}" data-pa="${p[1]}">${el("span", `t.contact.${k}`, t)}<i class="qi">${ICON[v] ? line(ICON[v]) : ""}${line(TICK, "ok")}</i></label>`).join("")}</fieldset>`;
/** Asked only when the request goes to the inbox: how to answer. */
const WHO = `<div class="who"><div><label for="lead-name">${two(["Your name", "الاسم"])}</label><input id="lead-name" maxlength="200" autocomplete="name"></div><div><label for="lead-to">${two(["Email or WhatsApp", "إيميل أو واتساب"])}</label><input id="lead-to" maxlength="200" autocomplete="email" dir="auto"></div></div>`;
const PARTS: Pair[] = [["The project", "المشروع"], ["Timing", "التوقيت"], ["Your details", "بياناتك"]];
/** The request in three short steps, and beside them the brief that writes itself (engine/form.js). Without the script the steps stand one under the other. */
const contact = (d: SiteData) => `<section id="contact"><div class="v cbg" style="--k:grow;--s:0;--e:34"></div><form class="in" id="reply" novalidate data-at="0"><div class="rq0">${el("h2", "t.contact.1", ["Tell us what you need", "قل لنا ماذا تحتاج"], 'class="l"')}${el("p", "t.contact.36", ["Three short steps. We reply with questions first, then a clear quote.", "ثلاث خطوات قصيرة. نردّ بأسئلة أولًا، ثم بعرض سعر واضح."], 'class="lead"')}</div>
<div class="v rq" style="--k:liftup;--s:0;--e:26"><div class="rqf"><ol class="rqn">${PARTS.map((t, i) => `<li><button type="button" data-go="${i}">${el("span", `t.contact.${30 + i}`, t)}</button></li>`).join("")}</ol>
<div class="rqs"><div class="rqp">${choices("checkbox", "what", 7, ["What do you want built? Pick one or more.", "ما الذي تريد بناءه؟ اختر واحدًا أو أكثر."], WHAT)}</div>
<div class="rqp">${choices("radio", "stage", 16, ["Where are you now?", "أين وصلت؟"], STAGE)}${choices("radio", "when", 20, ["When do you need it?", "متى تحتاجه؟"], WHEN)}</div>
<div class="rqp"><div class="nt1">${el("label", "t.contact.24", ["Anything we should know? It is optional.", "هل من شيء يجب أن نعرفه؟ هذا اختياري."], 'for="note"')}<textarea id="note" rows="4" maxlength="4000" dir="auto"></textarea></div>${d.inbox ? WHO : ""}</div>
<div class="rqp rqd" hidden>${line(TICK, "ok")}<h3 tabindex="-1">${two(["We have your request", "وصلنا طلبك"])}</h3><p>${two(["We read it ourselves and reply soon.", "نقرؤه بأنفسنا ونردّ عليك قريبًا."])}</p><button type="button" class="u" data-again>${two(["Send another request", "إرسال طلب آخر"])}</button></div></div>
<p id="msg" role="status"></p><div class="act">${el("button", "t.contact.33", ["Next", "التالي"], 'type="button" class="btn nxt"')}${el("button", "t.contact.25", d.inbox ? ["Send the request", "أرسل الطلب"] : ["Send it by email", "أرسله بالبريد"], 'class="btn snd"')}${el("button", "t.contact.34", ["Back", "رجوع"], 'type="button" class="btn g bck"')}</div></div>
<aside class="rqb">${el("h3", "t.contact.35", ["Your request", "طلبك"])}<p class="snt" aria-live="polite">${el("span", "t.contact.3", ["We need", "نريد"])} <u data-g="what" data-ph="a site, an app, a store" data-pha="موقعًا، تطبيقًا، متجرًا"></u>${el("span", "t.contact.4", [". It is", ". المشروع الآن"])} <u data-g="stage" data-ph="" data-pha=""></u>${el("span", "t.contact.6", [", and we want it", "، ونحتاجه"])} <u data-g="when" data-ph="" data-pha=""></u>.</p>
<div class="rqe">${el("h3", "t.contact.28", ["Similar projects took", "مشاريع مشابهة استغرقت"])}<ul id="est"></ul></div><p class="rqm">${two(["Or write to us", "أو راسلنا"])} <a class="u" dir="ltr" href="mailto:${d.email}">${d.email}</a></p></aside></div></form></section>`;

const arrow = (to: number, l: Pair) => `<button type="button" data-d="${to}" ${label(l)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${to < 0 ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"}"/></svg></button>`;

/** The sections by id, in the order of the design. The dashboard moves and hides them; the first and the last stay, and the projects of the first scene ("works") stand inside it. */
const SECTIONS: Record<string, (d: SiteData) => string> = {
  top: scenes,

  why: (d) => {
    /* the promise lights up word by word, then steps back and the four points come in under it */
    const k = "t.why.1", said = d.o.v?.[k], promise: Pair = isPair(said) ? [htm(said[0]), htm(said[1])] : ["We write the code others are afraid of.", "نكتب الكود الذي يهابه الآخرون."];
    const words = promise.map((t) => { const W = t.split(" "), z = 40 / W.length; return W.map((w, i) => `<span ${m("lit", 2 + i * z, 2 + i * z + z * 1.6)}>${w}</span>`).join(" ") }) as Pair;
    return `<section class="sc dark" id="why"><div class="pin"><div ${m("open", 0, 100, "en bgp")}></div><div class="in st"><div ${m("riseup", 48, 64, "bigw")}><h2 data-k="${k}">${two(words)}</h2></div><dl>${WHY.map(([a, b], i) => `<div ${m("come", 54 + i * 7, 68 + i * 7, "rs1")}>${el("dt", `t.why.${2 + i * 2}`, a)}${el("dd", `t.why.${3 + i * 2}`, b)}</div>`).join("")}</dl></div></div></section>`;
  },

  proof: skyline,

  services: (d) => `<section class="sc" id="services"><div class="pin cq"><div class="in sh">${el("h2", "t.services.1", ["What we do for you", "ماذا نقدّم لك"], 'class="l"')}${el("p", "t.services.2", ["Take one service, or hand us the whole line.", "خذ خدمة واحدة، أو سلّمنا العمل كله."], 'class="lead"')}</div><div ${m("side", 4, 96, "trk")}>${services(d)}</div></div></section>`,

  process,

  start: () => `<section id="start"><div class="in"><div class="hd">${el("h2", "t.start.1", ["Where would you like to start?", "من أين تحب أن تبدأ؟"], 'class="l"')}${el("p", "t.start.2", ["The times come from projects we delivered, and the price follows your scope.", "المدد من مشاريع سلّمناها، والسعر حسب نطاق عملك."], 'class="lead"')}</div><div class="doors">${doors()}</div></div></section>`,

  /* not on the page before there is a review to show */
  reviews: (d) => {
    const L = reviews(d);
    return L.length ? `<section id="reviews"><div class="in hd">${el("h2", "t.reviews.1", ["What our clients said", "ماذا قال عملاؤنا"], 'class="l"')}${L.length > 1 ? `<div class="arr"><span dir="ltr"><b id="rn">1</b> / ${L.length}</span>${arrow(-1, ["Previous", "السابق"])}${arrow(1, ["Next", "التالي"])}</div>` : ""}</div><ul class="rv" id="rv" tabindex="0" ${label(["Client reviews", "آراء العملاء"])}>${L.join("")}</ul></section>` : "";
  },

  faq: (d) => `<section id="faq"><div class="in fq">${el("h2", "t.faq.1", ["Before you ask", "قبل أن تسأل"], 'class="l"')}<div>${questions(d)}</div></div></section>`,

  contact,
};

export function homeHtml(d: SiteData) {
  const all = Object.keys(SECTIONS), mid = [...new Set([...(d.o.order?.sec ?? []), ...all])].filter((s) => all.includes(s) && s !== "top" && s !== "contact");
  /* the projects of the first scene go with their section */
  const shown = d.o.hide?.["sec.works"] ? { ...d, cards: [] } : d;
  return dress(d, ["top", ...mid, "contact"].map((s) => SECTIONS[s](shown)).join("\n") + footer(d));
}
