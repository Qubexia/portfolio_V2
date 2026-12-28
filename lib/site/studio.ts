import covers from "./data/covers.json";
import styles from "./data/studio.json";
import { about, el, isWide, label, name, pic, pictures, time, tones, two, type, work } from "./parts";
import type { Case, Pair, SiteData } from "./types";

export function artwork(c: Case) {
  const spec = Object.hasOwn(styles, c.s) ? styles[c.s as keyof typeof styles] : undefined;
  if (!spec) return { id: -1, mode: "flat", brand: "", css: "--tone:#232b35" };
  const id = Number(spec[0]), pos = [0.48,50,99.52];
  return { id, mode: String(spec[2]), brand: String(spec[3]),
    css: `--tone:#${spec[1]};--pic:url(/studio/sheet${Math.floor(id/9)}.webp);--x:${pos[id%3]}%;--y:${pos[Math.floor(id/3)%3]}%` };
}
function escrow() {
  return `<div class="escrow">
  <svg viewBox="0 0 500 300" fill="none" aria-hidden="true">
    <g stroke="currentColor" opacity=".23">${[73,88,105,125,148,176,208,246].map(r=>`<ellipse cx="250" cy="150" rx="${r}" ry="${r*.73}"/>`).join("")}</g>
    <path stroke="currentColor" stroke-dasharray="4 6" d="M26 150H474"/>
    <g fill="currentColor"><circle cx="48" cy="150" r="4"/><circle cx="452" cy="150" r="4"/></g>
    <path d="M250 61Q282 83 322 88V147Q322 204 250 242Q178 204 178 147V88Q218 83 250 61Z" fill="var(--tone)" stroke="white" stroke-width="2"/>
    <g stroke="white" stroke-width="5"><rect x="222" y="139" width="56" height="43" rx="9"/><path d="M233 139V126A17 17 0 0 1 267 126V139M250 155V167"/></g>
  </svg>
  <div>${two(["Dispute opened","فتح النزاع"])}<strong>${two(["Funds on hold","حجز المبلغ"])}</strong>${two(["Admin decision","قرار الإدارة"])}</div></div>`;
}
const photo = '<span class="bc-photo" aria-hidden="true"></span>';

export function studioArt(d: SiteData, c: Case, priority = false) {
  const { id, mode, brand, css } = artwork(c), P = pictures(c);
  const main = P[0], second = P.find(f => f !== main && !isWide(f));
  const style = !main ? "flat" : mode === "still" && ((id===23) === isWide(main)) ? "still" : isWide(main) ? (mode==="split" ? "split" : "desk") : mode==="still" ? "flat" : mode;
  const load = priority ? 'fetchpriority="high"' : 'loading="lazy"';
  const device = (f:string, extra=false) => `<span class="bc-device${isWide(f)?" bc-land":""}${extra?" bc-second":""}">${pic(d, f, isWide(f)?(priority?1080:750):(priority?750:420), `${load} ${extra?"":`data-shot="${c.s}"`}`)}</span>`;
  // The display aperture in the source photograph, in pixels. Keep the UI live.
  const frame = covers[String(id) as keyof typeof covers];
  if(frame && main) {
    const [width,height,x,y,w,h]=frame;
    if((w>h)===isWide(main)){
      const bounds=`--sx:${100*x/width}%;--sy:${100*y/height}%;--sw:${100*w/width}%;--sh:${100*h/height}%`;
      return `<span class="bc-art bc-still fitted${x+w/2<width/2?" screen-left":""}" aria-hidden="true" style="aspect-ratio:${width}/${height};${bounds}"><img class="bc-set" width="${width}" height="${height}" src="/studio/${id}.webp" alt="" ${load}>${device(main)}</span>`;
    }
  }
  if(id===13 && main && isWide(main)) return `<span class="bc-art market8" aria-hidden="true"><img class="table8" src="/studio/haraj.webp" width="1860" height="846" alt="" ${load}>${device(main)}</span>`;
  const art = style === "still" ? `<img class="bc-set" src="/studio/${id}.webp" alt="" ${load} width="1672" height="941">${device(main)}` :
    `${photo}<span class="bc-word" dir="ltr" style="--logo:${brand.length>11?4:brand.length>=8?5.1:8}cqw">${brand || c.n}</span>${style==="pair" && second?device(second,true):""}${main?device(main):""}`;
  return `<span aria-hidden="true" class="bc-art bc-${style} bc-id${id}" style="${css}">${art}</span>`;
}

