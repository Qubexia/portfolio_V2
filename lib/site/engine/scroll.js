/* The scenes are style sheet animations driven by the scroll. This adds what a browser may lack: the same scenes without scroll timelines, and an even glide for mouse wheels. */
import { $, $$, calm, passive, root } from './base';

/** Measures the scenes of the open page again. Called after a page is drawn. */
export let again = () => { };

export default function startScroll() {
  if (calm.on) return;
  if (root.classList.contains('nt')) {
    const part = (el) => { const c = getComputedStyle(el); return { el, s: +c.getPropertyValue('--s'), e: +c.getPropertyValue('--e'), en: el.classList.contains('en'), an: null, k: -1 } };
    const prog = $('.prog'), page = () => $$('main>div').find((x) => !x.hidden); let busy = 0, now = null, scenes = [], views = [];
    const gather = (box) => { now = box; scenes = $$('.sc', box).map((s) => [s, $$('.m', s).map(part)]); views = $$('.v', box).map(part) };
    const set = (p, v) => { const k = Math.max(0, Math.min(1, (v - p.s) / (p.e - p.s))); if (!p.an || p.an.playState === 'idle') { p.an = p.el.getAnimations().find((a) => a.animationName); p.k = -1 } if (p.an && k !== p.k) p.an.currentTime = (p.k = k) * 1000 };
    const run = () => {
      busy = 0; const H = innerHeight, box = page(); if (!box) return; if (box !== now) gather(box);
      const at = scenes.map(([s]) => s.getBoundingClientRect()), vt = views.map((v) => v.el.parentElement.getBoundingClientRect());
      prog.style.transform = `scaleX(${scrollY / Math.max(1, root.scrollHeight - H)})`;
      scenes.forEach(([, ps], i) => { const r = at[i]; if (!r.height || r.bottom < -H || r.top > 2 * H) return; const p = -r.top / Math.max(1, r.height - H) * 100, q = (H - r.top) / H * 100; for (const x of ps) set(x, x.en ? q : p) });
      views.forEach((v, i) => { const b = vt[i]; if (b.bottom > -H && b.top < 2 * H) set(v, (H - b.top) / (H + b.height) * 100) });
    };
    const ask = () => { if (!busy) busy = requestAnimationFrame(run) };
    again = () => { now = null; run() };
    addEventListener('scroll', ask, passive); addEventListener('resize', ask); addEventListener('bc:lang', ask); run();
  }
  /* a mouse wheel moves in steps; this rounds them off so the scenes glide */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let to = 0, y = 0, on = 0, was = 0;
    const go = (t) => { const k = 1 - Math.exp(-(t - was) / 95); was = t; if (Math.abs(scrollY - Math.round(y)) > 3) { on = 0; return } y += (to - y) * k; if (Math.abs(to - y) < .6) { y = to; on = 0 } scrollTo({ top: y, behavior: 'instant' }); if (on) on = requestAnimationFrame(go) };
    addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.body.classList.contains('open') || e.target.closest?.('#bot-p,textarea,.bc-light')) return;
      e.preventDefault();
      if (!on) { y = to = scrollY; was = performance.now() }
      to = Math.max(0, Math.min(root.scrollHeight - innerHeight, to + e.deltaY * (e.deltaMode ? 32 : 1)));
      if (!on) on = requestAnimationFrame(go);
    }, { passive: false });
  }
}
