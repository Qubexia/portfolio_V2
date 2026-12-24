/* What clients said, side by side: a native scroller with two buttons. */
import { $, $$, ar, calm, passive, two } from './base';

export default function startReviews() {
  const rv = $('#rv');
  if (!rv) return;
  /* a review straightens up as it slides into view */
  const near = new IntersectionObserver((E) => { for (const e of E) e.target.classList.toggle('in', e.intersectionRatio > .3) }, { threshold: [0, .31] });
  for (const c of $$('li', rv)) near.observe(c);
  if (rv.children.length < 2) return;
  const step = () => rv.children[1].offsetLeft - rv.children[0].offsetLeft, at = () => Math.round(Math.abs(rv.scrollLeft / step()));
  const turn = (d) => rv.children[Math.max(0, Math.min(rv.children.length - 1, at() + d))].scrollIntoView({ behavior: calm.on ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
  for (const b of $$('.arr button')) b.onclick = () => turn(+b.dataset.d);
  rv.addEventListener('scroll', () => { $('#rn').textContent = at() + 1 }, passive);
  rv.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); turn(ar() ? -d : d) } });

  /* a long review folds, so one of them does not stretch the whole row */
  const fold = () => { if (!rv.clientHeight || rv.dataset.f) return; rv.dataset.f = 1; for (const q of $$('blockquote', rv)) {
    q.classList.add('cl'); if (q.scrollHeight < q.clientHeight + 4) { q.classList.remove('cl'); continue }
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = two(['Read all of it', 'اقرأه كاملًا']);
    b.onclick = () => { q.classList.remove('cl'); b.hidden = true }; q.after(b);
  } };
  document.fonts.ready.then(() => { fold(); addEventListener('bc:page', fold) });
}
