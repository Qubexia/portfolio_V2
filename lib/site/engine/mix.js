/* Mixes the ink of one stroke from the five grey layers of its picture (still.js). The numbers are the ones of the shader in ink.js.
   Runs as a worker, and still.js calls it by itself where workers cannot draw. */
export function mix(s, w, h, { c, rim, g, fill }) {
  const z = w * h * 4, o = new Uint8ClampedArray(z);
  if (!fill) { c = [.845, .795, .705]; rim = [.7, .55, .4]; g = .3 }
  const k = .34 + .66 * g, shine = (.12 + .88 * g) / .912, edge = g / .9 / 2.5, dark = .22 * (.45 + .55 * g) / 255;
  for (let i = 0; i < z; i += 4) { const a = s[i + z * 3], sh = s[i + z * 4]; if (a + sh < 3) continue;
    const A = a / 255, all = A + (1 - A) * dark * sh, q = A / all, li = (1 + (s[i + z] * 1.25 / 255 - 1) / .934 * k) * 255, sp = s[i] * shine, ed = s[i + z * 2] * edge;
    o[i] = (sp + li * c[0] + ed * rim[0]) * q; o[i + 1] = (sp * .97 + li * c[1] + ed * rim[1]) * q; o[i + 2] = (sp * .93 + li * c[2] + ed * rim[2]) * q; o[i + 3] = all * 255 }
  return o }

if (typeof document === 'undefined' && typeof OffscreenCanvas !== 'undefined') self.onmessage = async ({ data: { id, url, w, h, look } }) => {
  try {
    const r = await fetch(url); if (!r.ok) throw 0; const im = await createImageBitmap(await r.blob()), d = new OffscreenCanvas(w, h * 5), g = d.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); im.close();
    const bmp = await createImageBitmap(new ImageData(mix(g.getImageData(0, 0, w, h * 5).data, w, h, look), w, h)); self.postMessage({ id, bmp }, [bmp])
  } catch { self.postMessage({ id }) } };
