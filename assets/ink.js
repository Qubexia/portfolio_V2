/* ============================================================
   BLACKCODE — Ink engine (shared)
   brush strokes, logo, procedural thumbnails, section blooms,
   cursor bubble and ink page transitions.
   ============================================================ */
(function () {
"use strict";
var INK = window.INK = {};
var RM = INK.RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
};

/* ---------- ink soak: text bleeds into paper then sharpens ---------- */
INK.soak = function (el, delay, dur) {
  var D = $("#soakD"), B = $("#soakB");
  if (!el || !D || RM) return;
  dur = dur || 1700; el.style.filter = "url(#soak)";
  var t0 = null;
  function f(ts) {
    if (!t0) t0 = ts + (delay || 0);
    var p = Math.max(0, Math.min(1, (ts - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
    D.setAttribute("scale", (70 * (1 - e)).toFixed(2));
    B.setAttribute("stdDeviation", (6 * (1 - e)).toFixed(2));
    if (p < 1) requestAnimationFrame(f); else el.style.filter = "";
  }
  requestAnimationFrame(f);
};

/* ================= Brush engine ================= */
var uid = 0;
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

/* logo: enso + brushed "B" "C"; returns total duration */
INK.drawLogo = function (svg, dur0, auto, small, color) {
  var col = color || INKC, bg = col === INKC ? PAPER : INKC, html = "";
  html += brush(ensoPts(100, 100, 76, 118, 322, 140, "enso"), ensoW, { dur: dur0, delay: auto ? .2 : 0, dry: small ? 0 : 7, auto: auto, filter: "roughen", color: col, bg: bg });
  var d0 = .2 + dur0 * .9;
  var stem = quad([70, 64], [69, 100], [67, 138], 30);
  var top = chain([quad([71, 64], [106, 54], [100, 82], 22), quad([100, 82], [96, 98], [71, 99], 18)]);
  var bot = chain([quad([70, 99], [114, 96], [107, 122], 22), quad([107, 122], [100, 142], [66, 137], 20)]);
  html += brush(stem, function (t) { return 10 * ss(0, .1, t) * (1 - .35 * t) + 2.4; }, { dur: .35, delay: auto ? d0 : 0, auto: auto, filter: "roughen", color: col, jit: .1 });
  html += brush(top, function (t) { return 7.5 * ss(0, .12, t) * (1 - .5 * t) + 1.6; }, { dur: .4, delay: auto ? d0 + .32 : 0, auto: auto, filter: "roughen", color: col, jit: .1 });
  html += brush(bot, function (t) { return 9 * ss(0, .1, t) * (1 - .55 * t) + 1.6; }, { dur: .45, delay: auto ? d0 + .68 : 0, auto: auto, filter: "roughen", color: col, jit: .1 });
  var c = []; for (var i = 0; i <= 40; i++) { var t = i / 40, a = (-48 - 264 * t) * Math.PI / 180; c.push([127 + Math.cos(a) * 22, 101 + Math.sin(a) * (24 - t * 1.5)]); }
  html += brush(c, function (t) { return 10 * ss(0, .08, t) * (1 - .6 * t) * (t > .85 ? (1 - t) / .15 : 1) + 1.4; }, { dur: .55, delay: auto ? d0 + 1.1 : 0, auto: auto, filter: "roughen", color: col, bg: bg, dry: small ? 0 : 2 });
  if (!small) {
    var r = seeded("spl"), sp = "";
    for (var j = 0; j < 9; j++) { var a2 = r() * 6.28, rd = 84 + r() * 26; sp += '<circle cx="' + (100 + Math.cos(a2) * rd).toFixed(1) + '" cy="' + (100 + Math.sin(a2) * rd).toFixed(1) + '" r="' + (.4 + r() * 1.6).toFixed(2) + '" fill="' + col + '" opacity="0"><animate attributeName="opacity" from="0" to=".85" begin="' + (auto ? (.4 + r() * 1.3).toFixed(2) : "0") + 's" dur=".2s" fill="freeze"/></circle>'; }
    html += sp;
  }
  svg.innerHTML = html;
  if (!auto) $$(".paint", svg).forEach(function (p) { p.style.strokeDashoffset = 0; });
  return d0 + 1.7;
};

/* ================= Procedural ink canvases ================= */
function blot(ctx, x, y, r, col, a, rnd) { for (var k = 0; k < 6; k++) { ctx.beginPath(); var rr = r * (.6 + rnd() * .5); ctx.arc(x + (rnd() - .5) * r * .6, y + (rnd() - .5) * r * .6, rr, 0, 6.283); ctx.fillStyle = hexA(col, a * (.4 + rnd() * .6)); ctx.fill(); } }
INK.blot = blot;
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
  var dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 400, H = cv.clientHeight || 300; cv.width = W * dpr; cv.height = H * dpr;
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
  var img = c.getImageData(0, 0, cv.width, cv.height), dd = img.data;
  for (var gI = 0; gI < dd.length; gI += 4) { var n = (Math.random() - .5) * 14; dd[gI] += n; dd[gI + 1] += n; dd[gI + 2] += n; }
  c.putImageData(img, 0, 0);
};
INK.paintPortrait = function (cv, i) {
  var dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 400, H = cv.clientHeight || 500; cv.width = W * dpr; cv.height = H * dpr;
  var c = cv.getContext("2d"); c.scale(dpr, dpr);
  var r = seeded("por" + i); c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "multiply";
  var cx = W * .5, cy = H * .47, R = Math.min(W, H) * .36;
  for (var k = 0; k < 900; k++) { var a = r() * 6.283, rr = R * (.75 + r() * .35); blot(c, cx + Math.cos(a) * rr * .4 * r(), cy + Math.sin(a) * rr * .4 * r(), R * .35 * r() + 6, INKC, .012, r); }
  c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(12,11,10,.95)";
  for (var j = 0; j < 240; j++) { var t = j / 240, an = (i ? 40 : 200) * Math.PI / 180 + t * 5.6, w = 18 * (1 - t) + 1; c.beginPath(); c.arc(cx + Math.cos(an) * R * 1.12, cy + Math.sin(an) * R * 1.12, w / 2, 0, 6.283); c.fill(); }
  for (var s = 0; s < 40; s++) { c.beginPath(); c.arc(W * r(), H * r(), r() * 2.4, 0, 6.283); c.fill(); }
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
  function at(e) {
    var r = thumb.getBoundingClientRect(), x = Math.max(0, Math.min(r.width, e.clientX - r.left)), y = Math.max(0, Math.min(r.height, e.clientY - r.top));
    $$(".spread", thumb).forEach(function (s) { s.style.left = x + "px"; s.style.top = y + "px"; s.style.setProperty("--s", (Math.hypot(r.width, r.height) / 18).toFixed(1)); });
  }
  host.addEventListener("pointerenter", function (e) { at(e); host.classList.add("inked"); });
  host.addEventListener("pointerleave", function () { host.classList.remove("inked"); });
};

/* count-up numbers (supports decimals) */
INK.countIn = function (root) {
  $$("[data-count]", root).forEach(function (el) {
    if (el._counted) return; el._counted = true;
    var to = +el.getAttribute("data-count"), suf = el.getAttribute("data-suffix") || "", dec = (String(to).split(".")[1] || "").length, t0 = null;
    if (RM) { el.textContent = to.toFixed(dec) + suf; return; }
    function f(t) { if (!t0) t0 = t + 400; var p = Math.max(0, Math.min(1, (t - t0) / 1500)), e = 1 - Math.pow(1 - p, 4); el.textContent = (to * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  });
};

/* ================= Section ink bloom reveal ================= */
var NS = "http://www.w3.org/2000/svg";
function makeBloom(sec, idx) {
  var svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "bloom"); svg.setAttribute("aria-hidden", "true");
  var fid = "bf" + idx;
  svg.innerHTML = '<defs><filter id="' + fid + '" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="4" seed="' + (idx * 7 + 3) + '" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="120" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></defs><g filter="url(#' + fid + ')"></g>';
  sec.insertBefore(svg, sec.firstChild); return svg;
}
function runBloom(sec, svg) {
  var W = sec.clientWidth, H = sec.clientHeight, g = svg.querySelector("g"), col = sec.classList.contains("dark") ? INKC : PAPER, r = seeded(sec.id || "s");
  svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("preserveAspectRatio", "none");
  var rt = sec.getBoundingClientRect().top, vh = innerHeight, visT = Math.max(0, -rt), visB = Math.min(H, vh - rt); if (visB - visT < 80) visB = Math.min(H, visT + vh);
  var flt = svg.querySelector("filter"); flt.setAttribute("filterUnits", "userSpaceOnUse"); flt.setAttribute("x", -200); flt.setAttribute("width", W + 400); flt.setAttribute("y", (visT - vh * .4).toFixed(0)); flt.setAttribute("height", ((visB - visT) + vh * .8).toFixed(0));
  var corners = [[0, visT - vh * .3], [W, visT - vh * .3], [0, visB + vh * .3], [W, visB + vh * .3]], seeds = [], n = 5;
  for (var i = 0; i < n; i++) { var x = W * (.1 + r() * .8), y = visT + (visB - visT) * (.2 + r() * .6), d = 0; corners.forEach(function (c) { d = Math.max(d, Math.hypot(c[0] - x, c[1] - y)); }); seeds.push({ x: x, y: y, max: d * (i === 0 ? 1.1 : .7), delay: i === 0 ? 0 : .08 + r() * .35 }); }
  var drops = []; for (var j = 0; j < 26; j++) { var s0 = seeds[j % n], a = r() * 6.283, rd = 40 + r() * Math.min(W, vh) * .35; drops.push({ x: s0.x + Math.cos(a) * rd, y: s0.y + Math.sin(a) * rd, max: 3 + r() * 16, delay: r() * .5 }); }
  var all = seeds.concat(drops), frag = "";
  all.forEach(function (s) { frag += '<circle cx="' + s.x.toFixed(1) + '" cy="' + s.y.toFixed(1) + '" r="0" fill="' + col + '"/>'; });
  g.innerHTML = frag; var cs = g.querySelectorAll("circle"); all.forEach(function (s, k) { s.c = cs[k]; });
  var dur = 1.9, t0 = null;
  setTimeout(function () { sec.classList.remove("veiled"); }, 350);
  function f(ts) {
    if (!t0) t0 = ts; var t = (ts - t0) / 1000, fin = true;
    all.forEach(function (s) { var p = Math.max(0, Math.min(1, (t - s.delay) / (s.max < 40 ? .35 : dur))); if (p < 1) fin = false; var e = 1 - Math.pow(1 - p, 3); s.c.setAttribute("r", (s.max * e).toFixed(1)); });
    if (!fin) requestAnimationFrame(f); else { sec.classList.remove("pending"); svg.style.display = "none"; g.innerHTML = ""; }
  }
  requestAnimationFrame(f);
}
INK.revealSections = function (onReveal) {
  var secs = $$(".ink-sec");
  if (!RM && "IntersectionObserver" in window) {
    secs.forEach(function (sec, i) { sec.classList.add("pending", "veiled"); sec._svg = makeBloom(sec, i); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); var s = e.target; s.classList.add("on"); runBloom(s, s._svg); INK.countIn(s); onReveal && onReveal(s); } });
    }, { threshold: 0, rootMargin: "0px 0px -32% 0px" });
    secs.forEach(function (s) { io.observe(s); });
  } else secs.forEach(function (s) { s.classList.add("on"); INK.countIn(s); onReveal && onReveal(s); });
};

