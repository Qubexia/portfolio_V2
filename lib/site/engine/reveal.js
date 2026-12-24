/* What happens once, when a part comes into view: headlines rise line by line, blocks settle, numbers count up, a service card plays. */
import { $, $$, ar, calm } from './base';

/* whole lines only: Arabic letters are joined. The plain text is put back after */
function lines(h) {
  const el = $(ar() ? ':scope>.a' : ':scope>.e', h);
  if (!el || el.children.length) return h.classList.remove('wait');
  const text = el.textContent, words = text.split(' ');
  el.replaceChildren(...words.flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; return i ? [' ', s] : [s] }));
  const rows = []; let top = null;
  for (const s of el.children) { const y = s.offsetTop; if (top === null || Math.abs(y - top) > 6) { rows.push([]); top = y } rows.at(-1).push(s.textContent) }
  el.replaceChildren(...rows.map((r, n) => { const o = document.createElement('span'), i = document.createElement('span'); o.className = 'ln'; o.style.setProperty('--n', n); i.textContent = r.join(' '); o.append(i); return o }));
  h.classList.remove('wait');
  setTimeout(() => { if ($('.ln', el)) el.textContent = text }, 1100 + rows.length * 70);
}
const seen = new IntersectionObserver((E) => { for (const e of E) if (e.isIntersecting) { seen.unobserve(e.target); e.target.classList.add('on'); if (e.target.matches('.l')) lines(e.target) } }, { rootMargin: '0px 0px -12% 0px' });
const live = new IntersectionObserver((E) => { for (const e of E) { e.target.classList.toggle('now', e.isIntersecting); if (e.isIntersecting) e.target.classList.add('on') } }, { threshold: .3 });
const count = (num) => new IntersectionObserver((E, o) => {
  if (!E[0].isIntersecting || calm.on) return;
  o.disconnect();
  const to = +num.dataset.to, t0 = performance.now();
  (function f(t) { const k = Math.max(0, Math.min(1, (t - t0) / 1100)); num.textContent = Math.max(Math.min(1, to), Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(f) })(t0);
}).observe(num);

export function watch(box) {
  for (const c of $$('.cd', box)) live.observe(c);
  if (calm.on) return $$('.r,.tm,.logo.big', box).forEach((x) => x.classList.add('on'));
  for (const h of $$('.l', box)) { h.classList.add('wait'); seen.observe(h) }
  for (const x of $$('.r,.tm,.logo.big', box)) seen.observe(x);
  $$('b[data-to],sup[data-to]', box).forEach(count);
}
