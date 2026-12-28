import { studioCase, studioCard, serviceDevice, serviceLines } from "./studio";
/* The page of one project and the page of one service. Used on the server and in the browser. */

import { dress } from "./overlay";
import { el, footer, kinds, off, tones, work, name, two, pictures } from "./parts";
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
  const c=done[0];
  const features=c?.f.filter(row=>row[2])??[];
  const preferred:Record<string,number[]>={web:[0,2,1],mobile:[0,1,2],design:[2,0,1],cloud:[2,0,1],systems:[4,1,2],api:[2,1,3]};
  const samples=(preferred[s.s]??[0,1,2]).flatMap(i=>features[i]?[features[i]]:[]);
  if(c&&!samples.length&&pictures(c)[0]) samples.push([c.n,c.d,pictures(c)[0]]);
  const showcase=c&&samples.length?`<div class="scenes7">
    ${samples.map(([title,,file],i)=>{
      const label:Pair=[title,c.ar.f[c.f.findIndex(row=>row[2]===file)]?.[0]??c.ar.n];
      return `<figure data-view7="${i}"${i?' hidden':''}>${serviceDevice(d,file,!i)}
      <figcaption>${two(label)}</figcaption></figure>`
    }).join("")}
    <div class="switch7">${samples.map((row,i)=>`<button type="button" data-pick7="${i}" aria-pressed="${!i}">${String(i+1).padStart(2,"0")}</button>`).join("")}</div>
    </div>`:"";
  const drawings=[
   'M3 6h34v27H3z M3 13h34 M9 9h1m3 0h1M9 19h11M9 24h7M25 19h6v8h-6z',
   'M4 5h12v14H4zM23 5h13v8H23zM23 20h13v15H23zM4 26h12v9H4z',
   'M3 10h34v22H3zM3 17h34M9 25h6M28 25h3',
   'M20 4 3 13l17 9 17-9zM3 20l17 9 17-9M3 27l17 9 17-9',
   'M28 17a11 11 0 1 1-22 0 11 11 0 0 1 22 0M25 25l11 11M12 17h10',
   'M6 33V20m9 13V14m9 19V18m9 15V6M5 13l10-7 9 5 10-8'];
  const related=d.services.filter(x=>x.s!==s.s&&!off(d,x.s));
  const waves=Array.from({length:26},(_,i)=>`<path d="M-20 ${90+i*15} C420 ${650-i*23} 720 ${-180+i*29} 1460 ${100+i*10}" stroke="${i===9?'#ff935c':'currentColor'}" opacity="${i===9?.92:.15}"/>`).join("");
  return dress(d, `<div class="service-book">
  <section class="opening7 dark"><div class="in layout7">
    <div class="pitch7">${el("a",w(5),word(5),'class="return7" href="/#services" data-back')}
    ${el("h1",k("n"),s.n,'tabindex="-1"')}${el("p",k("h"),s.h,'class="promise7"')}${el("p",k("d"),s.d,'class="summary7"')}
    <div class="actions7">${el("a",w(0),word(0),`class="btn" href="/#contact" data-what="${s.s}"`)}
    ${c?`<a href="${work(c)}">${two(["Explore","استكشف"])} ${two(name(c))} <span aria-hidden="true">↗</span></a>`:""}</div></div>
    ${showcase}</div></section>
  <section class="in deliver7">${el("h2",w(1),word(1),'class="l"')}<ol>${s.g.map(([t,x],i)=>{const n=s.gk?.[i]??i;return `<li class="r" style="--i:${i%3}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${drawings[i%6]}"/></svg>${el("h3",k(`g.${n}.0`),t)}${el("p",k(`g.${n}.1`),x)}</li>`}).join("")}</ol></section>
  ${W?`<section class="when7"><div class="in">${el("h2",w(2),word(2),'class="l"')}<ol>${s.w.map((x,i)=>`<li class="r"><i>${String(i+1).padStart(2,"0")}</i>${el("p",k(`w.${s.wk?.[i]??i}`),x)}</li>`).join("")}</ol></div></section>`:""}
  ${done.length?`<section class="in service-more">${el("h2",w(3),word(3),'class="l"')}<ul>${done.map((c,i)=>studioCard(d,c,"",i)).join("")}</ul></section>`:""}
  ${related.length?`<section class="in directory8">
    <div>${el("h2",w(4),word(4),'class="l"')}<div class="gallery8" aria-hidden="true">${related.map((x,i)=>`<div data-art8="${i}"${i?' hidden':''}>${serviceLines(x.s)}</div>`).join("")}</div></div>
    <ul>${related.map((x,i)=>`<li class="r" style="--i:${i}"><a href="/services/${x.s}" data-link8="${i}"><div>${el("h3",`s.${x.s}.n`,x.n)}${el("p",`s.${x.s}.h`,x.h)}</div><span aria-hidden="true">↗</span></a></li>`).join("")}</ul>
  </section>`:""}
  <section class="ending8 dark r">
    <svg viewBox="0 0 1440 540" preserveAspectRatio="none" aria-hidden="true" fill="none">${waves}</svg>
    <div class="in">${el("h2","t.askus.1",["Have something like this in mind?","لديك شيء مشابه في بالك؟"])}${el("a","t.askus.2",["Start a project","ابدأ مشروعك"],`class="cta" href="/#contact" data-what="${s.s}"`)}</div>
  </section></div>${footer(d)}`);
}