export function studioCard(d: SiteData, c: Case, field: string, slot = 0) {
  const k = (key:string) => `p.${c.s}.${key}`;
  return `<li class="pc" data-c="${field}" data-slot="${slot}"><div class="v" style="--k:tilt;--s:0;--e:24"><a class="bc-card" style="--paper:${tones(c).soft}" href="${work(c)}">${studioArt(d,c)}
  <span class="bc-cap"><span class="bc-copy">${el("b",k("n"),name(c))}<small>${el("span",k("t"),type(c))} · ${el("span",k("tm"),time(c))}</small>${el("span",k("d"),about(c),'class="bc-summary"')}</span><span class="bc-arrow" aria-hidden="true">↗</span></span></a></div></li>`;
}

export function studioCase(d: SiteData,c: Case) {
  const { css } = artwork(c), {en,ar}=d.words.case, k=(key:string)=>`p.${c.s}.${key}`;
  const word=(i:number):Pair=>[en[i],ar[i]];
  const fact=(i:number,key:string,value:Pair)=>`<div>${el("small",`w.case.${i}`,word(i))}${el("b",k(key),value)}</div>`;
  const main=pictures(c)[0];
  const screen=(f:string,hero=false)=>`<button type="button" data-bc-zoom class="bc-screen ${isWide(f)?"bc-wide":""}" ${label(["Enlarge screen","تكبير الواجهة"])}>${pic(d,f,isWide(f)?1080:420,hero?'id="hero-shot" fetchpriority="high"':'loading="lazy"')}${hero?"":`<small>${two(["Enlarge screen ⤢","تكبير الواجهة ⤢"])}</small>`}</button>`;
  const slides = c.f.map(([t,x,f],j)=>{
    const n=c.fk?.[j]??j;
    return {f, title:el("b",k(`f.${n}.0`),[t,c.ar.f[j][0]]),body:el("span",k(`f.${n}.1`),[x,c.ar.f[j][1]])};
  });
  for(const f of pictures(c)) if(!slides.some(s=>s.f===f)) {
    const heading:Pair=f===main?["Overview","نظرة عامة"]:isWide(f)?["Web interface","واجهة الويب"]:["Mobile experience","تجربة الجوال"];
    slides.push({f,title:el("b","",heading),body:el("span","",f===main?about(c):[c.did,c.ar.did])});
  }
  if(c.s==="throwback" && d.img["throwback-plans"] && !slides.some(s=>s.f==="throwback-plans")) {
    slides.push({f:"throwback-plans",title:el("b","",["Subscription plans","خطط الاشتراك"]),body:el("span","",["Families can compare plans for their shared photo library.","تقارن العائلة بين الخطط المناسبة لمكتبة الصور المشتركة."])});
  }
  const turn=(delta:number,text:Pair)=>`<button type="button" data-bc-turn="${delta}">${two(text)}</button>`;
  return `<div class="bc-detail in" style="${css}">
  ${el("a","w.case.0",word(0),'class="bc-back" href="/projects" data-back')}
  <div class="headline8"><div>${el("small",k("t"),type(c))} · ${el("small",k("tm"),time(c))}${el("h1",k("n"),name(c),'tabindex="-1"')}</div><div>${el("p",k("d"),about(c))}
  ${slides.length?`<button type="button" data-bc-explore>${two(["Explore the product ↓","استكشف التجربة ↓"])}</button>`:""}</div></div>
  ${main?`<button class="poster8" type="button" data-bc-zoom ${label(["Enlarge screen","تكبير الواجهة"])}>${studioArt(d,c,true).replace(`data-shot="${c.s}"`,'id="hero-shot"')}<span aria-hidden="true">⤢</span></button>`:""}
  <div class="bc-facts">${fact(1,"did",[c.did,c.ar.did])}${fact(2,"on",[c.on,c.ar.on])}${fact(8,"k",[c.k,c.ar.k||c.k])}</div>
  <section class="bc-story">${(["q","a"] as const).map((key,i)=>`<div class="r">${el("h2",`w.case.${i+4}`,word(i+4))}${el("p",k(key),[c[key],c.ar[key]])}</div>`).join("")}</section>
  ${slides.length?`<section id="walk" class="bc-walk" style="--steps:${slides.length-1}"><div class="bc-stick"><header><h2>${two(["Inside "+c.n,"داخل "+c.ar.n])}</h2>
  <div class="bc-index" dir="ltr">${slides.map((slide,j)=>`<button type="button" data-jump="${j}" aria-pressed="${!j}">${String(j+1).padStart(2,"0")}</button>`).join("")}</div></header>
  <div class="bc-stage"><div class="bc-steps">${slides.map((s,j)=>`<button type="button" data-bc-step="${j}" aria-pressed="${j===0}"><i>${String(j+1).padStart(2,"0")}</i>${s.title}${s.body}</button>`).join("")}</div>
  <div class="bc-focus">${photo}${slides.map((s,j)=>`<div data-bc-slide="${j}"${j?" hidden":""}>${s.f?screen(s.f):c.s==="harajcom" && j===3?escrow():`<div class="bc-chapter"><i>${String(j+1).padStart(2,"0")}</i>${s.title}</div>`}</div>`).join("")}</div></div></div></section>`:""}
  <dialog class="bc-light"><div>${turn(-1,["Previous","السابق"])}<button type="button" data-bc-close>${two(["Close ×","إغلاق ×"])}</button>${turn(1,["Next","التالي"])}</div><img alt=""></dialog>
  </div>`;
}

