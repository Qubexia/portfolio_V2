/* The projects page: choosing a field slides the cards to their new places. */
import { $, $$, calm, two } from './base';
import { again } from './scroll';

export default function startWall(page) {
  const cards = $$('.pc', page), chips = $$('.chips button', page), bar = $('.fbar', page);
  let field = 'all';
  const choose = (f) => {
    const was = new Map(cards.filter((x) => !x.hidden).map((x) => [x, x.getBoundingClientRect()]));
    field = f;
    for (const b of chips) b.setAttribute('aria-pressed', b.dataset.f === f);
    for (const x of cards) x.hidden = f !== 'all' && x.dataset.c !== f;
    cards.filter(x => !x.hidden).forEach((x,i,visible) => { x.dataset.slot = String(i === visible.length - 1 && [1, 3].includes(i % 5) ? 0 : i % 5) });
    again();
    const n = cards.filter((x) => !x.hidden).length;
    $('#pst').innerHTML = two([`${n} projects`, `${n} من المشاريع`]);
    if (bar.nextElementSibling.getBoundingClientRect().top < 0) scrollTo({ top: scrollY + bar.nextElementSibling.getBoundingClientRect().top - 150, behavior: 'instant' });
    if (calm.on) return;
    cards.filter((x) => !x.hidden).map((x) => [x, x.getBoundingClientRect(), was.get(x)]).forEach(([x, b, a], i) => {
      if (b.top > innerHeight * 1.3) return;
      const from = a && a.top < innerHeight * 1.5 && a.bottom > -200 ? [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }] : [{ transform: 'translateY(70px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }];
      x.animate(from, { duration: 620, delay: a ? 0 : Math.min(i, 8) * 35, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
    });
  };
  for (const b of chips) b.onclick = () => { if (b.dataset.f === field) return; choose(b.dataset.f); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.on ? 'auto' : 'smooth' }) };
}
