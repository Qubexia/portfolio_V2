/* The projects page: choosing a field slides the cards to their new places. */
import { $, $$, calm, two } from './base';
import { again } from './scroll';

export default function startWall(page) {
  const cards = $$('.pc', page), chips = $$('.chips button', page), box = $('.pg3', page), bar = $('.fbar', page);
  let field = 'all';
  /* narrow cards at the end grow, and the last card takes what is left, so there is never a hole in the last row */
  const fit = () => {
    const cols = getComputedStyle(box).gridTemplateColumns.split(' ').length, S = cards.filter((x) => !x.hidden);
    for (const x of cards) { x.classList.remove('gr'); x.style.gridColumn = '' }
    let left = (cols - (S.reduce((n, x) => n + (x.classList.contains('w2') ? 2 : 1), 0) % cols)) % cols;
    for (const x of S.filter((x) => !x.classList.contains('w2')).reverse()) { if (!left) break; x.classList.add('gr'); left-- }
    if (left && S.length) { const x = S.at(-1); x.style.gridColumn = `span ${Math.min(cols, left + (x.matches('.w2,.gr') ? 2 : 1))}` }
  };
  const choose = (f) => {
    const was = new Map(cards.filter((x) => !x.hidden).map((x) => [x, x.getBoundingClientRect()]));
    field = f;
    for (const b of chips) b.setAttribute('aria-pressed', b.dataset.f === f);
    for (const x of cards) x.hidden = f !== 'all' && x.dataset.c !== f;
    fit(); again();
    const n = cards.filter((x) => !x.hidden).length;
    $('#pst').innerHTML = two([`${n} projects`, `${n} من المشاريع`]);
    if (box.getBoundingClientRect().top < 0) scrollTo({ top: scrollY + bar.nextElementSibling.getBoundingClientRect().top - 150, behavior: 'instant' });
    if (calm.on) return;
    cards.filter((x) => !x.hidden).map((x) => [x, x.getBoundingClientRect(), was.get(x)]).forEach(([x, b, a], i) => {
      if (b.top > innerHeight * 1.3) return;
      const from = a && a.top < innerHeight * 1.5 && a.bottom > -200 ? [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }] : [{ transform: 'translateY(70px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }];
      x.animate(from, { duration: 620, delay: a ? 0 : Math.min(i, 8) * 35, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
    });
  };
  for (const b of chips) b.onclick = () => { if (b.dataset.f === field) return; choose(b.dataset.f); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.on ? 'auto' : 'smooth' }) };
  let w = 0;
  const size = () => { if (page.hidden || w === innerWidth) return; w = innerWidth; fit() };
  addEventListener('resize', size); addEventListener('bc:page', size); size();
}
