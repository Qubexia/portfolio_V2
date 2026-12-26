/* Small tools every part uses. */
import { inLang } from '../lang';
import { arabicAddress } from '../shell';
export const root = document.documentElement;
export const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const ar = () => root.lang === 'ar';
/** The address of a page in the language of this document. */
export const here = (u) => inLang(u, arabicAddress() ? 'ar' : 'en');
export const two = ([e, a]) => `<span class="e">${e}</span><span class="a">${a}</span>`;
/** Names from the dashboard are escaped for HTML; titles and plain text need them as written. */
export const plain = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

/** No motion: the visitor's own setting, or the dashboard's. The style sheet knows only the first, so its rules are switched by hand for the second. */
export const calm = { on: matchMedia('(prefers-reduced-motion:reduce)').matches };
export function still() {
  if (calm.on) return;
  calm.on = true;
  const walk = (rules) => { for (const r of rules) { if (r.media && /reduced-motion/.test(r.media.mediaText)) r.media.mediaText = /no-preference/.test(r.media.mediaText) ? 'not all' : 'all'; if (r.cssRules) walk(r.cssRules) } };
  for (const s of document.styleSheets) try { walk(s.cssRules) } catch { }
}
/** Runs when the language changes, and once the fonts are in: both move the words. */
export const onWords = (fn) => { addEventListener('bc:lang', fn); document.fonts?.ready.then(fn) };
export const passive = { passive: true };
