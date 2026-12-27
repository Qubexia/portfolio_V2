/* The page while it is open inside the dashboard. It asks the dashboard for the draft, draws it, shows every change as it is typed,
   and reports what was clicked. Messages: from here hello, drawn, at, pick, img, lead, miss, y. From the dashboard cfg, set, bot, edit, lang, go. */
import { start } from '.';
import { again } from './scroll';
import { siteData } from '../data';
import { bilingual, place } from '../overlay';
import { chromeHtml } from '../chrome';
import { homeHtml } from '../home';
import { caseHtml, serviceHtml } from '../pages';
import { projectsHtml } from '../projects';
import { assistantHtml } from '../assistant';
import { shellHtml } from '../shell';

const CSS = `.pre-e [data-k]:not(input):not(label){cursor:text}.pre-e [data-k]:not(input):hover{outline:2px solid #1b6ef3;outline-offset:4px;border-radius:4px}.pre-on{outline:3px solid #1b6ef3!important;outline-offset:5px;border-radius:4px;animation:preon 1.1s}@keyframes preon{0%{outline-offset:22px;outline-color:#1b6ef300}}.pre-e main img{cursor:pointer}.pre-e .cx h3 a::after{display:none}`;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], root = document.documentElement, AR = () => root.lang === 'ar';
const url = h => (h === '#top' || !/^#[\w-]+$/.test(h || '') ? '/' : place(h));
/* the dashboard names pages by hash */
const here = () => { const [, kind, slug] = location.pathname.split('/'); return kind === 'projects' ? '#projects' : kind === 'work' ? '#case-' + slug : kind === 'services' ? '#service-' + slug : '#top' };

/** `dash` is the dashboard's origin: nothing is read from or told to anyone else. */
export async function preview(box, dash) {
  if (parent === window) return;
  const post = m => parent.postMessage({ from: 'site', ...m }, dash), hear = fn => { const on = e => { if (e.origin === dash && e.source === parent && e.data?.from === 'admin') fn(e.data, on) }; addEventListener('message', on) };
  const cfg = await new Promise(done => { const ask = () => post({ type: 'hello' }), t = setInterval(ask, 1000); hear((m, on) => { if (m.type !== 'cfg') return; clearInterval(t); removeEventListener('message', on); done(m.cfg) }); ask() });
  /* whoever opens the dashboard is the team: this browser's visits to the site are not counted (count.js) */
  try { localStorage.setItem('bc-team', '1') } catch { }
  const o = cfg.d, make = () => siteData(o, { keep: true, inbox: !!cfg.inbox }), data = make(), first = url(cfg.go?.hash || cfg.page);
  const known = /^\/(work|services)\/(.+)$/.exec(first), missing = known && !(known[1] === 'work' ? data.cases : data.services).some(x => x.s === known[2]);
  history.replaceState(history.state, '', missing ? '/' : first);
  root.lang = cfg.lang || 'ar'; root.dir = AR() ? 'rtl' : 'ltr';
  root.dataset.preview = '';
  box.innerHTML = shellHtml(data, { k: 'home' });
  const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);

  let edit = !!cfg.edit, hot = null; const mark = e => { hot?.classList.remove('pre-on'); hot = e; e?.classList.add('pre-on') }, mode = () => root.classList.toggle('pre-e', edit); mode();
  addEventListener('bc:page', () => post({ type: 'at', hash: here() }));
  /* in edit mode a click picks a text or a picture. Controls keep working, so every part can be reached */
  addEventListener('click', e => {
    if (!edit || !e.isTrusted || e.target.closest('#lang,#burger,#dock-b,.arr button,.chips,.rqs input,.rqs label,.rqn button,textarea,form .act,#bot-b,#bot-x,#bot-f,#bot-0,#bot-n,#bot-l button')) return;
    const t = e.target.closest('[data-k*="."]'), i = !t && (e.target.closest('main') && document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches('main img[data-n]'))), stop = () => { e.preventDefault(); e.stopImmediatePropagation() };
    if (t) { stop(); mark(t); post({ type: 'pick', k: t.dataset.k, sec: t.closest('footer') ? 'footer' : t.closest('header') ? 'header' : t.closest('section[id]')?.id || '', hash: here() }) }
    else if (i) { stop(); post({ type: 'img', f: i.dataset.n, hash: here() }) } else if (e.target.closest('a')) stop();
  }, true);
  const open = start(data, { lead: async l => post({ type: 'lead', lead: l }), miss: q => post({ type: 'miss', q }) });

  /* a text changed: the data the page reads is made again in place, and every element with this key is written again */
  const same = (a, b) => { for (const k in a) if (!(k in b)) delete a[k]; Object.assign(a, b) };
  function live(k, v) {
    o.v[k] = v; const n = make(); for (const l of ['cases', 'services']) for (const x of data[l]) { const y = n[l].find(y => y.s === x.s); if (y) same(x, y) } data.words = n.words; data.know = n.know;
    const p = k.split('.');
    if (p[0] === 'o') { const x = $(`#reply [name="${p[1]}"][value="${p[2]}"]`); if (x) { x.dataset.p = v[0]; x.dataset.pa = v[1] } }
    if (p[0] === 'g') { const x = $(`#reply u[data-g="${p[1]}"]`); if (x) { x.dataset.ph = v[0]; x.dataset.pha = v[1] } }
    if (p[0] === 'o' || p[0] === 'g') { window.BRIEF.draw(); return }
    const at = here(), slug = at.replace(/^#(case|service)-/, ''), page = at.startsWith('#case-') ? caseHtml(data, data.cases.find(c => c.s === slug)) : at.startsWith('#service-') ? serviceHtml(data, data.services.find(s => s.s === slug)) : '';
    const t = document.createElement('template'); t.innerHTML = bilingual(chromeHtml(data) + homeHtml(data) + projectsHtml(data) + page + assistantHtml(data));
    /* the same key stands in several places, and on other pages it may be written differently: each page takes its text from its own */
    const q = `[data-k="${CSS_ID(k)}"]`, F = $$(q, t.content);
    for (const e of $$(q)) { const f = F.find(f => f.tagName === e.tagName && f.className === e.className.replace(/ ?\b(pre-on|on|wait)\b/g, '')) ?? F.find(f => f.tagName === e.tagName) ?? F[0]; if (f) e.innerHTML = f.innerHTML }
    again();
  }
  const CSS_ID = k => k.replace(/["\\]/g, '\\$&');

  /* shows the place being edited. The page may still be on its way in, so it tries for a moment */
  const seen = k => $$(`[data-k="${CSS_ID(k)}"]`).find(e => e.getClientRects().length && !e.closest('[aria-hidden=true]')); let turn = 0;
  function show(m, n = 0, id = ++turn) {
    if (id !== turn) return; const later = () => { if (n < 14) setTimeout(() => show(m, n + 1, id), 120) };
    if (m.k) {
      if (m.k.startsWith('t.bot.')) window.BOT?.open(true);
      const box = $(`[data-k="${CSS_ID(m.k)}"]`)?.closest('details'); if (box) box.open = true;
      /* the buttons of the request stand in one step each */
      const on = { 't.contact.33': 0, 't.contact.34': 1, 't.contact.25': 2 }[m.k]; if (on != null) window.BRIEF.step(on);
      const e = seen(m.k); if (!e) return later();
      const part = e.closest('.rqp'); if (part) window.BRIEF.step($$('.rqp').indexOf(part));
      const y = stage(e); y == null ? e.scrollIntoView({ block: 'center', behavior: 'instant' }) : scrollTo({ top: y, behavior: 'instant' }); mark(e);
    } else if (m.sec) { mark(null); const e = document.getElementById(m.sec) || $('.' + m.sec) || $(m.sec); if (!e?.getClientRects().length) return later(); scrollTo({ top: e.getBoundingClientRect().top + scrollY - (e.matches('.sc,.anc') ? 0 : 60), behavior: 'instant' }) }
  }
  /* inside a pinned scene a place is a moment of the scroll: the one where this part is on stage */
  function stage(e) {
    const sc = e.closest('.sc'), pin = sc && $(':scope>.pin', sc), fc = e.closest('.fc'), top = sc && sc.getBoundingClientRect().top + scrollY; if (!sc) return null;
    if (fc) { const L = $$('.fc', sc); return top + L.indexOf(fc) * (sc.offsetHeight - innerHeight) / Math.max(1, L.length - 1) }
    if (!pin) return null; const room = sc.offsetHeight - innerHeight; if (room < 50) return null;
    const cd = e.closest('.cd'), m = e.closest('.m:not(.en,.trk)'); if (cd) { const L = $$('.cd:not([hidden])', sc); return top + room * (.04 + .92 * L.indexOf(cd) / Math.max(1, L.length - 1)) }
    if (!m) return top + (e.closest('#proof') ? room * .6 : 0);
    const c = getComputedStyle(m), k = c.getPropertyValue('--k').trim(), s = +c.getPropertyValue('--s'), z = Math.min(100, +c.getPropertyValue('--e'));
    return top + room / 100 * ({ leave: 0, first: s + (z - s) * .3, txt: (s + z) / 2, stay: s + (z - s) * .6 }[k] ?? z);
  }
  hear(m => {
    if (m.type === 'set') live(m.k, m.v);
    if (m.type === 'bot') m.on ? window.BOT?.open(true) : window.BOT?.close(true);
    if (m.type === 'edit') { edit = m.on; mode(); if (!edit) mark(null) }
    if (m.type === 'lang' && root.lang !== m.l) $('#lang').click();
    if (m.type === 'go') { if ((m.hash || '#top') !== here()) open(url(m.hash)); show(m) }
  });
  let wait = 0; addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(() => post({ type: 'y', y: scrollY }), 120) }, { passive: true });
  if (cfg.bot) window.BOT?.open(true); if (cfg.y) setTimeout(() => scrollTo({ top: cfg.y, behavior: 'instant' }), 30); if (cfg.go) setTimeout(() => show(cfg.go), 60);
  post({ type: 'drawn' }); post({ type: 'at', hash: here() });
}
