/* A few projects stand for all of them. A column is a project, a block is a week. The scroll climbs from the shortest to the longest; pointing, tabbing or a finger picks one. */
import { src } from '../parts';
import { $, $$, ar, calm, onWords, passive, root } from './base';

export default function startSkyline(data) {
  const pv = $('#pv'), sec = $('#proof'), pinned = $('.pin', sec), ix = $('#ix'), cols = $$('li', ix), stm = $('.stm'), snm = $('.snm'), go1 = $('#sgo'); let cur = -1, due = 0, held = 0, took = 0;
  if (!cols.length) return;
  const fine = matchMedia('(pointer:fine)').matches, STEP = fine ? 110 : 190;
  /* on a phone the picture starts under the buttons, wherever the words end */
  const sit = () => { const b = $('.sac'); pv.style.setProperty('--pt', b.offsetTop + b.offsetHeight + 16 + 'px') }; addEventListener('resize', sit); onWords(sit);
  /* the columns are one drawing, repainted only when a step is taken; the picture is cut along their tops, so it stands behind them on any ground */
  const skc = $('.skc'), sx = skc.getContext('2d'), lay = $$('.sbg', sec), tone = cols.map((l) => l.style.getPropertyValue('--c')); const weeks = (i) => +cols.at(i).style.getPropertyValue('--n'), ink = getComputedStyle(root).getPropertyValue('--ink').trim(); let flip = 0, G = null, rise = calm.on ? 1e4 : -1;
  const plot = () => {
    const H = cols.at(-1).offsetHeight, w = pinned.clientWidth, T = pinned.offsetHeight, q = Math.min(devicePixelRatio || 1, 2); if (!H) return;
    const off = ix.offsetLeft; G = { w, H, T, q, wk: Math.max(3, Math.round(cols.at(-1).offsetHeight === cols[0].offsetHeight ? H / weeks(-1) : (H - cols[0].offsetHeight) / (weeks(-1) - weeks(0)))), c: cols.map((l) => [l.offsetLeft + off, l.offsetWidth, l.offsetHeight]) };
    skc.width = w * q; skc.height = H * q; skc.style.height = H + 'px';
    const px = pv.offsetLeft, S = [...G.c].sort((a, b) => a[0] - b[0]), g = 5, P = [[-w, -T]];
    S.forEach(([x, cw, ch], i) => { const y = T - ch - g, L = S[i - 1], R = S[i + 1]; P.push([x - px - (!L ? w : ch > L[2] ? g : 0), y], [x + cw - px + (!R ? w : ch > R[2] ? g : R[0] - x - cw - (ch < R[2] ? g : 0)), y]) });
    P.push([2 * w, -T]); pv.style.clipPath = `polygon(${P.map((p) => p.map((v) => Math.round(v) + 'px').join(' ')).join(',')})`; paint() };
  const paint = () => { if (!G) return; const { w, H, q, wk, c } = G; sx.setTransform(q, 0, 0, q, 0, 0); sx.clearRect(0, 0, w, H);
    for (let i = 0; i < c.length; i++) { const k = rise < 0 ? 0 : Math.min(1, Math.max(0, (rise - i * 22) / 850)), dy = (1 - k) ** 3 * (c[i][2] + 4); if (!k) continue; sx.fillStyle = i < cur ? tone[i] : i === cur ? ink : ink + '24'; const [x, cw, ch] = c[i], top = H - ch + dy; sx.beginPath(); const c1 = Math.min(12, cw / 5, ch / 2); sx.roundRect ? sx.roundRect(x, top, cw, ch + 20, [c1, c1, 0, 0]) : sx.rect(x, top, cw, ch + 20); sx.fill();
      /* the weeks are fine cuts, so a wide column stays calm to look at */
      sx.globalCompositeOperation = 'destination-out'; sx.fillStyle = '#0006'; sx.beginPath(); for (let y = H - wk + dy; y > top + 2; y -= wk) sx.rect(x, y, cw, 1); sx.fill(); sx.globalCompositeOperation = 'source-over' } };
  addEventListener('resize', plot); onWords(() => requestAnimationFrame(plot));
  const grow = () => { if (rise >= 0) return; const t0 = performance.now(); let odd = 0; (function f(t) { rise = Math.max(0, t - t0); if (fine || (odd ^= 1) || rise >= 1500) paint(); if (rise < 1500) requestAnimationFrame(f) })(t0) };
  const picture = (f) => src(data, f, 420).replace(/&amp;/g, '&');
  const load = (n) => { const v = cols[n]?.dataset.v; if (v && !cols[n].im) { cols[n].im = new Image(); cols[n].im.src = picture(v) } };
  const pick = (n) => { if (n === cur || !cols[n]) return; const up = n > cur, first = cur < 0, li = cols[n], a = $('a', li); cur = n;
    cols.forEach((x, i) => { x.classList.toggle('past', i < n); x.classList.toggle('cur', i === n) }); paint();
    if (lay[flip].dataset.g !== li.dataset.g) { flip ^= 1; lay[flip].style.backgroundColor = lay[flip].dataset.g = li.dataset.g; lay[flip].classList.add('on'); lay[flip ^ 1].classList.remove('on') }
    const s = document.createElement('span'); s.innerHTML = $('.tm0', li).innerHTML; const old = [...stm.children];
    if (first || calm.on) stm.replaceChildren(s); else { s.style.transform = `translateY(${up ? 105 : -105}%)`; stm.append(s); s.offsetWidth; s.style.transform = ''; for (const o of old) { o.style.transform = `translateY(${up ? -105 : 105}%)`; setTimeout(() => o.remove(), 520) } }
    snm.innerHTML = `<b>${$('.n0', li).innerHTML}</b><span>${$('.t0', li).innerHTML}</span>`; if (!first) { snm.classList.remove('go'); snm.offsetWidth; snm.classList.add('go') } else sit();
    go1.href = a.getAttribute('href');
    const d = document.createElement('div'), v = li.dataset.v; load(n);
    if (v) { const im = li.im.cloneNode(); im.alt = ''; im.dataset.shot = a.pathname.split('/').pop(); d.className = 'w' in li.dataset ? 'swd' : 'sph'; d.append(im) } else { d.className = 'stx'; d.innerHTML = $('.d0', li).innerHTML }
    const put = () => { if (cur !== n) return; for (const o of [...pv.children]) { o.classList.add('out'); $('img', o)?.removeAttribute('data-shot'); setTimeout(() => o.remove(), calm.on ? 0 : 440) } if (!first) d.classList.add('in0'); pv.append(d); d.offsetWidth; d.classList.remove('in0') };
    v ? li.im.decode().catch(() => {}).then(put) : put(); load(n + 1); load(n + 2); load(n - 1) };
  const climb = () => { due = 0; if (!G || pinned.offsetHeight !== G.T || pinned.clientWidth !== G.w) plot(); const r = sec.getBoundingClientRect(), H = innerHeight, room = r.height - pinned.offsetHeight; if (!r.height || r.top > H * 1.5 || r.bottom < -H) return; if (room < H * .5) return cur < 0 && pick(cols.length - 1); if (Date.now() < held) return;
    const n = Math.max(0, Math.min(cols.length - 1, Math.floor((-r.top / room - .02) / .95 * cols.length))); if (n === cur) return;
    /* a quick flick passes many columns: it shows some on the way and always the one it stops at */
    const t = performance.now(), left = took + STEP - t; if (cur >= 0 && left > 0) { due = 1; setTimeout(climb, left); return } took = t; pick(n) };
  const look = () => { if (!due) due = requestAnimationFrame(climb) }; addEventListener('scroll', () => { held = 0; look() }, passive); addEventListener('resize', look); look();
  const under = (e) => { const b = ix.getBoundingClientRect(), k = (e.clientX - b.left) / b.width; return Math.max(0, Math.min(cols.length - 1, Math.floor((ar() ? 1 - k : k) * cols.length))) };
  ix.addEventListener('pointermove', (e) => { if (e.movementX || e.movementY) { held = Date.now() + 400; pick(under(e)) } }); ix.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') pick(under(e)) }); ix.addEventListener('focusin', (e) => pick(cols.indexOf(e.target.closest('li'))));
  new IntersectionObserver((E, o) => { if (E[0].isIntersecting) { o.disconnect(); if (!G) plot(); grow() } }, { rootMargin: '0px 0px -8% 0px' }).observe($('.sg', sec));
}
