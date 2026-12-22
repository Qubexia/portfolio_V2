/* ============================================================
   BLACKCODE — Ink engine (shared)
   brush strokes, logo, project prints, reveal-on-enter, page
   transitions and the nav. Motion itself lives in CSS and only
   moves transform/opacity; nothing here runs per frame.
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

/* ================= Brush engine ================= */
var uid = 0;
export function resetBrushIds() { uid = 0; }
var quad = INK.quad = function (p0, p1, p2, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; o.push([a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]); } return o; };
var chain = INK.chain = function (segs) { var o = []; segs.forEach(function (s, i) { o = o.concat(i ? s.slice(1) : s); }); return o; };
/* svg markup: brush body revealed by an animated mask following the centre line */
/* svg markup: brush body revealed by an animated mask following the centre line. The rough edge is in the outline itself:
   an SVG filter would be re-run on every frame of the reveal */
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
  /* still: no drawing-on, so no mask to re-run; the host slides the whole stroke in instead */
  if (o.still) return '<path d="' + shape + '" fill="' + col + '"/>' + streaks;
  return '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-60" y="-60" width="560" height="560"><path class="paint4" pathLength="1" d="' + center + '" stroke="#fff" stroke-width="' + (maxW * 1.5 + 4).toFixed(1) + '" fill="none" stroke-linecap="round" stroke-linejoin="round" style="--d:' + (o.dur || 1) + "s;--delay:" + (o.delay || 0) + 's"/></mask>' +
    '<g mask="url(#' + id + ')"><path d="' + shape + '" fill="' + col + '"/>' + streaks + "</g>";
};
var ensoPts = INK.ensoPts = function (cx, cy, r, a0, sweep, n, seed) { var rnd = seeded(seed), o = []; for (var i = 0; i <= n; i++) { var t = i / n, a = (a0 + sweep * t) * Math.PI / 180, rr = r * (1 + .025 * Math.sin(t * 9 + 1) + t * .05) + (rnd() - .5) * .6; o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return o; };
var ensoW = INK.ensoW = function (t) { return 20 * ss(0, .06, t) * (1 - .5 * t) * (t > .78 ? Math.max(0.05, (1 - t) / .22) : 1) + 1.2; };
var wave = INK.wave = function (w, h, seed, amp) { var r = seeded(seed), o = []; for (var i = 0; i <= 40; i++) { var t = i / 40; o.push([t * w, h * .55 + Math.sin(t * 3.2 + r() * .3) * amp * (1 - t * .4) + (r() - .5) * 1.2]); } return o; };
INK.underline = function (w, h, seed, amp, width, o) { o = o || {}; return brush(wave(w, h, seed, amp), function (t) { return width * ss(0, .06, t) * (1 - .6 * t) + 1; }, o); };
/* dry-brush top edge of a section, laid over the end of the one before it */
INK.edge = function (seed) {
  var r = seeded("edge" + seed), d = "M0 40", lo = 14, x, k, bits = "";
  for (x = 0; x <= 1600; x += 5) { lo = Math.max(5, Math.min(28, lo + (r() - .5) * 5)); d += " L" + x + " " + (lo + r() * 5).toFixed(1); }
  for (k = 0; k < 26; k++) { var bx = 8 + r() * 1450, bw = 20 + r() * 120, by = 2 + r() * 10; bits += "M" + bx.toFixed(0) + " " + by.toFixed(1) + "h" + bw.toFixed(0) + "l-6 " + (1 + r() * 2.4).toFixed(1) + "h-" + (bw * .8).toFixed(0) + "Z"; }
  return '<svg class="edge" viewBox="0 0 1600 40" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + ' L1600 40Z' + bits + '"/></svg>';
};

/* logo: enso + brushed "B" "C"; auto: drawn on once the svg sits under a .in block. Returns total duration */
INK.drawLogo = function (svg, dur0, auto, small, color) {
  var col = color || INKC, bg = col === INKC ? PAPER : INKC, d0 = .1 + dur0 * .75;
  function s(pts, w, dur, delay, o) { return brush(pts, w, Object.assign({ dur: dur, delay: delay, color: col, bg: bg, jit: .12 }, o || {})); }
  var html = s(ensoPts(100, 100, 76, 118, 322, 200, "enso"), ensoW, dur0, .1, { dry: small ? 0 : 9, jit: .22 });
  html += s(quad([70, 64], [69, 100], [67, 138], 40), function (t) { return 10 * ss(0, .1, t) * (1 - .35 * t) + 2.4; }, .24, d0);
  html += s(chain([quad([71, 64], [106, 54], [100, 82], 26), quad([100, 82], [96, 98], [71, 99], 22)]), function (t) { return 7.5 * ss(0, .12, t) * (1 - .5 * t) + 1.6; }, .26, d0 + .18);
  html += s(chain([quad([70, 99], [114, 96], [107, 122], 26), quad([107, 122], [100, 142], [66, 137], 24)]), function (t) { return 9 * ss(0, .1, t) * (1 - .55 * t) + 1.6; }, .28, d0 + .38);
  var c = []; for (var i = 0; i <= 50; i++) { var t = i / 50, a = (-48 - 264 * t) * Math.PI / 180; c.push([127 + Math.cos(a) * 22, 101 + Math.sin(a) * (24 - t * 1.5)]); }
  html += s(c, function (t) { return 10 * ss(0, .08, t) * (1 - .6 * t) * (t > .85 ? (1 - t) / .15 : 1) + 1.4; }, .36, d0 + .6, { dry: small ? 0 : 2 });
  svg.innerHTML = html;
  if (!auto || RM) $$(".paint4", svg).forEach(function (p) { p.style.strokeDashoffset = 0; });
  return d0 + .96;
};

/* ================= Project prints ================= */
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
INK.isMobile = function (p) { return p.kind ? p.kind === "mobile" : /mobile|health/i.test(p.category); };
/* repo screenshots are up to 2880px wide, so they go through the Next image optimizer; uploads come from the API as they are */
function imgSrc(src, w) { return src.indexOf("/work/") === 0 ? "/_next/image?url=" + encodeURIComponent(src) + "&w=" + w + "&q=75" : src; }
/* one screen of a project: the real screenshot, or a hand-drawn stand-in painted when it comes near (drawSketches) */
INK.screen = function (p, src, v, sizes, alt) {
  if (!src) return '<canvas class="scr sk" data-sk="' + esc(p.slug) + '" data-v="' + v + '"' + (alt ? ' role="img" aria-label="' + esc(alt) + '"' : "") + "></canvas>";
  var set = src.indexOf("/work/") === 0 ? ' srcset="' + [384, 640, 828, 1200, 1920].map(function (w) { return imgSrc(src, w) + " " + w + "w"; }).join(",") + '" sizes="' + sizes + '"' : "";
  return '<img class="scr" src="' + esc(imgSrc(src, 828)) + '"' + set + ' alt="' + esc(alt || "") + '" loading="lazy" decoding="async" draggable="false">';
};
/* the project's picture: three phones side by side, or one wide screen */
INK.prints = function (p, big) {
  var m = INK.isMobile(p), src = p.cover || (p.shots || []).slice(0, m ? 3 : 1);
  if (!src.length) src = m ? [null, null, null] : [null];
  return '<span class="prints ' + (m ? "ph" : "wb") + '">' + src.map(function (s, k) { return INK.screen(p, s, k, m ? (big ? "(max-width:900px) 30vw, 24vw" : "(max-width:900px) 30vw, 14vw") : (big ? "90vw" : "(max-width:900px) 90vw, 50vw")); }).join("") + "</span>";
};
/* a broad stroke of the project's colour behind its prints */
INK.swipe = function (p) {
  return '<svg class="swipe" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">' + brush(quad([-20, 150], [170, 20], [420, 70], 90), function (t) { return 92 * ss(0, .06, t) * (1 - .45 * t) + 8; }, { color: p.color, still: true, dry: 9, jit: .12, bg: "rgba(241,236,225,.5)", seed: p.slug }) + "</svg>";
};
INK.drawSketches = function (projects) {
  var cvs = $$("canvas[data-sk]"); if (!cvs.length) return function () {};
  function paint(cv) {
    var p = projects.find(function (q) { return q.slug === cv.getAttribute("data-sk"); }); if (!p) return;
    var m = INK.isMobile(p), w = m ? 180 : 400, h = m ? 390 : 250, v = +cv.getAttribute("data-v"), c;
    cv.width = w * 2; cv.height = h * 2; c = cv.getContext("2d"); c.scale(2, 2); c.lineCap = "round"; c.lineWidth = 1.1; c.strokeStyle = "rgba(12,11,10,.8)";
    (m ? sketchPhone : sketchWeb)(c, 8, 8, w - 16, h - 16, v % 4, p.color || "#888", seeded(p.title + v));
  }
  if (!("IntersectionObserver" in window)) { cvs.forEach(paint); return function () {}; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); paint(e.target); } }); }, { rootMargin: "60% 0px" });
  cvs.forEach(function (cv) { io.observe(cv); });
  return function () { io.disconnect(); };
};

