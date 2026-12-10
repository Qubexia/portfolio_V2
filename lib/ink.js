/* ============================================================
   BLACKCODE — Ink engine (shared)
   brush strokes, logo, procedural thumbnails, section blooms,
   cursor bubble and ink page transitions.
   ============================================================ */
"use strict";
export const INK = {};
var hasWindow = typeof window !== "undefined";
var RMQ = hasWindow ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
var RM = INK.RM = RMQ ? RMQ.matches : false;
/* shortcut: every animation reads RM once at start, so a changed OS setting reloads the page to apply everywhere */
if (RMQ && RMQ.addEventListener) RMQ.addEventListener("change", function () { location.reload(); });
var INKC = INK.INKC = "#0c0b0a", PAPER = INK.PAPER = "#f1ece1";
var $ = INK.$ = function (s, r) { return (r || document).querySelector(s); };
var $$ = INK.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = INK.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
var seeded = INK.seeded = function (str) { var h = 2166136261; str = String(str); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
var ss = INK.ss = function (a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
var hexA = INK.hexA = function (h, a) { h = String(h || "#000").replace("#", ""); if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join(""); var n = parseInt(h, 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; };
var ROMAN = INK.ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];

/* ---------- shared SVG filters + paper texture ---------- */
INK.setup = function () {
  document.documentElement.classList.add("js");
  if (!$(".svgdefs")) {
    document.body.insertAdjacentHTML("afterbegin",
      '<svg class="svgdefs" aria-hidden="true">' +
      '<filter id="roughen" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<filter id="inkedge" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".6"/></filter>' +
      '<filter id="dry" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".05 .6" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<filter id="soak" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="5" result="n"/><feDisplacementMap id="soakD" in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur id="soakB" in="d" stdDeviation="0"/></filter>' +
      "</svg>");
  }
  if (!$(".paper-tex")) document.body.insertAdjacentHTML("afterbegin", '<div class="paper-tex" aria-hidden="true"></div>');
  if (!$("#inkveil")) document.body.insertAdjacentHTML("beforeend", '<div id="inkveil" aria-hidden="true"></div>');
  bakeBlob();
};

/* #inkedge on a 40px circle, baked once into a bitmap used as the --blob mask. Blobs scale up to 72x: as a live filter that
   re-rastered millions of px per frame (225ms on CPU at 30x); the filtered shape only scales, so a bitmap of it is the same.
   Until it is ready (or without canvas support) --blob is a plain circle (globals.css). */
var baked = false;
function bakeBlob() {
  if (baked) return; baked = true;
  var K = 8, N = 80 * K, img = new Image();
  img.onload = function () {
    try {
      var cv = document.createElement("canvas"); cv.width = cv.height = N; cv.getContext("2d").drawImage(img, 0, 0);
      cv.toBlob(function (b) { if (b) document.documentElement.style.setProperty("--blob", "url(" + URL.createObjectURL(b) + ")"); });
    } catch (e) {}
  };
  /* same markup as #inkedge on the 40px element: bbox 0..40, filter region -20..60, drawn at K px per CSS px */
  img.src = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + N + '" height="' + N + '" viewBox="-20 -20 80 80"><filter id="e" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".6"/></filter><circle cx="20" cy="20" r="20" filter="url(#e)"/></svg>');
}

/* ---------- ink soak: text bleeds into paper then sharpens ---------- */
INK.soak = function (el, delay, dur) {
  var D = $("#soakD"), B = $("#soakB");
  if (!el || !D || RM) return;
  dur = dur || 950; el.style.filter = "url(#soak)";
  var t0 = null;
  function f(ts) {
    if (!t0) t0 = ts + (delay || 0);
    var p = Math.max(0, Math.min(1, (ts - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
    D.setAttribute("scale", (46 * (1 - e)).toFixed(2));
    B.setAttribute("stdDeviation", (4 * (1 - e)).toFixed(2));
    if (p < 1) requestAnimationFrame(f); else el.style.filter = "";
  }
  requestAnimationFrame(f);
};

/* ================= Brush engine ================= */
var uid = 0;
export function resetBrushIds() { uid = 0; }
var quad = INK.quad = function (p0, p1, p2, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; o.push([a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]); } return o; };
var chain = INK.chain = function (segs) { var o = []; segs.forEach(function (s, i) { o = o.concat(i ? s.slice(1) : s); }); return o; };
/* svg markup: brush body revealed by an animated mask following the centre line */
var brush = INK.brush = function (pts, wFn, o) {
  o = o || {}; var id = "bm" + (uid++), rnd = seeded(id + (o.seed || "x")), L = [], R = [], n = pts.length, maxW = 0, col = o.color || "currentColor";
  for (var i = 0; i < n; i++) {
    var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, t = i / (n - 1);
    var w = wFn(t) * (1 + (rnd() - .5) * (o.jit || .18)) / 2; maxW = Math.max(maxW, w * 2);
    L.push((pts[i][0] + nx * w).toFixed(2) + " " + (pts[i][1] + ny * w).toFixed(2));
    R.push((pts[i][0] - nx * w * (.85 + rnd() * .3)).toFixed(2) + " " + (pts[i][1] - ny * w * (.85 + rnd() * .3)).toFixed(2));
  }
  var shape = "M" + L.join(" L") + " L" + R.reverse().join(" L") + "Z";
  var center = "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L");
  var streaks = "";
  if (o.dry) {
    for (var s = 0; s < (o.dry | 0); s++) {
      var off = (rnd() - .5) * .7, from = Math.floor(n * (.45 + rnd() * .3)), sp = [];
      for (var k = from; k < n; k++) { var a2 = pts[Math.max(0, k - 1)], b2 = pts[Math.min(n - 1, k + 1)], tx2 = b2[0] - a2[0], ty2 = b2[1] - a2[1], l2 = Math.hypot(tx2, ty2) || 1, w2 = wFn(k / (n - 1)) * off; sp.push((pts[k][0] - ty2 / l2 * w2).toFixed(1) + " " + (pts[k][1] + tx2 / l2 * w2).toFixed(1)); }
      if (sp.length > 2) streaks += '<path d="M' + sp.join(" L") + '" fill="none" stroke="' + (o.bg || PAPER) + '" stroke-width="' + (.5 + rnd() * 1.2).toFixed(2) + '" stroke-dasharray="' + (4 + rnd() * 20).toFixed(0) + " " + (2 + rnd() * 8).toFixed(0) + '" opacity=".9"/>';
    }
  }
  var cls = o.auto ? "paint go" : "paint";
  return '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-500" y="-500" width="3000" height="3000"><path class="' + cls + '" pathLength="1" d="' + center + '" stroke="#fff" stroke-width="' + (maxW * 1.5 + 4).toFixed(1) + '" fill="none" stroke-linecap="round" stroke-linejoin="round" style="--d:' + (o.dur || 1) + "s;--delay:" + (o.delay || 0) + 's"/></mask>' +
    '<g mask="url(#' + id + ')"' + (o.filter ? ' filter="url(#' + o.filter + ')"' : "") + '><path d="' + shape + '" fill="' + col + '"/>' + streaks + "</g>";
};
var ensoPts = INK.ensoPts = function (cx, cy, r, a0, sweep, n, seed) { var rnd = seeded(seed), o = []; for (var i = 0; i <= n; i++) { var t = i / n, a = (a0 + sweep * t) * Math.PI / 180, rr = r * (1 + .025 * Math.sin(t * 9 + 1) + t * .05) + (rnd() - .5) * .6; o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return o; };
var ensoW = INK.ensoW = function (t) { return 20 * ss(0, .06, t) * (1 - .5 * t) * (t > .78 ? Math.max(0.05, (1 - t) / .22) : 1) + 1.2; };
var wave = INK.wave = function (w, h, seed, amp) { var r = seeded(seed), o = []; for (var i = 0; i <= 40; i++) { var t = i / 40; o.push([t * w, h * .55 + Math.sin(t * 3.2 + r() * .3) * amp * (1 - t * .4) + (r() - .5) * 1.2]); } return o; };
INK.underline = function (w, h, seed, amp, width, o) { o = o || {}; return brush(wave(w, h, seed, amp), function (t) { return width * ss(0, .06, t) * (1 - .6 * t) + 1; }, o); };

/* time fraction at which the paint keyframe (--ease-out: cubic-bezier(.23,1,.32,1)) reaches progress p */
function easeOutTime(p) {
  var lo = 0, hi = 1, s = .5, b = function (s, p1, p2) { return 3 * (1 - s) * (1 - s) * s * p1 + 3 * (1 - s) * s * s * p2 + s * s * s; };
  for (var i = 0; i < 20; i++) { s = (lo + hi) / 2; if (b(s, 1, 1) < p) lo = s; else hi = s; }
  return b(s, .23, .32);
}
INK.easeOutTime = easeOutTime;

/* logo: enso + brushed "B" "C"; returns total duration */
INK.drawLogo = function (svg, dur0, auto, small, color) {
  var col = color || INKC, bg = col === INKC ? PAPER : INKC, html = "";
  html += brush(ensoPts(100, 100, 76, 118, 322, 140, "enso"), ensoW, { dur: dur0, delay: auto ? .1 : 0, dry: small ? 0 : 7, auto: auto, filter: "roughen", color: col, bg: bg });
  var d0 = .1 + dur0 * .75;
  var stem = quad([70, 64], [69, 100], [67, 138], 30);
  var top = chain([quad([71, 64], [106, 54], [100, 82], 22), quad([100, 82], [96, 98], [71, 99], 18)]);
  var bot = chain([quad([70, 99], [114, 96], [107, 122], 22), quad([107, 122], [100, 142], [66, 137], 20)]);
  html += brush(stem, function (t) { return 10 * ss(0, .1, t) * (1 - .35 * t) + 2.4; }, { dur: .24, delay: auto ? d0 : 0, auto: auto, filter: "roughen", color: col, jit: .1 });
  html += brush(top, function (t) { return 7.5 * ss(0, .12, t) * (1 - .5 * t) + 1.6; }, { dur: .26, delay: auto ? d0 + .18 : 0, auto: auto, filter: "roughen", color: col, jit: .1 });
  html += brush(bot, function (t) { return 9 * ss(0, .1, t) * (1 - .55 * t) + 1.6; }, { dur: .28, delay: auto ? d0 + .38 : 0, auto: auto, filter: "roughen", color: col, jit: .1 });
  var c = []; for (var i = 0; i <= 40; i++) { var t = i / 40, a = (-48 - 264 * t) * Math.PI / 180; c.push([127 + Math.cos(a) * 22, 101 + Math.sin(a) * (24 - t * 1.5)]); }
  html += brush(c, function (t) { return 10 * ss(0, .08, t) * (1 - .6 * t) * (t > .85 ? (1 - t) / .15 : 1) + 1.4; }, { dur: .36, delay: auto ? d0 + .6 : 0, auto: auto, filter: "roughen", color: col, bg: bg, dry: small ? 0 : 2 });
  if (!small) {
    var r = seeded("spl"), sp = "";
    for (var j = 0; j < 9; j++) {
      var a2 = r() * 6.28, rd = 84 + r() * 26, cx = (100 + Math.cos(a2) * rd).toFixed(1), cy = (100 + Math.sin(a2) * rd).toFixed(1), rad = (.4 + r() * 1.6).toFixed(2);
      if (RM || !auto) sp += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + col + '" opacity=".85"/>';
      else {
        /* each drop lands just after the brush passes its angle (enso starts at 118deg, sweeps 322deg) */
        var f = Math.min(1, (((a2 * 180 / Math.PI) - 118) % 360 + 360) % 360 / 322);
        sp += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + col + '" opacity="0"><animate attributeName="opacity" from="0" to=".85" begin="' + (.1 + dur0 * easeOutTime(f) + .04).toFixed(2) + 's" dur=".18s" fill="freeze"/></circle>';
      }
    }
    html += sp;
  }
  svg.innerHTML = html;
  if (!auto || RM) $$(".paint", svg).forEach(function (p) { p.style.strokeDashoffset = 0; });
  return d0 + .96;
};

/* ================= Procedural ink canvases ================= */
/* globalAlpha instead of a new rgba() string per arc: same pixels, no colour parsing in a loop that runs thousands of times */
function blot(ctx, x, y, r, col, a, rnd) { var ga = ctx.globalAlpha; ctx.fillStyle = col; for (var k = 0; k < 6; k++) { ctx.beginPath(); var rr = r * (.6 + rnd() * .5); ctx.arc(x + (rnd() - .5) * r * .6, y + (rnd() - .5) * r * .6, rr, 0, 6.283); ctx.globalAlpha = ga * a * (.4 + rnd() * .6); ctx.fill(); } ctx.globalAlpha = ga; }
function wob(ctx, x, y, w, h, rnd, fill) { var j = function () { return (rnd() - .5) * 2.2; }; ctx.beginPath(); ctx.moveTo(x + j(), y + j()); ctx.lineTo(x + w + j(), y + j()); ctx.lineTo(x + w + j(), y + h + j()); ctx.lineTo(x + j(), y + h + j()); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.stroke(); }
function wline(ctx, x, y, w, rnd) { ctx.beginPath(); ctx.moveTo(x, y + (rnd() - .5)); ctx.lineTo(x + w, y + (rnd() - .5) * 1.5); ctx.stroke(); }
function wcirc(ctx, x, y, r, rnd, fill) { ctx.beginPath(); for (var i = 0; i <= 24; i++) { var a = i / 24 * 6.283, rr = r + (rnd() - .5) * r * .12; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.stroke(); }

/* hand-sketched UI screens. kind web|mobile, v = variant 0..3 */
function sketchWeb(c, x, y, w, h, v, col, r) {
  wob(c, x, y, w, h, r, "rgba(241,236,225,.55)");
  wline(c, x, y + 14, w, r); for (var d = 0; d < 3; d++) wcirc(c, x + 9 + d * 8, y + 7, 2, r);
  var ix = x + 10, iy = y + 24, iw = w - 20, ih = h - 34;
  if (v === 0) { // dashboard: sidebar + kpis + bars
    wob(c, ix, iy, iw * .2, ih, r, hexA(col, .18));
    for (var s = 0; s < 5; s++) wline(c, ix + 6, iy + 14 + s * 14, iw * .2 - 14, r);
    for (var k = 0; k < 3; k++) wob(c, ix + iw * .25 + k * iw * .25, iy, iw * .22, ih * .22, r);
    for (var q = 0; q < 7; q++) { var bh = ih * .6 * (.25 + r() * .75); wob(c, ix + iw * .27 + q * iw * .1, iy + ih - bh, iw * .055, bh, r, q === 4 ? hexA(col, .7) : null); }
  } else if (v === 1) { // table
    wob(c, ix, iy, iw, ih * .14, r, hexA(col, .25));
    for (var t = 0; t < 6; t++) { var ry = iy + ih * .2 + t * ih * .13; wcirc(c, ix + 8, ry + 5, 4, r, t === 2 ? hexA(col, .8) : null); wline(c, ix + 20, ry + 5, iw * .3, r); wline(c, ix + iw * .45, ry + 5, iw * .18, r); wob(c, ix + iw * .78, ry, iw * .16, 10, r, t % 2 ? hexA(col, .3) : null); }
  } else if (v === 2) { // detail page
    wob(c, ix, iy, iw * .55, ih * .7, r, hexA(col, .35));
    c.save(); c.beginPath(); c.moveTo(ix + 4, iy + ih * .6); c.lineTo(ix + iw * .2, iy + ih * .3); c.lineTo(ix + iw * .32, iy + ih * .45); c.lineTo(ix + iw * .5, iy + ih * .2); c.stroke(); c.restore();
    for (var l = 0; l < 6; l++) wline(c, ix + iw * .6, iy + 8 + l * ih * .1, iw * (l ? .34 : .25), r);
    wob(c, ix + iw * .6, iy + ih * .72, iw * .18, ih * .12, r, hexA(col, .8));
    for (var g = 0; g < 4; g++) wob(c, ix + g * iw * .14, iy + ih * .78, iw * .12, ih * .2, r);
  } else { // analytics lines
    for (var gk = 0; gk < 4; gk++) wline(c, ix, iy + ih * (.2 + gk * .2), iw, r);
    [col, INKC].forEach(function (cc, li) { c.save(); c.strokeStyle = li ? "rgba(12,11,10,.7)" : hexA(cc, .95); c.lineWidth = li ? 1.2 : 2.4; c.beginPath(); for (var i = 0; i <= 20; i++) { var px = ix + i / 20 * iw, py = iy + ih * (.75 - .5 * ss(0, 1, i / 20) * (li ? .6 : 1)) + Math.sin(i * 1.7 + li) * ih * .06; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); });
    wcirc(c, ix + iw * .8, iy + ih * .2, 5, r, hexA(col, .9));
  }
}
function sketchPhone(c, x, y, pw, ph, v, col, r) {
  wob(c, x, y, pw, ph, r, "rgba(241,236,225,.6)");
  c.beginPath(); c.arc(x + pw / 2, y + ph * .035, 2, 0, 6.283); c.stroke();
  var ix = x + pw * .1, iw = pw * .8, iy = y + ph * .08, ih = ph * .86;
  if (v === 0) { for (var l = 0; l < 6; l++) { wcirc(c, ix + 7, iy + l * ih * .15 + 8, 6, r, l === 1 ? hexA(col, .8) : null); wline(c, ix + 18, iy + l * ih * .15 + 6, iw * .6, r); wline(c, ix + 18, iy + l * ih * .15 + 12, iw * .4, r); } }
  else if (v === 1) { for (var f = 0; f < 2; f++) { wob(c, ix, iy + f * ih * .5, iw, ih * .32, r, hexA(col, f ? .25 : .5)); wline(c, ix, iy + f * ih * .5 + ih * .37, iw * .7, r); wline(c, ix, iy + f * ih * .5 + ih * .42, iw * .4, r); } }
  else if (v === 2) { c.save(); c.globalAlpha = .6; for (var m = 0; m < 6; m++) { c.beginPath(); for (var i = 0; i <= 10; i++) { var px = ix + i / 10 * iw, py = iy + m * ih * .17 + Math.sin(i + m) * 6; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } c.restore();
    for (var p = 0; p < 4; p++) { var qx = ix + iw * (.15 + r() * .7), qy = iy + ih * (.15 + r() * .6); wcirc(c, qx, qy, 5, r, hexA(col, .9)); }
    wob(c, ix, iy + ih * .8, iw, ih * .16, r, "rgba(241,236,225,.9)"); }
  else { wcirc(c, x + pw / 2, iy + ih * .14, pw * .14, r, hexA(col, .6)); wline(c, ix + iw * .25, iy + ih * .3, iw * .5, r);
    for (var s = 0; s < 3; s++) wob(c, ix + s * iw * .34, iy + ih * .38, iw * .3, ih * .09, r);
    for (var g = 0; g < 6; g++) wob(c, ix + (g % 3) * iw * .34, iy + ih * .52 + Math.floor(g / 3) * ih * .2, iw * .3, ih * .17, r, g === 4 ? hexA(col, .5) : null); }
}
/* paints a thumbnail: wash in project colour + bloom + sumi stroke + UI sketch */
INK.paintThumb = function (cv, p, opts) {
  opts = opts || {};
  var dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 400, H = cv.clientHeight || 300;
  /* same size and options: the picture is already there (resize fires on every mobile URL-bar move) */
  var key = W + "|" + H + "|" + dpr + "|" + (opts.variant || 0) + "|" + !!opts.multi + "|" + p.title;
  if (cv._key === key) return; cv._key = key;
  cv.width = W * dpr; cv.height = H * dpr;
  var c = cv.getContext("2d"); c.scale(dpr, dpr);
  var v = opts.variant || 0, r = seeded(p.title + "t" + v), col = p.color || "#888";
  c.fillStyle = "#e9e2d3"; c.fillRect(0, 0, W, H);
  var x0 = W * (.05 + r() * .2), y0 = H * (.3 + r() * .4), ang = -.3 + r() * .6, sc = Math.max(1, W / 420);
  c.globalCompositeOperation = "multiply";
  var N = Math.round(220 * Math.min(2.2, sc));
  for (var i = 0; i < N; i++) { var t = i / N, x = x0 + t * W * .85, y = y0 + Math.sin(t * 3 + ang * 4) * H * .16 + (r() - .5) * H * .08; blot(c, x, y, (H * .11) * (1 - t * .6) * (.4 + r() * .8), col, .028, r); }
  for (var e2 = 0; e2 < 26 * sc; e2++) { var ex = x0 + r() * W * .8, ey = y0 + (r() - .5) * H * .5; c.beginPath(); c.arc(ex, ey, (.6 + r() * 2.6) * sc, 0, 6.283); c.fillStyle = hexA(col, .5 + r() * .4); c.fill(); }
  for (var b = 0; b < 3; b++) { var bx = W * (.15 + r() * .7), by = H * (.15 + r() * .7); for (var k = 0; k < 30; k++) blot(c, bx + (r() - .5) * 30 * sc, by + (r() - .5) * 30 * sc, (4 + r() * 14) * sc, INKC, .04, r); }
  c.globalCompositeOperation = "source-over";
  c.strokeStyle = "rgba(12,11,10,.9)"; c.lineCap = "round";
  var sx = W * .06, sy = H * (.78 + r() * .1);
  for (var s = 0; s < 60; s++) { var tt = s / 60; c.lineWidth = Math.max(.6, 10 * sc * (1 - tt) * (tt < .1 ? tt * 10 : 1)); c.beginPath(); c.moveTo(sx + tt * W * .6, sy - Math.sin(tt * 2.6) * H * .12); c.lineTo(sx + (tt + 1 / 60) * W * .6, sy - Math.sin((tt + 1 / 60) * 2.6) * H * .12); c.stroke(); }
  c.strokeStyle = "rgba(12,11,10,.8)"; c.lineWidth = 1.1 * Math.min(1.6, sc);
  var mob = p.kind ? p.kind === "mobile" : /mobile|health/i.test(p.category);
  if (mob) {
    var count = opts.multi ? 3 : 1, ph = H * (opts.multi ? .78 : .72), pw = ph * .5;
    var start = opts.multi ? (W - (pw * count + pw * .25 * (count - 1))) / 2 : W * .6;
    for (var m = 0; m < count; m++) sketchPhone(c, start + m * pw * 1.25, (H - ph) / 2 + (opts.multi && m === 1 ? -H * .03 : 0), pw, ph, (v + m) % 4, col, r);
  } else {
    if (opts.multi) sketchWeb(c, W * .14, H * .12, W * .72, H * .74, v, col, r);
    else sketchWeb(c, W * .42, H * .16, W * .52, H * .6, v, col, r);
  }
};

/* torn paper edges via clip-path */
INK.tear = function (els) {
  els.forEach(function (c, ci) {
    var w = c.offsetWidth, h = c.offsetHeight; if (!w || !h) return;
    var r = seeded("tear" + (c.getAttribute("data-tear") || ci)), pts = [], st = 6, x, y, lo = 0;
    for (x = 0; x < w; x += st) { lo += (r() - .5) * 2.4; lo = Math.max(0, Math.min(9, lo)); pts.push(x + "px " + (lo + r() * 3).toFixed(1) + "px"); }
    for (y = 0; y < h; y += st) pts.push((w - r() * 3.2).toFixed(1) + "px " + y + "px");
    lo = 4; for (x = w; x > 0; x -= st) { lo += (r() - .5) * 2.4; lo = Math.max(0, Math.min(10, lo)); pts.push(x + "px " + (h - lo - r() * 3).toFixed(1) + "px"); }
    for (y = h; y > 0; y -= st) pts.push((r() * 3.2).toFixed(1) + "px " + y + "px");
    c.style.clipPath = "polygon(" + pts.join(",") + ")";
  });
};

/* ink spreading from the cursor inside a thumbnail */
INK.spreadOnHover = function (host, thumb) {
  if (RM || !host || host._spread) return;
  host._spread = true;
  function at(e) {
    var r = thumb.getBoundingClientRect(), x = Math.max(0, Math.min(r.width, e.clientX - r.left)), y = Math.max(0, Math.min(r.height, e.clientY - r.top));
    $$(".spread", thumb).forEach(function (s) { s.style.left = x + "px"; s.style.top = y + "px"; s.style.setProperty("--s", (Math.hypot(r.width, r.height) / 18).toFixed(1)); });
  }
  host.addEventListener("pointerenter", function (e) { if (e.pointerType && e.pointerType !== "mouse") return; at(e); host.classList.add("inked"); plop(0.22); });
  host.addEventListener("pointerleave", function () { host.classList.remove("inked"); });
  /* touch has no hover: a tap drops the ink under the finger, and it drains away on its own */
  host.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    at(e); host.classList.add("inked"); plop(0.22);
    clearTimeout(host._ink); host._ink = setTimeout(function () { host.classList.remove("inked"); }, 1000);
  }, { passive: true });
};

/* count-up numbers (supports decimals) */
INK.countIn = function (root) {
  $$("[data-count]", root).forEach(function (el) {
    if (el._counted) return; el._counted = true;
    var to = +el.getAttribute("data-count"), suf = el.getAttribute("data-suffix") || "", dec = (String(to).split(".")[1] || "").length, t0 = null;
    if (RM) { el.textContent = to.toFixed(dec) + suf; return; }
    function f(t) { if (!t0) t0 = t + 120; var p = Math.max(0, Math.min(1, (t - t0) / 950)), e = 1 - Math.pow(1 - p, 4); el.textContent = (to * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  });
};

/* ================= Section ink bloom reveal ================= */
var NS = "http://www.w3.org/2000/svg";
/* ink edge (turbulence + displacement + blur + alpha threshold) drawn on a canvas of at most INK_PX px that CSS upscales:
   as an SVG filter at full size it cost ~53ms a frame on CPU raster. o: filter settings in CSS px. */
var INK_PX = 400000, inkN = 0;
function inkLayer(W, H, o) {
  var S = Math.max(1, Math.sqrt(W * H / INK_PX)), cw = Math.ceil(W / S), ch = Math.ceil(H / S), pad = Math.ceil(80 / S);
  var cv = document.createElement("canvas"), off = document.createElement("canvas"), ctx = cv.getContext("2d"), octx = off.getContext("2d");
  cv.width = cw; cv.height = ch; off.width = cw + 2 * pad; off.height = ch + 2 * pad; cv.setAttribute("aria-hidden", "true");
  /* off is padded so ink just outside the canvas still feeds the displacement and blur at its edges */
  var id = "ik" + (inkN++), defs = $(".svgdefs"), flt = document.createElementNS(NS, "filter");
  flt.id = id; flt.setAttribute("filterUnits", "userSpaceOnUse"); flt.setAttribute("x", -pad); flt.setAttribute("y", -pad); flt.setAttribute("width", off.width); flt.setAttribute("height", off.height); flt.setAttribute("color-interpolation-filters", "sRGB");
  flt.innerHTML = '<feTurbulence type="fractalNoise" baseFrequency="' + (o.freq * S).toFixed(4) + '" numOctaves="2" seed="' + o.seed + '" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="' + (o.disp / S).toFixed(2) + '" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="' + (o.blur / S).toFixed(2) + '" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ' + o.k + '"/>';
  if (defs) defs.appendChild(flt);
  /* shortcut: a browser without canvas filters gets plain round ink, still correct, just smooth-edged */
  var useF = !!defs && typeof ctx.filter === "string";
  return {
    cv: cv,
    /* items: {x, y, r, fill} in CSS px of the layer; holes: punch them out of a full ink sheet instead of painting them */
    draw: function (items, holes) {
      octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, off.width, off.height); octx.setTransform(1 / S, 0, 0, 1 / S, pad, pad);
      items.forEach(function (s) { if (s.r > 0) { octx.fillStyle = s.fill || INKC; octx.beginPath(); octx.arc(s.x, s.y, s.r, 0, 6.283); octx.fill(); } });
      if (holes) { ctx.fillStyle = INKC; ctx.fillRect(0, 0, cw, ch); ctx.globalCompositeOperation = "destination-out"; } else ctx.clearRect(0, 0, cw, ch);
      if (useF) ctx.filter = "url(#" + id + ")";
      ctx.drawImage(off, -pad, -pad); ctx.filter = "none"; ctx.globalCompositeOperation = "source-over";
    },
    /* the canvas keeps its pixels; only the filter definition goes */
    done: function () { flt.remove(); }
  };
}
function runBloom(sec, idx) {
  var W = sec.clientWidth, H = sec.clientHeight, col = sec.classList.contains("dark") ? INKC : PAPER, r = seeded(sec.id || "s");
  var rt = sec.getBoundingClientRect().top, vh = innerHeight, visT = Math.max(0, -rt), visB = Math.min(H, vh - rt); if (visB - visT < 80) visB = Math.min(H, visT + vh);
  /* seeds start in the visible part, but the ink must also cover the next screenful: sections reveal on entry, so the
     visible part is a thin strip and the rest scrolled in as flat old colour, then snapped at the end */
  var regB = Math.min(H, visT + vh);
  var top = Math.max(0, Math.floor(visT - vh * .35)), bot = Math.min(H, Math.ceil(regB + vh * .35));
  var L = inkLayer(W, bot - top, { freq: .012, disp: 75, blur: 3.5, k: "22 -9", seed: idx * 7 + 3 }), cv = L.cv;
  cv.className = "bloom"; cv.style.cssText = "top:" + top + "px;height:" + (bot - top) + "px;bottom:auto";
  sec.insertBefore(cv, sec.firstChild); sec._bloom = cv;
  var corners = [[0, visT - vh * .3], [W, visT - vh * .3], [0, regB + vh * .3], [W, regB + vh * .3]], seeds = [], n = 4;
  for (var i = 0; i < n; i++) { var x = W * (.12 + r() * .76), y = visT + (visB - visT) * (.2 + r() * .6), d = 0; corners.forEach(function (c) { d = Math.max(d, Math.hypot(c[0] - x, c[1] - y)); }); seeds.push({ x: x, y: y, max: d * (i === 0 ? 1.1 : .72), delay: i === 0 ? 0 : .05 + r() * .2 }); }
  var drops = []; for (var j = 0; j < 14; j++) { var s0 = seeds[j % n], a = r() * 6.283, rd = 40 + r() * Math.min(W, vh) * .35; drops.push({ x: s0.x + Math.cos(a) * rd, y: s0.y + Math.sin(a) * rd, max: 3 + r() * 14, delay: r() * .28 }); }
  var all = seeds.concat(drops);
  all.forEach(function (s) { s.y -= top; s.fill = col; s.r = 0; });
  var dur = .95, t0 = null;
  setTimeout(function () { sec.classList.remove("veiled"); }, 120);
  function f(ts) {
    if (!t0) t0 = ts; var t = (ts - t0) / 1000, fin = true;
    all.forEach(function (s) { var p = Math.max(0, Math.min(1, (t - s.delay) / (s.max < 40 ? .24 : dur))); if (p < 1) fin = false; s.r = s.max * (1 - Math.pow(1 - p, 3)); });
    L.draw(all);
    if (!fin) { requestAnimationFrame(f); return; }
    /* anything scrolled past the ink fades to the new colour instead of snapping; the canvas stays on top until the fade ends */
    sec.style.transition = "background-color .3s"; sec.classList.remove("pending"); L.done();
    setTimeout(function () { sec.style.transition = ""; cv.style.display = "none"; cv.width = cv.height = 0; }, 320);
  }
  requestAnimationFrame(f);
}
INK.revealSections = function (onReveal) {
  var secs = $$(".ink-sec");
  if (!RM && "IntersectionObserver" in window) {
    secs.forEach(function (sec, i) { sec.classList.add("pending", "veiled"); sec._bi = i; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); var s = e.target; s.classList.add("on"); runBloom(s, s._bi); INK.countIn(s); onReveal && onReveal(s); } });
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
    secs.forEach(function (s) { io.observe(s); });
    return function () {
      io.disconnect();
      secs.forEach(function (sec) {
        if (!sec.classList.contains("pending")) return;
        sec.classList.remove("pending", "veiled", "on");
        if (sec._bloom) { sec._bloom.remove(); sec._bloom = null; }
      });
    };
  }
  secs.forEach(function (s) { s.classList.add("on"); INK.countIn(s); onReveal && onReveal(s); });
  return function () {};
};

/* ================= Cursor bubble ================= */
INK.cursor = function () {
  if (RM || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return function () {};
  var el = document.createElement("div"); el.className = "inkcur"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<span></span>"; document.body.appendChild(el);
  var lab = el.firstChild, x = -200, y = -200, tx = -200, ty = -200, run = false, lastTs = 0, raf = 0;
  function loop(ts) {
    var dt = lastTs ? Math.min(.05, (ts - lastTs) / 1000) : 1 / 60; lastTs = ts;
    var k = 1 - Math.exp(-16 * dt);
    x += (tx - x) * k; y += (ty - y) * k;
    el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    if (Math.abs(tx - x) + Math.abs(ty - y) > .3) raf = requestAnimationFrame(loop); else { run = false; lastTs = 0; }
  }
  function onMove(e) { tx = e.clientX; ty = e.clientY; if (!run) { run = true; lastTs = 0; raf = requestAnimationFrame(loop); } }
  function onOver(e) {
    var t = e.target.closest && e.target.closest("[data-cursor]");
    if (t) { lab.textContent = t.getAttribute("data-cursor"); el.classList.add("on"); } else el.classList.remove("on");
  }
  function onLeave() { el.classList.remove("on"); }
  addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerover", onOver);
  /* document never receives pointerleave; the root element's mouseleave fires when the pointer exits the window */
  document.documentElement.addEventListener("mouseleave", onLeave);
  return function () {
    removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerover", onOver);
    document.documentElement.removeEventListener("mouseleave", onLeave);
    if (raf) cancelAnimationFrame(raf);
    el.remove();
  };
};

/* ================= Page transitions ================= */
var VKEY = "bc-veil", VF = { freq: .01, disp: 70, blur: 3, k: "20 -8", seed: 9 };
/* full-screen ink layer inside the veil, under its title */
function veilLayer(v, title, show) {
  var L = inkLayer(innerWidth, innerHeight, VF);
  v.innerHTML = title ? '<div class="vt' + (show ? " show" : "") + '">' + esc(title) + "</div>" : "";
  v.insertBefore(L.cv, v.firstChild);
  return L;
}
function grow(items, dur, draw, done, easeOut) {
  var t0 = null;
  function f(ts) {
    if (!t0) t0 = ts; var t = (ts - t0) / 1000, fin = true;
    items.forEach(function (s) { var p = Math.max(0, Math.min(1, (t - s.delay) / (s.dur || dur))); if (p < 1) fin = false; var e = easeOut ? 1 - Math.pow(1 - p, 3) : (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2); s.r = s.max * e; });
    draw();
    if (!fin) requestAnimationFrame(f); else done && done();
  }
  requestAnimationFrame(f);
}
function dropsAround(x, y, n, seed, spread) { var r = seeded(seed), o = []; for (var i = 0; i < n; i++) { var a = r() * 6.283, d = spread * (.3 + r()); o.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, max: 6 + r() * 34, delay: r() * .22, dur: .42 }); } return o; }

/* leave: ink floods from (x,y) in the project colour, then black, then navigate */
INK.go = function (url, o) {
  o = o || {};
  if (RM) { location.href = url; return; }
  var v = $("#inkveil"), W = innerWidth, H = innerHeight, x = o.x == null ? W / 2 : o.x, y = o.y == null ? H / 2 : o.y;
  var max = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.35;
  var items = dropsAround(x, y, 10, url, 150).map(function (d) { d.fill = o.color || INKC; return d; }).concat([{ x: x, y: y, max: max, delay: 0, dur: .62, fill: o.color || INKC }, { x: x, y: y, max: max, delay: .1, dur: .62, fill: INKC }]);
  plop(0.5);
  var L = veilLayer(v, o.title, false);
  v.classList.add("act");
  try { sessionStorage.setItem(VKEY, JSON.stringify({ title: o.title || "", x: x / W, y: y / H })); } catch (e) {}
  setTimeout(function () { var vt = $(".vt", v); if (vt) vt.classList.add("show"); }, 160);
  grow(items, .62, function () { L.draw(items); }, function () { L.done(); setTimeout(function () { location.href = url; }, o.title ? 60 : 0); }, true);
};

/* arrive: page starts covered in ink (html.veil-in), ink pulls back into holes */
INK.arrive = function (opts) {
  opts = opts || {};
  var data = null; try { data = JSON.parse(sessionStorage.getItem(VKEY) || "null"); sessionStorage.removeItem(VKEY); } catch (e) {}
  var html = document.documentElement;
  if (!data && !opts.force) { html.classList.remove("veil-in"); opts.start && opts.start(); return; }
  data = data || {};
  var v = $("#inkveil");
  if (RM) { html.classList.remove("veil-in"); v.classList.remove("act"); v.innerHTML = ""; opts.start && opts.start(); opts.done && opts.done(); return; }
  var W = innerWidth, H = innerHeight, x = W * (data.x != null ? 1 - data.x * .6 - .2 : .5), y = H * .5;
  var max = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.3;
  var r = seeded("arr" + W), items = [{ x: x, y: y, max: max, delay: .02 }];
  for (var i = 0; i < 3; i++) items.push({ x: W * (.12 + r() * .76), y: H * (.12 + r() * .76), max: max * .55, delay: .04 + r() * .06 });
  items = items.concat(dropsAround(x, y, 8, "arrive", 200));
  /* the first frame (full ink, no holes yet) is drawn before veil-in goes, so the page never shows through */
  var L = veilLayer(v, data.title, true), holes = function () { L.draw(items, true); };
  holes();
  v.classList.add("act"); html.classList.remove("veil-in");
  var vt = $(".vt", v);
  setTimeout(function () {
    if (vt) vt.classList.remove("show");
    opts.start && opts.start();
    plop(0.35);
    grow(items, .7, holes, function () { L.done(); v.classList.remove("act"); v.innerHTML = ""; opts.done && opts.done(); }, true);
  }, data.title ? 60 : 0);
};
/* links marked data-ink go through the ink transition */
INK.bindLinks = function (root) {
  $$("a[data-ink]", root).forEach(function (a) {
    if (a._ink) return; a._ink = true;
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      INK.go(a.getAttribute("href"), { x: e.clientX, y: e.clientY, color: a.getAttribute("data-color") || INKC, title: a.getAttribute("data-title") || "" });
    });
  });
};

