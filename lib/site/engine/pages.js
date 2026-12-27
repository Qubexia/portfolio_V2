/* Moving between the pages, and the language switch. One document holds every page, so a project opens out of its own picture. */
import { bare, inLang, localize } from '../lang';
import { bilingual } from '../overlay';
import { caseHtml, serviceHtml } from '../pages';
import { isWide, name, pic, pictures } from '../parts';
import { arabicAddress, fill } from '../shell';
import { caseTitle, homeTitle, projectsTitle, serviceTitle } from '../titles';
import { $, $$, ar, calm, here, passive, root } from './base';
import { watch } from './reveal';
import { again } from './scroll';
import startWall from './wall';

/** `ready` puts the home page in place when the visitor came in through another page. Returns a function that opens an address. */
export default function startPages(data, ready) {
  const main = $('main'), home = $('#home'), proj = $('#proj'), box = $('#case'), kept = {};
  const boxOf = (p) => ({ home, proj })[p.k] ?? box, same = (a, b) => a.k === b.k && a.c === b.c, one = (p) => p.k === 'case' || p.k === 'serv';
  /* four kinds of page: the agency, its projects, one project, one service */
  const page = (u) => {
    const [, kind, slug] = bare(u.pathname).replace(/\/$/, '').split('/');
    if (!kind) return { k: 'home' };
    if (kind === 'projects' && !slug) return { k: 'proj' };
    const c = (kind === 'work' ? data.cases : kind === 'services' ? data.services : []).find((x) => x.s === slug);
    return c ? { k: kind === 'work' ? 'case' : 'serv', c, name: kind === 'work' ? name(c) : c.n } : null;
  };
  const jump = (y) => scrollTo({ top: y, behavior: 'instant' });
  let at = { k: '' }, by = '', left = null, turn = 0, wall = false;
  try { history.scrollRestoration = 'manual' } catch { }

  const title = () => { document.title = (at.k === 'case' ? caseTitle(at.c) : at.k === 'serv' ? serviceTitle(at.c) : at.k === 'proj' ? projectsTitle : homeTitle(data))[ar() ? 1 : 0] };
  /** Puts the page in place. The first one came from the server and is only brought to life. */
  function draw(p) {
    if (p.k === 'home') return ready();
    if (p.k === 'proj') { if (wall) return; if (fill(data, 'proj')) window.LANG.fill(proj); wall = true; startWall(proj); return watch(proj) }
    if (box.dataset.s !== p.k + p.c.s) { if (box.dataset.s || !box.childElementCount) { box.innerHTML = localize(bilingual(p.k === 'case' ? caseHtml(data, p.c) : serviceHtml(data, p.c)), arabicAddress() ? 'ar' : 'en'); window.LANG.fill(box) } box.dataset.s = p.k + p.c.s; watch(box) }
  }
  const settle = () => { again(); dispatchEvent(new Event('resize')); window.NAV.to(at) };

  /** The main picture of a project, loading. It is asked for when a link is pointed at, and waited for before the page opens. */
  const big = (c) => { const f = pictures(c)[0]; if (!f) return null; if (!c.big) { const t = document.createElement('div'); t.innerHTML = pic(data, f, isWide(f) ? 1080 : 420, 'fetchpriority="high"'); Object.defineProperty(c, 'big', { value: t.firstChild, configurable: true }) } return c.big };
  const shotOf = (s) => $$(`[data-shot="${s}"]`, main).find((x) => { const r = x.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0 });

  async function route(first) {
    const h = location.hash, to = page(location), how = by; by = '';
    const target = to?.k === 'home' && /^#[\w-]+$/.test(h) ? h : '';
    if (!to) return first ? undefined : location.reload();
    if (same(to, at)) { left = null; if (!how && target) $(target)?.scrollIntoView(); return }
    const id = ++turn, was = at, from = !first && to.k === 'case' ? shotOf(to.c.s) : null;
    const swap = () => {
      if (from) from.style.viewTransitionName = '';
      if (was.k in { home: 1, proj: 1 }) kept[was.k] = left ?? scrollY;
      left = null; at = to;
      draw(to);
      for (const x of [home, proj, box]) x.hidden = x !== boxOf(to);
      if (!one(to)) { box.replaceChildren(); delete box.dataset.s }
      box.classList.toggle('morph', !!from);
      root.dataset.page = to.k; title(); settle();
      const place = target && $(target);
      if ((!how || how === 'back') && !one(to) && kept[to.k] != null && was.k && (how !== 'back' || was.k === 'case' || !place)) jump(kept[to.k]);
      else if (place) place.scrollIntoView({ behavior: 'instant' });
      else jump(0);
      again(); window.NAV.rest();
      if (from) { const s = $('#hero-shot'); if (s) s.style.viewTransitionName = 'shot' }
      if (!first && to.k !== 'home') $('h1', boxOf(to))?.focus({ preventScroll: true });
      dispatchEvent(new Event('bc:page'));
    };
    if (first || calm.on || !document.startViewTransition) return swap();
    const im = to.k === 'case' && big(to.c);
    if (im) await Promise.race([im.decode().catch(() => { }), new Promise((r) => setTimeout(r, 600))]);
    if (id !== turn) return;
    if (from) from.style.viewTransitionName = 'shot';
    const v = document.startViewTransition(swap);
    v.ready.catch(() => { }); v.finished.finally(() => { const s = $('#hero-shot'); if (s) s.style.viewTransitionName = '' }).catch(() => { });
  }

  addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="/"]'), to = a && page(a);
    if (!to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    if (a.classList.contains('skip') && at.k !== 'home') { e.preventDefault(); $('h1', boxOf(at))?.focus(); return }
    if (a.hash === '#contact') { ready(); window.BRIEF.preset(a.dataset) }
    /* a passage of the page that is open: the browser scrolls there. Any other page is opened here, without a reload */
    if (same(to, at)) { if (!a.hash || a.hash === location.hash || location.search) { e.preventDefault(); a.hash && a.hash !== '#top' ? $(a.hash)?.scrollIntoView() : scrollTo({ top: 0, behavior: calm.on ? 'auto' : 'smooth' }) } return }
    e.preventDefault(); by = a.hasAttribute('data-back') ? 'back' : 'link'; left = scrollY; history.pushState(null, '', here(a.pathname) + a.search + a.hash); route();
  }, true);
  addEventListener('popstate', () => route());
  addEventListener('pointerover', (e) => { const a = e.target.closest?.('a[href*="/work/"]'), p = a && page(a); if (p?.k === 'case') big(p.c) }, passive);

  /* The other language, on the passage being read: which part of the page is at the middle of the screen, and how far into it. */
  const parts = () => $$(':scope>section,:scope>.cz>*,:scope>.fwr', boxOf(at));
  const passage = () => { const mid = innerHeight / 2, S = parts(), i = scrollY < 40 ? -1 : S.findLastIndex((x) => x.getBoundingClientRect().top <= mid), r = S[i]?.getBoundingClientRect(); return r && [i, (mid - r.top) / r.height] };
  const back = ([i, f]) => { const r = parts()[i]?.getBoundingClientRect(); if (r) jump(r.top + scrollY + r.height * f - innerHeight / 2) };
  $('#lang').onclick = () => {
    const to = ar() ? 'en' : 'ar', p = passage();
    /* each language has its own address. The dashboard's preview has one, and mirrors the page in place */
    if (!('preview' in root.dataset)) {
      try { localStorage.setItem('bc-lang', to); p ? sessionStorage.setItem('bc-at', JSON.stringify(p)) : sessionStorage.removeItem('bc-at'); sessionStorage.setItem('bc-from', '-') } catch { }
      return location.replace(inLang(location.pathname, to) + location.search);
    }
    const swap = () => { window.LANG.set(to); title(); if (p) back(p); settle() };
    document.startViewTransition && !calm.on ? document.startViewTransition(swap).ready.catch(() => { }) : swap();
  };

  route(true);
  try { const p = JSON.parse(sessionStorage.getItem('bc-at')); sessionStorage.removeItem('bc-at'); if (p) document.fonts.ready.then(() => { back(p); settle() }) } catch { }
  return (u) => { by = 'link'; left = scrollY; history.pushState(null, '', u); route() };
}
