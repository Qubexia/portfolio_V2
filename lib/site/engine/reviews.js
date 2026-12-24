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
  /* by distance: a card may read the other way than the page, and its own start is then the wrong edge */
  const turn = (d) => rv.scrollTo({ left: Math.max(0, Math.min(rv.children.length - 1, at() + d)) * step(), behavior: calm.on ? 'auto' : 'smooth' });
  for (const b of $$('.arr button')) b.onclick = () => turn(+b.dataset.d);
  rv.addEventListener('scroll', () => { $('#rn').textContent = at() + 1 }, passive);
  rv.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); turn(ar() ? -d : d) } });

  /* a long review folds, so one of them does not stretch the whole row. Opened, it grows alone: the others keep their height */
  const fold = () => { if (!rv.clientHeight || rv.dataset.f) return; rv.dataset.f = 1; for (const q of $$('blockquote', rv)) {
    q.classList.add('cl'); if (q.scrollHeight < q.clientHeight + 4) { q.classList.remove('cl'); continue }
    const b = document.createElement('button'); b.type = 'button'; const say = () => { b.innerHTML = q.classList.contains('cl') ? two(['Read all of it', 'اقرأه كاملًا']) : two(['Show less', 'اعرض أقل']) }; say(); b.setAttribute('aria-expanded', 'false');
    b.onclick = () => { if (!rv.classList.contains('free')) { rv.style.setProperty('--h', b.parentNode.offsetHeight + 'px'); rv.classList.add('free') }
      const shut = q.classList.toggle('cl'); b.setAttribute('aria-expanded', String(!shut)); say(); if (![...$$('[aria-expanded=true]', rv)].length) rv.classList.remove('free') }; q.after(b);
  } };
  document.fonts.ready.then(() => { fold(); addEventListener('bc:page', fold) });
}
