/* The pile of letters from clients. A name, an arrow or a swipe takes the top letter off, or brings one up from under it. */
export default function startLetters() {
  /* a long list of names scrolls inside itself: the name of the open letter stays in sight, and the page does not move */
  const follow = box => { const u = box.querySelector('.turn .many'), b = u?.querySelector('[aria-current]'); if (!b?.offsetParent) return; const a = u.getBoundingClientRect(), r = b.getBoundingClientRect(), d = r.top < a.top ? r.top - a.top : r.bottom > a.bottom - 40 ? r.bottom - a.bottom + 40 : 0; if (d) u.scrollBy({ top: d, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) };
  const go = (box, to) => {
    const L = [...box.querySelectorAll('.pile>li')], n = L.length, now = L.findIndex(l => l.dataset.p === '0'), i = (to(now) + n) % n; if (i === now || n < 2) return;
    /* one step back brings the last letter up; everything else sends the top one under the pile */
    const back = n > 2 && i === (now - 1 + n) % n;
    L.forEach((l, k) => { l.classList.remove('off', 'up2'); l.dataset.p = (k - i + n) % n; l.inert = k !== i });
    void box.offsetWidth; L[back ? i : now].classList.add(back ? 'up2' : 'off');
    box.querySelectorAll('.turn li button').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); follow(box); box.querySelector('.arrows b').textContent = i + 1;
  };
  document.addEventListener('click', e => { const b = e.target.closest?.('.turn button'); if (b) go(b.closest('.letters'), b.dataset.i ? () => +b.dataset.i : now => now + +b.dataset.to) });
  let from = null;
  document.addEventListener('touchstart', e => { const box = e.touches.length === 1 && e.target.closest?.('.pile'); from = box ? [box.closest('.letters'), e.touches[0].clientX, e.touches[0].clientY] : null }, { passive: true });
  document.addEventListener('touchend', e => { if (!from) return; const [box, x, y] = from, dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; from = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) go(box, now => now + ((dx < 0) === (document.documentElement.dir !== 'rtl') ? 1 : -1)) }, { passive: true });
}
