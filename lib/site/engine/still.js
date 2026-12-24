import { mix } from './mix';

/* The strokes on phones. Each one is a picture made once from the 3D stroke, put inside its .spot and moved by the browser
   together with the page. Nothing is drawn while the page rests or scrolls, so a phone keeps its memory and stays cool.

   A picture holds five grey layers, one under the other: the shine, the light on the ink, the light on its edge, how solid
   the ink is, and its shadow. The colour of the project is mixed in here. Size: width, height, then where its corner
   stands from the middle, measured in the units of the shapes in ink.js. */
const PIC = { arch: [554,612,-1.153,-1.299], bulb: [403,579,-0.793,-1.156], chain: [598,357,-1.255,-0.575], circle: [531,573,-1.102,-1.133], climb: [567,563,-1.245,-1.15], cloud: [570,416,-1.177,-0.752], cursor: [365,555,-0.667,-1.051], dash: [556,501,-1.163,-0.939], ease: [313,609,-0.527,-1.286], eight: [803,460,-1.718,-0.891], enso: [539,576,-1.133,-1.163], flower: [562,590,-1.211,-1.241], knot: [533,554,-1.122,-0.966], ledger: [550,469,-1.156,-0.864], line: [518,233,-1.051,-0.265], loop: [595,552,-1.119,-1.051], mring: [546,546,-1.16,-1.133], orbit: [538,520,-1.126,-1.027], phone: [365,590,-0.701,-1.16], pin: [444,601,-0.898,-1.204], pulse: [593,547,-1.231,-1.075], road: [510,651,-1.034,-1.432], roll: [427,612,-0.799,-1.289], shop: [554,549,-1.156,-1.065], silk: [303,615,-0.524,-1.293], spiral: [552,611,-1.051,-1.15], square: [495,554,-1.0,-1.065], steps: [545,586,-1.126,-1.248], sweep: [649,648,-1.497,-1.34], tangle: [509,565,-1.078,-1.133], thread: [660,458,-1.514,-0.864], throw: [573,475,-1.133,-0.905], triangle: [471,508,-0.973,-0.915], web: [554,505,-1.143,-0.963], whole: [548,601,-1.136,-1.18] };
const SAME = { lineR: 'line' };
const has = n => !!PIC[SAME[n] || n];

/* the mixing happens beside the page, so scrolling never waits for it. Where a browser cannot do that, it is done here */
let helper = null, turn = 0; const wait = new Map();
const plain = () => { helper = false; for (const [, no] of wait.values()) no(); wait.clear() };
function ask(job) {
  if (helper === null) { try { if (!self.OffscreenCanvas || !self.createImageBitmap) throw 0; new OffscreenCanvas(1, 1).getContext('2d').fillRect(0, 0, 1, 1); helper = new Worker(new URL('./mix.js', import.meta.url), { type: 'module' }); helper.onmessage = ({ data: { id, bmp } }) => { const w = wait.get(id); wait.delete(id); bmp ? w?.[0](bmp) : w?.[1]() }; helper.onerror = plain } catch { helper = false } }
  return new Promise((ok, no) => { if (!helper) return no(); wait.set(++turn, [ok, no]); helper.postMessage({ id: turn, ...job }) })
}
async function mixInk(cv, n, look) {
  const [w, h] = PIC[n], url = new URL(`/img/ink/${n}.webp`, location.href).href;
  let bmp = null; try { bmp = await ask({ url, w, h, look }) } catch { }
  cv.width = w; cv.height = h;
  if (bmp) { cv.getContext('2d').drawImage(bmp, 0, 0); bmp.close(); return }
  const im = new Image(); im.src = url; await im.decode(); const d = document.createElement('canvas'); d.width = w; d.height = h * 5; const g = d.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  cv.getContext('2d').putImageData(new ImageData(mix(g.getImageData(0, 0, w, h * 5).data, w, h, look), w, h), 0, 0); d.width = d.height = 0 }

