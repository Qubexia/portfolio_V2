/* The one quiet movement of the first scene: thin threads come in from both edges and gather behind the app, and one of them carries a dot to it.
   Drawn on a canvas about 30 times a second, and only while the scene is on screen. */
import { $, onWords, passive, root } from './base';

const EVERY = 38, N = 14;

export default function startThreads() {
  let cv = null, g, geo = null, stale = true, last = 0, frame = 0, rest = 0, clock = 0;

  /* The places are read with the page at its top, where the phones and the words stand still. */
  const measure = () => {
    const pin = cv.parentElement, W = pin.clientWidth, small = W < 761, act = $('.hx .act', pin), dv = $('.bc-reel', pin);
    if (!W || !act || !dv) return;
    const app = dv.getBoundingClientRect().top - pin.getBoundingClientRect().top, y0 = app + (small ? 55 : 95), H = small ? Math.min(pin.clientHeight, app + 110) : pin.clientHeight, D = Math.min(devicePixelRatio, 2);
    cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    g = cv.getContext('2d'); g.setTransform(D, 0, 0, D, 0, 0); g.lineJoin = 'round';
    const ink = g.createLinearGradient(0, 0, W, 0);
    for (const [at, a] of [[0, .18], [.3, .12], [.5, .1], [.7, .22], [1, .3]]) ink.addColorStop(at, `rgba(21,24,27,${a})`);
    geo = { W, H, c: W / 2, y0, ink, hot: getComputedStyle(root).getPropertyValue('--accent').trim() || '#b5452f', small, one: small ? 2 : 7, step: small ? 14 : 26, pow: small ? 1.35 : 2.5, top: small ? act.offsetTop + act.offsetParent.offsetTop + act.offsetHeight + 16 : 70, low: pin.clientHeight + (small ? 40 : 90) };
    stale = false;
  };

  /* How high thread `i` runs on side `s`: u is 0 at the app and 1 at the edge. */
  const at = (i, u, s, T) => {
    const { y0, top, low, pow, small } = geo, k = i / (N - 1), sway = T * .349;
    return y0 + (k - .5) * 26 + (top + (low - top) * k - y0) * u ** pow + Math.sin(sway + i * .3 + u * 3.4 + (s > 0 ? 1.7 : 0)) * (small ? 7 : 17) * u + Math.sin(u * 5 - sway - i * .52) * (small ? 4 : 9) * u;
  };
  const trace = (i, s, T) => {
    const { c, step } = geo;
    for (let x = 0; x < c + step; x += step) { const y = at(i, x / c, s, T); x ? g.lineTo(c + s * x, y) : g.moveTo(c, y) }
  };
  const draw = (T) => {
    const { W, H, c, ink, hot, one, small } = geo;
    g.clearRect(0, 0, W, H);
    g.beginPath();
    for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
      /* on a phone the lower ones would run behind the screens */
      if (small && at(i, 1, s, T) > H + 30) break;
      if (s > 0 || i !== one) trace(i, s, T);
    }
    g.lineWidth = 1; g.strokeStyle = ink; g.stroke();
    g.beginPath(); trace(one, -1, T); g.lineWidth = 1.5; g.strokeStyle = hot; g.stroke();
    const p = (T % 9) / 7.5;
    if (p >= 1) return;
    const u = 1 - p * p * (3 - 2 * p);
    g.globalAlpha = Math.min(1, p * 8, (1 - p) * 8); g.fillStyle = hot; g.beginPath(); g.arc(c - u * c, at(one, u, -1, T), small ? 3 : 4.5, 0, 7); g.fill(); g.globalAlpha = 1;
  };

  const tick = (now) => {
    frame = 0;
    if ($('.thr') !== cv) { cv = $('.thr'); geo = null; stale = true }
    if (document.hidden || scrollY > innerHeight * .8 || !cv?.getClientRects().length) return;
    if (stale && scrollY < 3) measure();
    if (!geo) return;
    clock += Math.min(now - last, 60) / 1000; last = now;
    draw(clock); cv.classList.add('on');
    clearTimeout(rest); rest = setTimeout(wake, EVERY - 10);
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick) };
  const again = () => { stale = true; wake() };

  /* the page itself comes first */
  const begin = () => setTimeout(() => {
    wake(); onWords(again);
    addEventListener('scroll', () => { if (!rest || performance.now() - last > 200) wake() }, passive); document.addEventListener('visibilitychange', wake);
    let w = innerWidth, h = $('.thr')?.parentElement.clientHeight;
    addEventListener('resize', () => { const H = $('.thr')?.parentElement.clientHeight; if (innerWidth !== w || H !== h) { w = innerWidth; h = H; again() } });
  }, 250);
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
}
