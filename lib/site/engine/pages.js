/* Moving between the pages, and the language switch. One document holds every page, so a project opens out of its own picture. */
import { bilingual } from '../overlay';
import { caseHtml, serviceHtml } from '../pages';
import { isWide, name, pic, pictures } from '../parts';
import { fill } from '../shell';
import { $, $$, ar, calm, passive, plain, root } from './base';
import { watch } from './reveal';
import { again } from './scroll';
import startWall from './wall';

/** `ready` puts the home page in place when the visitor came in through another page. Returns a function that opens an address. */
export default function startPages(data, ready) {
  const main = $('main'), home = $('#home'), proj = $('#proj'), box = $('#case'), kept = {};
  const boxOf = (p) => ({ home, proj })[p.k] ?? box, same = (a, b) => a.k === b.k && a.c === b.c, one = (p) => p.k === 'case' || p.k === 'serv';
  /* four kinds of page: the agency, its projects, one project, one service */
  const page = (u) => {
    const [, kind, slug] = u.pathname.replace(/\/$/, '').split('/');
    if (!kind) return { k: 'home' };
    if (kind === 'projects' && !slug) return { k: 'proj' };
    const c = (kind === 'work' ? data.cases : kind === 'services' ? data.services : []).find((x) => x.s === slug);
    return c ? { k: kind === 'work' ? 'case' : 'serv', c, name: kind === 'work' ? name(c) : c.n } : null;
  };
  const jump = (y) => scrollTo({ top: y, behavior: 'instant' });
  let at = { k: '' }, by = '', left = null, turn = 0, wall = false;
  try { history.scrollRestoration = 'manual' } catch { }

  const title = () => {
    const i = ar() ? 1 : 0, n = at.name && plain(at.name[i]);
    document.title = at.k === 'case' ? (i ? `${n}، من مشاريع BLACKCODE` : `${n}, a BLACKCODE project`) : at.k === 'serv' ? `${n}${i ? '، ' : ', '}BLACKCODE` : at.k === 'proj' ? (i ? 'مشاريع BLACKCODE' : 'BLACKCODE projects') : data.o.seo?.title?.[i] || (i ? 'BLACKCODE، وكالة برمجيات' : 'BLACKCODE, a software agency');
  };
  /** Puts the page in place. The first one came from the server and is only brought to life. */
  function draw(p) {
    if (p.k === 'home') return ready();
    if (p.k === 'proj') { if (wall) return; if (fill(data, 'proj')) window.LANG.fill(proj); wall = true; startWall(proj); return watch(proj) }
    if (box.dataset.s !== p.k + p.c.s) { if (box.dataset.s || !box.childElementCount) { box.innerHTML = bilingual(p.k === 'case' ? caseHtml(data, p.c) : serviceHtml(data, p.c)); window.LANG.fill(box) } box.dataset.s = p.k + p.c.s; watch(box) }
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
    e.preventDefault(); by = a.hasAttribute('data-back') ? 'back' : 'link'; left = scrollY; history.pushState(null, '', a.href); route();
  }, true);
  addEventListener('popstate', () => route());
  addEventListener('pointerover', (e) => { const a = e.target.closest?.('a[href^="/work/"]'), p = a && page(a); if (p?.k === 'case') big(p.c) }, passive);

  /* the other language: the page mirrors, and stays on the passage being read */
  $('#lang').onclick = () => {
    const swap = () => {
      const S = $$(':scope>section,:scope>.cz>*,:scope>.fwr', boxOf(at)), mid = innerHeight / 2, s = scrollY < 40 ? null : S.findLast((x) => x.getBoundingClientRect().top <= mid), r = s?.getBoundingClientRect(), f = r && (mid - r.top) / r.height;
      window.LANG.set(ar() ? 'en' : 'ar'); title();
      if (s) { const n = s.getBoundingClientRect(); jump(n.top + scrollY + n.height * f - mid) }
      settle();
    };
    document.startViewTransition && !calm.on ? document.startViewTransition(swap).ready.catch(() => { }) : swap();
  };

  route(true);
  return (u) => { by = 'link'; left = scrollY; history.pushState(null, '', u); route() };
}
