/* The two drawings beside the app in the first scene: a page is built piece by piece, stands, and clears for the next one.
   Transitions do the drawing, so nothing runs while a page stands, while the scene is away, or in a hidden tab. */
import { $, $$, calm } from './base';

const STAND = 7600;

export default function startBuild() {
  if (!$('.wf')) return;
  let n = 0, t = 0;
  const away = () => document.hidden || document.documentElement.classList.contains('past') || !$('.wf')?.getClientRects().length;
  const show = () => { for (const w of $$('.wf')) $$('.pg0', w).forEach((p, i) => p.classList.toggle('on', i === n)) };
  const next = () => { t = setTimeout(next, STAND); if (calm.on || away()) return; n = 1 - n; show() };
  /* the page itself comes first: the drawing starts once everything has loaded */
  const begin = () => setTimeout(() => { show(); clearTimeout(t); t = setTimeout(next, STAND) }, 250);
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
  document.addEventListener('visibilitychange', () => { clearTimeout(t); if (!document.hidden) t = setTimeout(next, STAND) });
}