/* a colour field and the text colour that reads on it (4.6:1); bright colours keep ink text instead */
INK.field = function (hex) {
  var n = parseInt(String(hex || "#888888").slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255];
  function onPaper() { var l = c.map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.89 / (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] + 0.05); }
  if (onPaper() < 3) return [hex, INKC];
  while (onPaper() < 4.6) c = c.map(function (v) { return v * 0.97; });
  return ["rgb(" + c.map(Math.round).join(",") + ")", PAPER];
};
/* words that rise out of their own line, one after another */
INK.words = function (t, from) { return String(t || "").split(/\s+/).filter(Boolean).map(function (w, i) { return '<span class="rise"><span style="--i:' + (i + (from || 0)) + '">' + esc(w) + "</span></span>"; }).join(" "); };

/* ================= Reveal: a [data-r] block gets .in once, CSS does the rest ================= */
INK.reveal = function () {
  var els = $$("[data-r]");
  if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return function () {}; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add("in"); } }); }, { rootMargin: "0px 0px -14% 0px" });
  els.forEach(function (el) { io.observe(el); });
  return function () { io.disconnect(); };
};

/* ================= Page transitions: a sheet of ink slides up over the page, and off the next one ================= */
var VKEY = "bc-veil";
function clearVeil() { var v = $("#inkveil"); if (v) { v.className = ""; v.innerHTML = ""; } document.documentElement.classList.remove("veil-in"); }
INK.go = function (url, o) {
  o = o || {};
  if (RM) { location.href = url; return; }
  var v = $("#inkveil"); if (v.classList.contains("act")) return;
  v.style.setProperty("--c", o.color || INKC);
  v.innerHTML = '<i></i><b></b><span class="vt rise"><span>' + esc(o.title) + "</span></span>";
  void v.offsetWidth; v.classList.add("act");
  try { sessionStorage.setItem(VKEY, JSON.stringify({ title: o.title || "" })); } catch (e) {}
  setTimeout(function () { location.href = url; }, 680);
};
INK.arrive = function (start) {
  var data = {}; try { data = JSON.parse(sessionStorage.getItem(VKEY) || "{}"); sessionStorage.removeItem(VKEY); } catch (e) {}
  var v = $("#inkveil");
  if (RM || !v.animate) { clearVeil(); start(); return; }
  v.innerHTML = '<span class="vt">' + esc(data.title) + "</span>"; v.classList.add("cover");
  document.documentElement.classList.remove("veil-in");
  var ease = { duration: 850, delay: 120, easing: "cubic-bezier(.77,0,.175,1)", fill: "both" };
  v.firstChild.animate([{ transform: "none" }, { transform: "translateY(50vh)" }], ease);
  v.animate([{ transform: "none" }, { transform: "translateY(-101%)" }], ease).onfinish = function () { this.cancel(); clearVeil(); };
  setTimeout(start, 420);
};
/* links marked data-ink go through the transition */
INK.bindLinks = function (signal) {
  $$("a[data-ink]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      INK.go(a.getAttribute("href"), { color: a.getAttribute("data-color") || INKC, title: a.getAttribute("data-title") || "" });
    }, { signal: signal });
  });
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
if (hasWindow) addEventListener("pageshow", function (e) { if (e.persisted) clearVeil(); });
