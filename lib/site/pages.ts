/* The page of one project and the page of one service. Used on the server and in the browser. */
import { demo, GROUND } from "./home";
import { dress } from "./overlay";
import { about, browser, el, footer, invite, isWide, kinds, m, name, off, phone, pic, pictures, projectCard, ruler, ticks, time, tones, two, type, work } from "./parts";
import type { Case, Pair, Service, SiteData } from "./types";

/** The project in one language, for the assistant and the page titles. */
export const local = (c: Case, ar: boolean): Case => (ar ? { ...c, ...c.ar, k: c.ar.k || c.k, f: c.ar.f.map((x, i) => [...x, c.f[i]?.[2] ?? ""]) } : c);

/** A paragraph that lights up phrase by phrase over the slice s to e of its scene. */
const lit = (pair: Pair, s: number, e: number) => two(pair.map((t) => { const w = t.match(/[^،,.:]+[،,.:]*\s*/g) ?? [t], z = (e - s) / w.length; return w.map((x, i) => `<span ${m("lit", s + i * z, s + (i + 1.3) * z)}>${x}</span>`).join("") }) as Pair);
/** Long names are set smaller: the style sheet needs their length in both languages. */
const long = (t: Pair) => `--le:${t[0].length};--la:${t[1].length}`;

/** Three things to show for a project: pictures first, then features in words when there are not enough. */
type Shot = string | number;
const shots = (c: Case): Shot[] => [...pictures(c).slice(0, 3), ...c.f.map((_, i) => i).filter((i) => !c.f[i][2]), ...c.f.map((_, i) => i)].slice(0, 3);
const kind = (n: Shot | undefined) => (typeof n === "number" ? "txc" : n && isWide(n) ? "wide" : "");
const words = (c: Case, i: number) => `<div class="tcd"><b>${two([c.f[i][0], c.ar.f[i][0]])}</b><p>${two([c.f[i][1], c.ar.f[i][1]])}</p></div>`;
/** The one in the middle is a phone, a browser window, or a card with a feature. */
const centre = (d: SiteData, c: Case, attrs: string) => { const n = shots(c)[0]; return n === undefined ? "" : typeof n === "number" ? words(c, n) : isWide(n) ? browser(pic(d, n, 1080, attrs)) : phone(pic(d, n, 420, attrs)) };
const flank = (d: SiteData, c: Case, i: number, attrs = "") => { const n = shots(c)[i]; return n === undefined ? "" : typeof n === "number" ? words(c, n) : pic(d, n, isWide(n) ? 750 : 420, attrs) };

export function caseHtml(d: SiteData, c: Case) {
  const D = d.cases, N = D[(D.indexOf(c) + 1) % D.length], { en, ar } = d.words.case, word = (i: number): Pair => [en[i], ar[i]], w = (i: number) => `w.case.${i}`, k = (f: string) => `p.${c.s}.${f}`;
  const F = c.f.length, feature = (i: number) => c.fk?.[i] ?? i, result = (i: number) => c.rk?.[i] ?? i, bg = tones(c), next = tones(N), S = shots(c), Z = shots(N);
  const fact = (i: number, key: string, t: Pair) => `<div class="r">${el("span", w(i), word(i))}${el("b", k(key), t)}</div>`;
  /* the features stand on each other like sheets; each one steps back while the next slides over it */
  const R = Math.max(1, F * 86 + 24 - 100), at = (v: number) => (v / R) * 100;
  /* features without a picture take turns between a dark sheet and a light one */
  const light = (j: number) => { let n = 0; while (j - n >= 0 && !c.f[j - n][2]) n++; return n % 2 === 0 };
  const sheet = ([t, x, f]: [string, string, string], j: number) => `<article class="fc${f ? "" : light(j) ? " big lite" : " big"}"><div ${m(j < F - 1 ? "under" : "none", at(86 * j - 4), at(86 * j + 76), "fi", `--bgc:${f ? (j % 2 ? "#fff" : bg.soft) : light(j) ? bg.soft : bg.deep}`)}><div class="fx1">${el("h3", k(`f.${feature(j)}.0`), [t, c.ar.f[j][0]])}${el("p", k(`f.${feature(j)}.1`), [x, c.ar.f[j][1]], 'class="lead"')}</div>${f ? `<div class="fp ${kind(f)}"><div ${m("peek", at(86 * j - 74), at(86 * j - 6))}>${isWide(f) ? browser(pic(d, f, 1080)) : phone(pic(d, f, 420))}</div></div>` : ""}</div></article>`;
  return dress(d, `<div class="cz" style="--c:${bg.soft};--kk:${bg.deep}"><section class="sc ch"><div class="pin"><div ${m("show", 15, 90, "ck")}></div>
<div ${m("leave", 0, 48, "ht")}>${el("a", w(0), word(0), 'class="back" href="/projects" data-back')}${el("p", k("t"), type(c), 'class="kd"')}${el("h1", k("n"), name(c), `tabindex="-1" style="${long(name(c))}"`)}${el("p", k("d"), about(c), 'class="cdsc"')}</div>
<div class="cf ${kind(S[0])}" aria-hidden="true"><div ${m("csA", 0, 100, `cs ${kind(S[1])}`)}>${flank(d, c, 1)}</div><div ${m("csB", 0, 100, `cs ${kind(S[2])}`)}>${flank(d, c, 2)}</div><div ${m("cup", 0, 66, `cp ${kind(S[0])}`)}><div class="un">${centre(d, c, 'id="hero-shot" fetchpriority="high"')}</div></div></div></div></section>
<section class="cfx"><div class="in">${el("h2", k("tm"), time(c), 'class="bigt l"')}<div class="bigr tm" style="--w:${Math.max(8, ticks(c))}">${ruler(ticks(c) || 1)}</div><div class="fx">${fact(1, "did", [c.did, c.ar.did])}${fact(2, "on", [c.on, c.ar.on])}${fact(8, "k", [c.k, c.ar.k || c.k])}</div></div></section>
<section class="sc qs"><div class="pin"><div class="in qp">${el("h2", w(4), word(4))}<p data-k="${k("q")}">${lit([c.q, c.ar.q], 2, 42)}</p></div><div ${m("sheet", 46, 60, "sol")}><div class="in qp">${el("h2", w(5), word(5))}<p data-k="${k("a")}">${lit([c.a, c.ar.a], 60, 96)}</p></div></div></div></section>
${F ? `<section class="sc stk"><div class="in">${c.f.map(sheet).join("")}</div></section>` : ""}
${c.r.length ? `<section><div class="in rs">${c.r.map(([n, t], i) => `<div class="r"><b data-k="${k(`r.${result(i)}.0`)}"${/^\d+$/.test(n) ? ` data-to="${n}"` : ""}>${n}</b>${el("span", k(`r.${result(i)}.1`), [t, c.ar.r[i][1]])}</div>`).join("")}</div></section>` : ""}
${N === c ? "" : `<a class="sc nx" href="${work(N)}"><div class="pin"><div ${m("open", 0, 100, "en bgp", `background:${next.soft}`)}></div><div class="ht">${el("span", w(9), word(9), m("nup", 15, 70, "en back"))}${el("p", `p.${N.s}.t`, type(N), m("nup", 25, 85, "en kd", `color:${next.deep}`))}${el("b", `p.${N.s}.n`, name(N), m("nup", 35, 100, "en nn", long(name(N))))}${el("p", `p.${N.s}.d`, about(N), m("nup", 0, 30, "cdsc"))}</div>
<div class="cf ${kind(Z[0])}" aria-hidden="true"><div ${m("nsA", 30, 100, `cs ${kind(Z[1])}`)}>${flank(d, N, 1, 'loading="lazy"')}</div><div ${m("nsB", 30, 100, `cs ${kind(Z[2])}`)}>${flank(d, N, 2, 'loading="lazy"')}</div><div ${m("nrise", 4, 80, `cp ${kind(Z[0])}`)}>${centre(d, N, `data-shot="${N.s}" loading="lazy"`)}</div></div></div></a>`}</div>${footer(d)}`);
}