/* ================= Chalk sound ================= */
/* every brush stroke on the site runs the "paint" keyframe, so one animationstart listener scratches chalk for each.
   Synthesised from looped noise: band-passed, then chopped into random stick-slip grains, so no audio files ship.
   Loudness follows the stroke's own easing (loud while the brush moves fast, silent as it stops), and the start is
   placed on the audio clock at the moment the stroke reaches the screen, so the scratch is neither early nor late */
var AC = null, master = null, noiseBuf = null, voices = 0;
function audio() {
  if (AC) return AC;
  var C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  AC = new C();
  var comp = AC.createDynamicsCompressor();
  master = AC.createGain(); master.gain.value = 0.55;
  master.connect(comp); comp.connect(AC.destination);
  var n = AC.sampleRate * 2, d;
  noiseBuf = AC.createBuffer(1, n, AC.sampleRate); d = noiseBuf.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return AC;
}
var EASE = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], "ease-in": [0.42, 0, 1, 1], "ease-out": [0, 0, 0.58, 1], "ease-in-out": [0.42, 0, 0.58, 1] };
/* speed profile of a CSS timing function: [time fraction, speed 0..1] */
function speeds(tf) {
  var m = /cubic-bezier\(([^)]+)\)/.exec(tf), b = m ? m[1].split(",").map(Number) : EASE[tf] || EASE.ease, o = [], px = 0, py = 0, mx = 1e-6;
  for (var i = 1; i <= 48; i++) {
    var s = i / 48, u = 1 - s, x = 3 * u * u * s * b[0] + 3 * u * s * s * b[2] + s * s * s, y = 3 * u * u * s * b[1] + 3 * u * s * s * b[3] + s * s * s, v = Math.abs(y - py) / Math.max(1e-4, x - px);
    o.push([x, v]); mx = Math.max(mx, v); px = x; py = y;
  }
  return o.map(function (p) { return [p[0], p[1] / mx]; });
}
/* audio-clock time whose sample reaches the speakers at performance time perf */
function heardAt(perf) {
  var ts = AC.getOutputTimestamp && AC.getOutputTimestamp();
  if (ts && ts.performanceTime) return ts.contextTime + (perf - ts.performanceTime) / 1000;
  return AC.currentTime + (perf - performance.now()) / 1000 - (AC.outputLatency || AC.baseLatency || 0);
}
/* s: { v: performance time the stroke appeared, dur: seconds, prof: speed profile, w: 0 hairline .. 1 fat } */
function chalk(s) {
  if (!AC || AC.state !== "running" || voices >= 3) return;
  var t0 = heardAt(s.v), end = t0 + s.dur, now = AC.currentTime;
  if (end - now < 0.06) return; // already drawn
  voices++;
  var st = Math.max(now, t0), f0 = 1500 + 2600 * (1 - s.w), lvl = 0.3 + 0.45 * s.w, k = 0;
  var src = AC.createBufferSource(), bp = AC.createBiquadFilter(), hp = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = noiseBuf; src.loop = true; src.playbackRate.value = 0.85 + Math.random() * 0.3;
  bp.type = "bandpass"; bp.Q.value = 1.1; bp.frequency.setValueAtTime(f0, st);
  hp.type = "highpass"; hp.frequency.value = 450;
  g.gain.setValueAtTime(0, st);
  for (var x = st + 0.01; x < end; x += 0.01 + Math.random() * 0.028) {
    var f = (x - t0) / s.dur;
    while (k < s.prof.length - 1 && s.prof[k][0] < f) k++;
    var sp = Math.pow(s.prof[k][1], 0.6); // heard loudness, not linear speed
    g.gain.setValueAtTime(lvl * sp * (0.2 + Math.random() * 0.8), x);
    bp.frequency.setValueAtTime(f0 * (0.75 + 0.35 * sp) * (0.85 + Math.random() * 0.3), x);
  }
  g.gain.setTargetAtTime(0, end, 0.02);
  src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(master);
  src.onended = function () { voices--; g.disconnect(); };
  src.start(st, Math.random() * 1.5); src.stop(end + 0.15);
}
/* ink landing in water: a short rising sine chirp (the bubble closing) over a low thud. vol 0..1 */
var lastPlop = 0;
var plop = INK.plop = function (vol) {
  if (!AC || AC.state !== "running" || AC.currentTime - lastPlop < 0.09) return; // hover sweeps would machine-gun it
  var t = (lastPlop = AC.currentTime) + 0.005, f = 420 + Math.random() * 160;
  [[f, f * 2.3, 0.07, vol, 0.22], [150, 70, 0.1, vol * 0.7, 0.14]].forEach(function (p) {
    var o = AC.createOscillator(), g = AC.createGain();
    o.frequency.setValueAtTime(p[0], t); o.frequency.exponentialRampToValueAtTime(p[1], t + p[2]);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p[3], t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + p[4]);
    o.connect(g); g.connect(master); o.onended = function () { g.disconnect(); };
    o.start(t); o.stop(t + p[4] + 0.03);
  });
};
/* always on, no control: it starts with the page wherever the browser allows sound without a click.
   Elsewhere the browser holds it until the first click or key press; strokes still drawing then join in at their current point */
