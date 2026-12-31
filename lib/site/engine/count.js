/* Counts visits for the dashboard: which pages, from where, and what was done on them. No cookies, and nothing that says who it is
   (backend/src/visits.service.ts). Whatever is added here is written on the privacy page first. */
import { bare } from '../lang';
import { ar } from './base';

export default function startCount() {
  let from = document.referrer, turned = false;
  /* The team is not counted: a browser that opened the dashboard remembers it (preview.js). */
  try {
    if (navigator.webdriver || localStorage.getItem('bc-team')) return;
    /* An English address sends an Arabic reader on to the Arabic page, and the page before is kept here (root.tsx). '-' is the language button: the same visit. */
    const kept = sessionStorage.getItem('bc-from');
    if (kept != null) { sessionStorage.removeItem('bc-from'); turned = kept === '-'; from = kept }
  } catch { }
  try { if (new URL(from).host === location.host) from = '' } catch { from = '' }

  const q = new URLSearchParams(location.search), tag = (q.get('utm_source') || (!from && q.has('fbclid') ? 'facebook' : '')).slice(0, 60);
  let page = '', since = 0, spent = 0, first = true;
  const did = new Set();
  const send = (k, more) => { try { navigator.sendBeacon('/api/count', JSON.stringify({ k, p: page, lang: ar() ? 'ar' : 'en', ...more })) } catch { } };
  const act = (a) => { if (!a || !page || did.has(a + page)) return; did.add(a + page); send('act', { a }) };

  /* seconds with the page on the screen */
  const rest = () => { if (since) spent += Date.now() - since; since = 0 };
  const leave = () => { rest(); const n = Math.min(1800, Math.round(spent / 1000)); if (page && n > 0) { send('stay', { n }); spent = 0 } };
  addEventListener('visibilitychange', () => { document.hidden ? leave() : (since = Date.now()) });
  addEventListener('pagehide', leave);

  addEventListener('bc:page', () => {
    const to = bare(location.pathname).replace(/(.)\/$/, '$1');
    if (to === page) return;
    leave();
    page = to; spent = 0; since = document.hidden ? 0 : Date.now();
    if (!(first && turned)) send('view', first ? { ...(from && { from: from.slice(0, 2000) }), ...(tag && { tag }) } : {});
    first = false;
  });
  addEventListener('bc:chat', () => act('chat'));
  addEventListener('bc:lead', () => act('lead'));
  addEventListener('input', (e) => { if (e.target.closest?.('#contact')) act('form') }, true);
  addEventListener('click', (e) => {
    const h = e.target.closest?.('a[href]')?.href ?? '';
    if (h.startsWith('mailto:')) act('mail');
    else if (h.startsWith('https://wa.me/')) act('whatsapp');
    else if (/^https?:/.test(h) && new URL(h).host !== location.host) act(page.startsWith('/work/') && e.target.closest('#case') ? 'live' : /(^|\.)(facebook|linkedin|instagram|tiktok)\.com$/.test(new URL(h).hostname) ? 'social' : '');
  }, true);
}