/* ================= Cursor bubble ================= */
INK.cursor = function () {
  if (RM || !window.matchMedia("(pointer:fine)").matches) return;
  var el = document.createElement("div"); el.className = "inkcur"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<span></span>"; document.body.appendChild(el);
  var lab = el.firstChild, x = -200, y = -200, tx = -200, ty = -200, run = false;
  function loop() { x += (tx - x) * .2; y += (ty - y) * .2; el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; if (Math.abs(tx - x) + Math.abs(ty - y) > .3) requestAnimationFrame(loop); else run = false; }
  addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; if (!run) { run = true; requestAnimationFrame(loop); } }, { passive: true });
  document.addEventListener("pointerover", function (e) {
    var t = e.target.closest && e.target.closest("[data-cursor]");
    if (t) { lab.textContent = t.getAttribute("data-cursor"); el.classList.add("on"); } else el.classList.remove("on");
  });
  document.addEventListener("pointerleave", function () { el.classList.remove("on"); });
};

/* ================= Page transitions ================= */
var VKEY = "bc-veil";
function veilSvg(W, H, inner) {
  return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none"><defs><filter id="vf" filterUnits="userSpaceOnUse" x="-200" y="-200" width="' + (W + 400) + '" height="' + (H + 400) + '" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="110" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="4" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/></filter>' + inner + "</svg>";
}
function grow(items, dur, done, easeOut) {
  var t0 = null;
  function f(ts) {
    if (!t0) t0 = ts; var t = (ts - t0) / 1000, fin = true;
    items.forEach(function (s) { var p = Math.max(0, Math.min(1, (t - s.delay) / (s.dur || dur))); if (p < 1) fin = false; var e = easeOut ? 1 - Math.pow(1 - p, 3) : (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2); s.el.setAttribute("r", (s.max * e).toFixed(1)); });
    if (!fin) requestAnimationFrame(f); else done && done();
  }
  requestAnimationFrame(f);
}
function dropsAround(x, y, n, seed, spread) { var r = seeded(seed), o = []; for (var i = 0; i < n; i++) { var a = r() * 6.283, d = spread * (.3 + r()); o.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, max: 6 + r() * 40, delay: r() * .25, dur: .4 }); } return o; }

