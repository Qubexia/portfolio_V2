/* The page of one project and the page of one service, written in the language being read. Used on the server and in the browser. */
import { dress } from "./overlay";
import { ask, askSlim, img, isWide, lens, off } from "./parts";
import type { Case, Service, SiteData } from "./types";

type Local = Case & { sep: string };
/** The project in one language: Arabic text over the shared data, pictures and colours. */
export const local = (c: Case, ar: boolean): Local => (ar ? { ...c, ...c.ar, k: c.ar.k || c.k, f: c.ar.f.map((x, i) => [...x, c.f[i]?.[2] ?? ""]), sep: "، " } : { ...c, sep: ", " });

const list = (s: string, ar: boolean) => { const a = s.split(", "); return ar ? a.join(" و") : a.length < 2 ? s : a.slice(0, -1).join(", ") + " and " + a[a.length - 1] };
/** Every picture of the project once: the main screen first, then the ones the features talk about. */
const pictures = (c: Local) => [...new Set([...(c.v ? c.v.slice(0, 2) : []), ...c.f.map((x) => x[2])] as string[])].filter(Boolean);
const fig = (d: SiteData, f: string, alt: string, cl: string, i: number) => `<figure class="pr ${cl} ${isWide(f) ? "l" : "t"}" data-f="${f}" style="--i:${i}"><img src="${img(d, f)}" alt="${alt}">${lens(d, f)}</figure>`;