/** The projects chosen for the service, and others of its kind when they are fewer than three. */
const proof = (d: SiteData, s: Service) => { const own = s.p.flatMap((id) => d.cases.filter((c) => c.s === id)).slice(0, 4); return [...own, ...d.cases.filter((c) => !own.includes(c) && kinds(c).split(" ").includes(s.s)).slice(0, Math.max(0, 3 - own.length))] };

export function serviceHtml(d: SiteData, s: Service) {
  const { en, ar } = d.words.serv, word = (i: number): Pair => [en[i], ar[i]], w = (i: number) => `w.serv.${i}`, k = (f: string) => `s.${s.s}.${f}`, done = proof(d, s), W = s.w.length;
  return dress(d, `<section class="sv0" style="--c:${GROUND[s.s]}"><div class="in"><div class="sv1">${el("a", w(5), word(5), 'class="back" href="/#services" data-back')}${el("h1", k("n"), s.n, 'tabindex="-1"')}${el("p", k("h"), s.h, 'class="sv2"')}${el("p", k("d"), s.d, 'class="lead"')}${el("a", w(0), word(0), `class="btn" href="/#contact" data-what="${s.s}"`)}</div><div class="cd">${demo(d, s.s)}</div></div></section>
<section class="svg1"><div class="in">${el("h2", w(1), word(1), 'class="l"')}<ul class="gets">${s.g.map(([t, x], i) => { const n = s.gk?.[i] ?? i; return `<li class="r" style="--i:${i % 3}">${el("h3", k(`g.${n}.0`), t)}${el("p", k(`g.${n}.1`), x)}</li>` }).join("")}</ul></div></section>
${W ? `<section class="sc dark sgn" style="--rows:${W}"><div class="pin"><div class="m en bgp" style="--k:open;--s:0;--e:100"></div><div class="in">${el("h2", w(2), word(2))}<ul>${s.w.map((x, i) => el("li", k(`w.${s.wk?.[i] ?? i}`), x, m("lit", 4 + (i * 80) / W, 4 + ((i + 1) * 80) / W))).join("")}</ul></div></div></section>` : ""}
${done.length ? `<section class="did3"><div class="in">${el("h2", w(3), word(3), 'class="l"')}<ul class="pg3" style="--n:${done.length}">${done.map((c) => projectCard(d, c)).join("")}</ul></div></section>` : ""}
<section><div class="in">${el("h2", w(4), word(4), 'class="l"')}<ul class="also">${d.services.filter((x) => x !== s).map((x) => `<li${off(d, x.s)}>${el("a", `s.${x.s}.n`, x.n, `href="/services/${x.s}"`)}</li>`).join("")}</ul></div></section>${invite("t.askus.1", ["Have something like this in mind?", "لديك شيء مشابه في بالك؟"], `data-what="${s.s}"`)}${footer(d)}`);
}