/* leave: ink floods from (x,y) in the project colour, then black, then navigate */
INK.go = function (url, o) {
  o = o || {};
  if (RM) { location.href = url; return; }
  var v = $("#inkveil"), W = innerWidth, H = innerHeight, x = o.x == null ? W / 2 : o.x, y = o.y == null ? H / 2 : o.y;
  var max = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.35;
  var items = dropsAround(x, y, 14, url, 160).map(function (d) { d.fill = o.color || INKC; return d; }).concat([{ x: x, y: y, max: max, delay: 0, dur: 1.05, fill: o.color || INKC }, { x: x, y: y, max: max, delay: .22, dur: 1.05, fill: INKC }]);
  var circles = items.map(function (s) { return '<circle cx="' + s.x.toFixed(1) + '" cy="' + s.y.toFixed(1) + '" r="0" fill="' + s.fill + '"/>'; }).join("");
  v.innerHTML = veilSvg(W, H, '</defs><g filter="url(#vf)">' + circles + "</g>") + (o.title ? '<div class="vt">' + esc(o.title) + "</div>" : "");
  v.classList.add("act");
  var cs = v.querySelectorAll("circle"); items.forEach(function (s, i) { s.el = cs[i]; });
  try { sessionStorage.setItem(VKEY, JSON.stringify({ title: o.title || "", x: x / W, y: y / H })); } catch (e) {}
  setTimeout(function () { var vt = $(".vt", v); if (vt) vt.classList.add("show"); }, 650);
  grow(items, .95, function () { setTimeout(function () { location.href = url; }, o.title ? 380 : 60); }, true);
};