export function serviceDevice(d:SiteData,file:string,priority=false) {
  const wide=isWide(file);
  return `<div class="device7 ${wide?'desk7':'phone7'}">
    <img class="base7" width="1536" height="1024" src="/studio/${wide?'desk':'handset'}.webp" alt="" ${priority?'':'loading="lazy"'}>
    ${pic(d,file,wide?1080:750,priority?'fetchpriority="high"':'loading="lazy"')}</div>`;
}

export function serviceLines(id:string) {
  const paths:Record<string,string>={
    web:'M-100 -69h200v138h-200Z M-100 -44h200',
    mobile:'M-34 -102H34Q54 -102 54 -82V82Q54 102 34 102H-34Q-54 102 -54 82V-82Q-54 -102 -34 -102Z',
    systems:'M0 -84 120 -20 0 44 -120 -20Z',
    design:'M0 -98C128 -98 128 98 0 98S-128 -98 0 -98Z',
    api:'M-115 0C-115 -104 -52 -100 0 0S115 104 115 0 52 -100 0 0 -115 104 -115 0Z',
    cloud:'M-75 54C-144 54 -146 -36 -70 -40C-51 -134 70 -122 78 -33C145 -30 138 54 73 54Z'
  };
  return `<svg class="lines8" viewBox="-180 -160 360 320" fill="none" stroke="currentColor" aria-hidden="true">${Array.from({length:22},(_,i)=>`<path d="${paths[id]??paths.web}" transform="translate(${id==="systems"?0:i-11} ${id==="systems"?i*4-24:i-11}) rotate(${id==="systems"?0:(i-11)*2}) scale(${id==="systems"?1:1-i*.018})" stroke="${i===10?'#f4814b':'currentColor'}" opacity="${i===10?1:.28+i*.023}"/>`).join("")}</svg>`;
}