INK.sound = function () {
  if (RM || !hasWindow) return function () {};
  var ac = new AbortController(), live = new Set();
  function on(t, ev, fn, o) { t.addEventListener(ev, fn, Object.assign({ signal: ac.signal }, o || {})); }
  function wake() {
    if (!audio() || AC.state === "running") return;
    AC.resume().then(function () { if (!ac.signal.aborted) live.forEach(chalk); }, function () {});
  }
  on(document, "animationstart", function (e) {
    if (e.animationName === "pool") plop(0.5); // the preloader drop lands
    if (e.animationName !== "paint") return;
    var el = e.target, cs = getComputedStyle(el);
    var s = { v: e.timeStamp - e.elapsedTime * 1000 + 16, dur: parseFloat(cs.animationDuration) || 0.8, prof: speeds(cs.animationTimingFunction), w: Math.min(1, (+el.getAttribute("stroke-width") || 12) / 40) }; // +16: shown on the next frame
    el._chalk = s; live.add(s); chalk(s);
  });
  function done(e) { if (e.animationName === "paint" && e.target._chalk) live.delete(e.target._chalk); }
  on(document, "animationend", done); on(document, "animationcancel", done);
  ["pointerdown", "keydown", "touchstart"].forEach(function (t) { on(window, t, wake, { passive: true }); });
  if (!navigator.getAutoplayPolicy || navigator.getAutoplayPolicy("audiocontext") !== "disallowed") wake();
  return function () { ac.abort(); live.clear(); };
};