export function caseHtml(d: SiteData, project: Case, ar: boolean) {
  const D = d.cases, n = D.length, at = D.indexOf(project), w = d.words.case[ar ? "ar" : "en"], c = local(project, ar), nx = local(D[(at + 1) % n], ar), pv = local(D[(at + n - 1) % n], ar);
  const k = (f: string) => ` data-k="p.${c.s}.${f}"`, word = (i: number) => ` data-k="w.case.${i}"`, F = (i: number) => project.fk?.[i] ?? i, R = (i: number) => project.rk?.[i] ?? i;
  return dress(d, `
<section class="ex" data-at="open"><div class="stg"><div class="spot" id="k1"></div><div class="spot" id="k2"></div>
    <div class="fan">${pictures(c).map((f, i) => fig(d, f, i ? "" : c.n + " " + w[10], "", i)).join("")}</div>
    <div class="dabs">${[w[4], w[5], ...c.f.map((x) => x[0]), w[7]].map((x, i) => `<button style="--c:${i ? c.c : "#1a1816"}" data-go="${i}" aria-label="${x}"><i></i></button>`).join("")}</div></div>
  <div class="tale"><div class="in op">
    <div class="hd"><div><a class="back" href="/projects" data-back${word(0)}>${w[0]}</a><h1 tabindex="-1"${k("n")} style="--n:${c.n.length}">${c.n}</h1></div><div><p class="ty"${k("t")}>${c.t}${c.sep}${c.y}</p><p class="d"${k("d")}>${c.d}</p></div></div>
    <dl class="facts"><div><dt${word(1)}>${w[1]}</dt><dd${k("did")}>${c.did}</dd></div><div><dt${word(2)}>${w[2]}</dt><dd${k("on")}>${c.on}</dd></div><div><dt${word(3)}>${w[3]}</dt><dd${k("tm")}>${c.tm}</dd></div></dl></div>
  <div class="in chs">
    <article class="ch" data-st="mess"><div class="slt k"></div><h2${word(4)}>${w[4]}</h2><p class="bg"${k("q")}>${c.q}</p></article>
    <article class="ch" data-st="tidy"><div class="slt k"></div><h2${word(5)}>${w[5]}</h2><p class="bg"${k("a")}>${c.a}</p></article>
    ${c.f.map(([t, x, f], i) => `<article class="ch" data-st="${f || "rest"}"><div class="slt${f ? (isWide(f) ? " wd" : "") : " k"}">${f ? fig(d, f, t + c.sep + c.n, "inl", 0) : ""}</div><h2${k(`f.${F(i)}.0`)}>${t}</h2><p class="sm"${k(`f.${F(i)}.1`)}>${x}</p></article>`).join("")}
    <article class="ch sum" data-st="wall"><ul>${c.r.map(([a, b], i) => `<li><b${k(`r.${R(i)}.0`)}>${a}</b><span${k(`r.${R(i)}.1`)}>${b}</span></li>`).join("")}</ul><p class="tools"${k("k")}><span>${w[8]}</span> ${list(c.k, ar)}.</p></article>
  </div></div></section>
<section class="on2"><div class="in">${([[pv, 11], [nx, 9]] as [Local, number][]).map(([p, l]) => `<a class="nb2" href="/work/${p.s}" data-s="${p.s}" style="--c:${p.c}"><div class="spot"></div><small${word(l)}>${w[l]}</small><h2>${p.n}</h2><p class="ty">${p.t}${p.sep}${p.y}</p></a>`).join("")}</div></section>${askSlim(d)}`);
}

/* one service: the promise, what is handed over, when it is needed, and the work that proves it */
/** The whole ink line in small: the six services in working order, with the open one in red. */
function six(d: SiteData, open: Service, a: 0 | 1, label: string) {
  const tile = (f: string, o: number) => `<i class="eg" style="--o:${o};background-image:url(/img/f-${f}.webp)"></i>`;
  return `<nav class="six" aria-label="${label}"><ul>${["design", "web", "mobile", "systems", "api", "cloud"].map((id, i) => `<li${off(d, id)}><a href="/services/${id}"${id === open.s ? ' aria-current="page"' : ""}><span class="fg" aria-hidden="true">${i ? (i === 5 ? tile("e22", 1) + tile("e23", 2) : "") : tile("e10", -2) + tile("e11", -1)}<i class="bl" style="background-image:url(/img/f-${id}.webp)"></i><i class="rd" style="background-image:url(/img/f-${id}-r.webp)"></i></span><b>${d.services.find((x) => x.s === id)!.n[a]}</b></a></li>`).join("")}</ul></nav>`;
}

export function serviceHtml(d: SiteData, s: Service, ar: boolean) {
  const a = ar ? 1 : 0, w = d.words.serv[ar ? "ar" : "en"], k = (f: string) => ` data-k="s.${s.s}.${f}"`, word = (i: number) => ` data-k="w.serv.${i}"`, proof = s.p.flatMap((id) => d.cases.filter((c) => c.s === id)).map((c) => local(c, ar));
  return dress(d, `
<section class="sv0"><div class="in"><div class="nm0"><a class="back" href="/#services" data-back${word(5)}>${w[5]}</a><h1 tabindex="-1"${k("n")}>${s.n[a]}</h1></div>
<p class="pm"${k("h")}>${s.h[a]}</p><div class="spot" id="s1"></div><div class="do0"><p class="lead2"${k("d")}>${s.d[a]}</p><a class="btn" href="/#contact" data-what="${s.s}"${word(0)}>${w[0]}</a></div>
${six(d, s, a, w[5])}</div></section>
<section><div class="in"><h2${word(1)}>${w[1]}</h2><ul class="gets">${s.g.map(([t, x], i) => `<li><h3${k(`g.${s.gk?.[i] ?? i}.0`)}>${t[a]}</h3><p${k(`g.${s.gk?.[i] ?? i}.1`)}>${x[a]}</p></li>`).join("")}</ul></div></section>
<section><div class="in signs"><h2${word(2)}>${w[2]}</h2><ul>${s.w.map((x, i) => `<li${k(`w.${s.wk?.[i] ?? i}`)}>${x[a]}</li>`).join("")}</ul></div></section>
${proof.length ? `<section><div class="in"><h2${word(3)}>${w[3]}</h2><ul class="did3">${proof.map((c) => `<li><a href="/work/${c.s}"><b>${c.n}</b><span>${c.d}</span><em>${c.tm}</em></a></li>`).join("")}</ul></div></section>` : ""}
<section><div class="in"><h2${word(4)}>${w[4]}</h2><p class="also">${d.services.filter((x) => x !== s).map((x) => `<a href="/services/${x.s}">${x.n[a]}</a>`).join("")}</p></div></section>${ask(d, "s2")}`);
}