/** Keeps one picture for every stroke of the page: painted when it comes near, let go when it is far. */
export default function stills() {
  let list = []; const of = new WeakMap(), queue = [];
  let busy = false;
  const work = async () => { if (busy) return; busy = true; while (queue.length) { const s = queue.shift(); if (!s.near || s.done) continue; s.done = true; try { await mixInk(s.cv, s.n, s.look); s.near ? s.cv.classList.add('ok') : free(s) } catch { s.done = false; s.near = false } await new Promise(r => setTimeout(r)) } busy = false };
  const free = s => { s.done = false; s.cv.classList.remove('ok'); s.cv.width = s.cv.height = 0 };
  const near = new IntersectionObserver(L => L.forEach(x => (of.get(x.target) || []).forEach(s => { s.near = x.isIntersecting; if (s.near) { if (!s.done) queue.push(s) } else if (s.done && s.cv.classList.contains('ok')) free(s) })) || work(), { rootMargin: '70% 0px' });
  const seen = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) (of.get(x.target) || []).forEach(s => s.cv.classList.add('seen')) }), { rootMargin: '0px 0px -12% 0px' });
  /* one of the strokes that share a place is shown: the one whose part of the page has been reached */
  const pick = y => { for (const s of list) { const L = of.get(s.el); if (L[0] !== s) continue; let on = L[0]; for (const q of L) if (y >= q.a) on = q; for (const q of L) q.cv.classList.toggle('on', q === on && !q.off) } };
  return {
    has,
    /** keys: the strokes of the page as ink.js placed them, `n` is the name of the shape */
    set(keys, W, H) {
      const old = new Map(list.map(s => [s.id, s])), ids = new WeakMap(); let num = 0; const next = [];
      const boxes = keys.map(k => k.el.getBoundingClientRect());
      keys.forEach((k, i) => { const n = SAME[k.n] || k.n, r = boxes[i], u = Math.min(r.width || W, r.height || H * .8) / 2 * k.k, [w, h, x, y] = PIC[n], T = 200, look = { c: k.c, rim: k.rim, g: k.g, fill: k.fill };
        let e = ids.get(k.el); if (!e) ids.set(k.el, e = { t: 0, el: k.el }); k.el.dataset.ink ||= ++uid; const id = [k.el.dataset.ink, e.t++, n, JSON.stringify(look)].join('|');
        let s = old.get(id); if (s && s.el === k.el && s.cv.isConnected) old.delete(id); else { const cv = document.createElement('canvas'); cv.className = 'still'; cv.width = cv.height = 0; cv.setAttribute('aria-hidden', 'true'); s = { id, el: k.el, cv, n, look } }
        s.a = k.a; s.off = k.off; s.cv.style.cssText = `width:${(w / T * u).toFixed(1)}px;height:${(h / T * u).toFixed(1)}px;left:calc(50% + ${(x * u).toFixed(1)}px);top:calc(50% + ${((y - k.dy) * u).toFixed(1)}px);` + (k.rz ? `transform-origin:${(-x / w * T * 100).toFixed(1)}% ${(-y / h * T * 100).toFixed(1)}%;rotate:${k.rz}rad;` : '') + (n !== k.n ? 'scale:-1 1;transform-origin:' + (-x / w * T * 100).toFixed(1) + '% 50%;' : ''); next.push(s) });
      for (const s of old.values()) { s.near = false; s.cv.width = s.cv.height = 0; s.cv.remove(); if (!next.some(q => q.el === s.el)) { near.unobserve(s.el); seen.unobserve(s.el); of.delete(s.el) } }
      const by = new Map(); next.forEach(s => by.set(s.el, [...by.get(s.el) || [], s])); num = by.size; list = next;
      by.forEach((L, el) => { const was = of.get(el); of.set(el, L); const add = L.filter(s => s.cv.parentNode !== el); if (add.length) { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.append(...add.map(s => s.cv)) } if (!was || add.length) { near.unobserve(el); seen.unobserve(el); near.observe(el); seen.observe(el) } });
      return num },
    pick
  } }
let uid = 0;