/* nav: hides on scroll down, shows on scroll up. A paper pill rests on the current section and follows the pointer;
   on phones the list turns into a full-screen ink panel opened from the menu button */
INK.autoNav = function (nav) {
  var last = 0, ac = new AbortController(), ul = $("ul", nav), pill = $(".nav-ink", nav), btn = $(".nav-menu", nav), links = $$("ul a", nav), cur = null, hover = null, io = null, root = document.documentElement, mq = matchMedia("(max-width:900px)");
  function on(t, ev, fn, o) { t.addEventListener(ev, fn, Object.assign({ signal: ac.signal }, o || {})); }
  function isOpen() { return nav.classList.contains("open"); }
  on(window, "scroll", function () { if (isOpen()) return; var y = scrollY; if (y > 200 && y > last + 4) nav.classList.add("hide"); else if (y < last - 4 || y < 200) nav.classList.remove("hide"); last = y; }, { passive: true });
  function put(a) {
    if (!pill || mq.matches) return;
    if (!a) { pill.style.opacity = "0"; return; }
    var hidden = pill.style.opacity !== "1";
    if (hidden) pill.style.transition = "none"; // appear in place rather than sliding in from the left edge
    pill.style.width = a.offsetWidth + "px"; pill.style.transform = "translateX(" + a.offsetLeft + "px)"; pill.style.opacity = "1";
    if (hidden) { void pill.offsetWidth; pill.style.transition = ""; }
  }
  links.forEach(function (a, i) {
    a.parentNode.style.setProperty("--i", i);
    on(a, "pointerenter", function () { hover = a; put(a); });
    on(a, "focus", function () { hover = a; put(a); });
    on(a, "blur", function () { hover = null; put(cur); });
  });
  if (ul) on(ul, "pointerleave", function () { hover = null; put(cur); });
  /* scroll-spy for in-page links: the section crossing the middle of the screen is current */
  var targets = links.map(function (a) { var h = a.getAttribute("href") || ""; return h.charAt(0) === "#" && h.length > 1 ? document.getElementById(h.slice(1)) : null; });
  if (targets.some(Boolean) && "IntersectionObserver" in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) cur = links[targets.indexOf(e.target)]; else if (cur && targets[links.indexOf(cur)] === e.target) cur = null; });
      links.forEach(function (a) { if (a === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (!hover) put(cur);
    }, { rootMargin: "-45% 0px -54% 0px" });
    targets.forEach(function (t) { if (t) io.observe(t); });
  }
  function setOpen(o) {
    nav.classList.toggle("open", o);
    btn.setAttribute("aria-expanded", String(o)); btn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    $(".nav-mt", btn).textContent = o ? "Close" : "Menu";
    root.style.overflow = o ? "hidden" : "";
    if (o) { nav.classList.remove("hide"); if (links[0]) links[0].focus({ preventScroll: true }); }
  }
  if (btn) {
    on(btn, "click", function () { setOpen(!isOpen()); });
    links.forEach(function (a) { on(a, "click", function () { if (isOpen()) setOpen(false); }); });
    on(document, "keydown", function (e) { if (e.key === "Escape" && isOpen()) { setOpen(false); btn.focus(); } });
  }
  on(mq, "change", function () { if (isOpen()) setOpen(false); put(hover || cur); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!ac.signal.aborted) put(hover || cur); });
  return function () { ac.abort(); if (io) io.disconnect(); root.style.overflow = ""; };
};

INK.projectUrl = function (p) { return "/work/" + encodeURIComponent(p.slug || (p.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-")); };

/* back/forward cache: never come back to a covered page */
if (hasWindow) addEventListener("pageshow", function (e) { if (e.persisted) { var v = $("#inkveil"); if (v) { v.classList.remove("act"); v.innerHTML = ""; } document.documentElement.classList.remove("veil-in"); } });
