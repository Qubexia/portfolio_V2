import { studioCase, studioCard } from "./studio";
/* The page of one project and the page of one service. Used on the server and in the browser. */
import { demo, GROUND } from "./home";
import { dress } from "./overlay";
import { el, footer, invite, kinds, m, off, projectCard, tones } from "./parts";
import type { Case, Pair, Service, SiteData } from "./types";

/** The project in one language, for the assistant and the page titles. */
export const local = (c: Case, ar: boolean): Case => (ar ? { ...c, ...c.ar, k: c.ar.k || c.k, f: c.ar.f.map((x, i) => [...x, c.f[i]?.[2] ?? ""]) } : c);

export function caseHtml(d: SiteData, c: Case) {
  const N = d.cases[(d.cases.indexOf(c)+1)%d.cases.length], { en, ar } = d.words.case;
  const k = (field:string)=>`p.${c.s}.${field}`, result = (i:number)=>c.rk?.[i]??i;
  return dress(d, `<div class="cz" style="--c:${tones(c).soft};--kk:${tones(c).deep}">${studioCase(d,c)}
${c.r.length ? `<section><div class="in rs">${c.r.map(([n, t], i) => `<div class="r"><b data-k="${k(`r.${result(i)}.0`)}"${/^\d+$/.test(n) ? ` data-to="${n}"` : ""}>${n}</b>${el("span", k(`r.${result(i)}.1`), [t, c.ar.r[i][1]])}</div>`).join("")}</div></section>` : ""}
${N===c?"":`<div class="in bc-next">${el("h2","w.case.9",[en[9],ar[9]])}<ul>${studioCard(d,N,"")}</ul></div>`}</div>${footer(d)}`);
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
