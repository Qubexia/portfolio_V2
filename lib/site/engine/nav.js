export default function startNav() {
{
  /* navigation: capsule on scroll, brush mark under the current or hovered link, paper sheet on small screens */
  const bar = document.getElementById('bar'), links = document.getElementById('links'), L = [...links.querySelectorAll('a')], mark = document.getElementById('mark'), sheet = document.getElementById('sheet'), burger = document.getElementById('burger'), main = document.querySelector('main');
  /* the section or page a link of the bar stands for */
  const key = a => a.pathname === '/projects' ? 'projects' : a.hash.slice(1);
  let here = null, over = null;
  const paint = () => { const a = over || here; if (!a) return mark.style.setProperty('--o', 0); const pad = parseFloat(getComputedStyle(a).paddingLeft), fresh = +mark.style.getPropertyValue('--o') === 0; if (fresh) mark.style.transition = 'opacity .35s'; mark.style.setProperty('--x', a.offsetLeft + pad - 3 + 'px'); mark.style.setProperty('--w', (a.offsetWidth - pad * 2 + 6) / 100); mark.style.setProperty('--o', 1); if (fresh) { mark.offsetWidth; mark.style.transition = '' } };
  const secs = [...document.querySelectorAll('#home>section')].filter(s => !s.hidden && !['top', 'works'].includes(s.id));
  const read = () => { let id = document.getElementById('home').hidden ? document.documentElement.dataset.page === 'serv' ? 'services' : 'projects' : ''; if (!id) for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * .5) id = s.id; bar.classList.toggle('small', scrollY > 40); bar.classList.toggle('end', id === 'contact');
    const now = L.find(a => key(a) === id) || null; if (now !== here) { here = now; paint() } for (const a of [...L, ...sheet.querySelectorAll('li a')]) key(a) === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') };
  let tick = 0; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; read() }) }, { passive: true });
  for (const a of L) { a.addEventListener('pointerenter', () => { over = a; paint() }); a.addEventListener('focus', () => { over = a; paint() }); a.addEventListener('blur', () => { over = null; paint() }) }
  links.addEventListener('pointerleave', () => { over = null; paint() });
  const open = o => { sheet.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', document.documentElement.lang === 'ar' ? o ? 'أغلق القائمة' : 'القائمة' : o ? 'Close menu' : 'Menu'); main.inert = o; document.documentElement.style.overflow = o ? 'hidden' : '' };
  burger.onclick = () => open(!sheet.classList.contains('open'));
  sheet.addEventListener('click', e => { if (e.target.closest('li a')) open(false) });
  addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('open')) { open(false); burger.focus() } });
  matchMedia('(min-width:861px)').addEventListener('change', e => { if (e.matches) open(false) });
  addEventListener('resize', () => { read(); paint() }); document.fonts?.ready.then(paint); document.fonts?.addEventListener?.('loadingdone', () => dispatchEvent(new Event('resize'))); read(); paint();
}
}