/* arrive: page starts covered in ink (html.veil-in), ink pulls back into holes */
INK.arrive = function (opts) {
  opts = opts || {};
  var data = null; try { data = JSON.parse(sessionStorage.getItem(VKEY) || "null"); sessionStorage.removeItem(VKEY); } catch (e) {}
  var html = document.documentElement;
  if (!data && !opts.force) { html.classList.remove("veil-in"); return; }
  data = data || {};
  var v = $("#inkveil");
  if (RM) { html.classList.remove("veil-in"); v.classList.remove("act"); v.innerHTML = ""; opts.done && opts.done(); return; }
  var W = innerWidth, H = innerHeight, x = W * (data.x != null ? 1 - data.x * .6 - .2 : .5), y = H * .5;
  var max = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.3;
  var r = seeded("arr" + W), items = [{ x: x, y: y, max: max, delay: .05 }];
  for (var i = 0; i < 4; i++) items.push({ x: W * (.1 + r() * .8), y: H * (.1 + r() * .8), max: max * .55, delay: .15 + r() * .2 });
  items = items.concat(dropsAround(x, y, 12, "arrive", 220));
  var circles = items.map(function (s) { return '<circle cx="' + s.x.toFixed(1) + '" cy="' + s.y.toFixed(1) + '" r="0" fill="#000"/>'; }).join("");
  v.innerHTML = veilSvg(W, H, '<mask id="vm" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" fill="#fff"/><g filter="url(#vf)">' + circles + '</g></mask></defs><rect width="' + W + '" height="' + H + '" fill="' + INKC + '" mask="url(#vm)"/>') + (data.title ? '<div class="vt show">' + esc(data.title) + "</div>" : "");
  v.classList.add("act"); html.classList.remove("veil-in");
  var cs = v.querySelectorAll("circle"); items.forEach(function (s, k) { s.el = cs[k]; });
  var vt = $(".vt", v);
  setTimeout(function () {
    if (vt) vt.classList.remove("show");
    opts.start && opts.start();
    grow(items, 1.15, function () { v.classList.remove("act"); v.innerHTML = ""; opts.done && opts.done(); });
  }, data.title ? 250 : 0);
};
/* back/forward cache: never come back to a covered page */
addEventListener("pageshow", function (e) { if (e.persisted) { var v = $("#inkveil"); if (v) { v.classList.remove("act"); v.innerHTML = ""; } document.documentElement.classList.remove("veil-in"); } });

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

/* nav hides on scroll down, shows on scroll up */
INK.autoNav = function (nav) {
  var last = 0;
  addEventListener("scroll", function () { var y = scrollY; if (y > 200 && y > last + 4) nav.classList.add("hide"); else if (y < last - 4 || y < 200) nav.classList.remove("hide"); last = y; }, { passive: true });
};

INK.projectUrl = function (p) { return "project.html?p=" + encodeURIComponent(p.slug || (p.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-")); };
})();
