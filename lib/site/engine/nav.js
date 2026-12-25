/* The bar floats. Reading down it folds to the logo and the name of the section; going up, or pointing at it, opens it.
   On small screens the same names sit in the dock at the thumb, which grows into the menu. */
import { $, $$, ar, calm, onWords, passive, root, two } from './base';

export default function startNav() {
  const bar = $('#bar'), hl = $('.hl'), LK = $$('#links a'), SH = $$('#sheet a'), HERE = $$('.here'), body = document.body, burger = $('#burger');
  const key = (a) => a.getAttribute('href').replace(/^\/#?/, ''), words = (a) => [$('.e', a).textContent, $('.a', a).textContent];
  const NAME = { top: ['Home', 'الرئيسية'], contact: ['Your project', 'مشروعك'], proof: ['Our work', 'أعمالنا'], process: ['How we work', 'طريقة العمل'] };
  let last = scrollY, now = null, spy = 0, page = { k: 'home' };
  const place = () => { const a = $('#links .at'); hl.style.opacity = a ? 1 : 0; if (a) { hl.style.width = a.offsetWidth + 'px'; const w = a.parentElement.clientWidth; hl.style.transform = `translateX(${ar() ? a.offsetLeft + a.offsetWidth - w : a.offsetLeft}px)` } };
  /* `id` is the link that is lit, `name` what the folded bar says */
  const mark = (id, name) => {
    const k = id + '|' + name; if (k === now) return; now = k;
    for (const x of HERE) x.innerHTML = `<span>${two(name)}</span>`;
    for (const a of [...LK, ...SH]) { const on = key(a) === id; a.classList.toggle('at', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') }
    place();
  };
  /* which section is in front: the last one whose top has passed the middle of the screen */
  const where = () => {
    spy = 0;
    const link = (id) => { const a = LK.find((a) => key(a) === id); return a ? words(a) : NAME[id] ?? NAME.top };
    if (page.k !== 'home') return mark(page.k === 'serv' ? 'services' : 'projects', page.k === 'proj' ? link('projects') : page.name);
    let id = 'top';
    for (const s of $$('#home>section[id]')) if (s.id !== 'faq' && !s.hidden && s.getBoundingClientRect().top < innerHeight * .45) id = s.id;
    mark(id, link(id));
  };
  const soon = () => { if (!spy) spy = requestAnimationFrame(where) };
  addEventListener('scroll', () => { soon(); const y = scrollY; root.classList.toggle('past', y > innerHeight); if (Math.abs(y - last) < 6) return; const down = y > last && y > 160; bar.classList.toggle('sm', down); root.classList.toggle('dn', down); last = y }, passive);
  addEventListener('resize', () => { soon(); place() });
  onWords(place);

  const menu = (on) => { body.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); $('#sheet').inert = !on };
  menu(false);
  burger.onclick = () => menu(!body.classList.contains('open'));
  $('#veil').onclick = () => menu(false);
  $('#sheet').addEventListener('click', (e) => { if (e.target.closest('a')) menu(false) });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && body.classList.contains('open')) { menu(false); burger.focus() } });
  /** A page was opened: the bar is whole again and names it. */
  window.NAV = { to(p) { page = p; menu(false); bar.classList.remove('sm'); root.classList.remove('dn'); last = scrollY; where() }, rest() { last = scrollY } };
}
