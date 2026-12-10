import { BC } from "./content";
import { INK, resetBrushIds } from "./ink.js";

var I = INK;
var cache = null;

function shown(html) {
  return html.replace(/class="paint"/g, 'class="paint" style="stroke-dashoffset:0"');
}

export function homeContent() {
  if (cache) return cache;
  resetBrushIds();
  var esc = I.esc, seeded = I.seeded, ss = I.ss, ROMAN = I.ROMAN, INKC = I.INKC, PAPER = I.PAPER;

  var w = (BC.tagline || "").split(" "), lines = [], per = Math.ceil(w.length / 3);
  for (var i = 0; i < w.length; i += per) lines.push(w.slice(i, i + per));
  var tagline = lines.map(function (l, n) {
    var txt = esc(l.join(" "));
    if (n === lines.length - 1) txt = "<em>" + txt + "</em>";
    return '<span class="ln"><span style="animation-delay:' + (0.04 + n * 0.08) + 's">' + txt + "</span></span>";
  }).join("");

  var brand = BC.brand || "BLACKCODE", ident = brand.toLowerCase().replace(/[^a-z0-9]/g, "") || "studio", loc = BC.location || "", stats = BC.stats || [];
  var two = (BC.founders || []).length || 2, NUM = ["zero", "one", "two", "three", "four", "five", "six"];
  function camel(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+([a-z0-9])/g, function (_, c) { return c.toUpperCase(); }).replace(/[^a-zA-Z0-9]/g, ""); }
  function str(v, m) { return [['"', "p"], [v, "s", m], ['"', "p"]]; }
  function prop(key, m, val) { return [["  "], [key, "key", m], [": ", "p"]].concat(val, [[",", "p"]]); }
  var codeLines = [[["const", "k"], [" "], [ident, "id", "brand"], [" = {", "p"]],
    prop("people", "people", [[String(two), "num", "two"]]),
    prop("writes", "write", str("every line", "line")),
    prop("draws", "draw", str("every screen", "screen")),
    prop("answers", "answer", str("every email", "email"))]
    .concat(loc ? [prop("based", null, str(loc, "loc"))] : [])
    .concat(stats.map(function (s, n) { var v = String(s.value) + (s.suffix || ""); return prop(camel(s.label), null, s.suffix ? str(v, "s" + n) : [[v, "num", "s" + n]]); }))
    .concat([[["};", "p"]]]);
  var code = codeLines.map(function (l, n) {
    return '<span class="ln"><span class="n">' + (n + 1) + "</span>" + l.map(function (t) {
      return '<span class="t' + (t[1] ? " " + t[1] : "") + '"' + (t[2] ? ' data-m="' + t[2] + '"' : "") + ">" + esc(t[0]) + "</span>";
    }).join("") + "</span>";
  }).join("");
  function W(t, m, em) { return '<span class="w"' + (m ? ' data-m="' + m + '"' : "") + ">" + (em ? "<em>" + esc(t) + "</em>" : esc(t)) + "</span>"; }
  function N(s) { return s.split(" ").map(function (word) { return W(word); }).join(" "); }
  var prose = N("Small by design.") + " " + W(brand, "brand", 1) + " " + N("is") + " " + W(NUM[two] || String(two), "two") + " " + W("people", "people") + " " + N("who") + " " +
    W("write", "write") + " " + W("every line", "line") + W(",") + " " + W("draw", "draw") + " " + W("every screen", "screen") + " " + N("and") + " " + W("answer", "answer") + " " + W("every email", "email") +
    (loc ? " " + N("—") + " " + W(loc, "loc") : "") + W(".");
  var ledger = stats.map(function (s, n) { return "<div><dt>" + esc(s.label) + '</dt><dd data-m="s' + n + '">' + esc(String(s.value) + (s.suffix || "")) + "</dd></div>"; }).join("");

  var SV = BC.services || [], R = "#ec7357";
  function wf(width) { return function (t) { return width * (0.55 + 0.45 * ss(0, 0.08, t)) * (1 - 0.3 * t) + 0.7; }; }
  function st(pts, width, dur, dl, col) { return I.brush(pts, wf(width), { dur: dur, delay: dl, color: col || PAPER, filter: "roughen", jit: 0.12 }).replace(/class="paint"/g, 'class="paint3"'); }
  function ln(a, b, dur, dl, width, col) { var r = seeded(a.join() + b.join()); return st(I.quad(a, [(a[0] + b[0]) / 2 + (r() - 0.5) * 4, (a[1] + b[1]) / 2 + (r() - 0.5) * 4], b, 14), width || 3, dur, dl, col); }
  function box(x, y, bw, h, dur, dl, lw) {
    return st(I.chain([I.quad([x, y], [x + bw / 2, y - 1.5], [x + bw, y], 10), I.quad([x + bw, y], [x + bw + 1.5, y + h / 2], [x + bw, y + h], 10),
      I.quad([x + bw, y + h], [x + bw / 2, y + h + 1.5], [x, y + h], 10), I.quad([x, y + h], [x - 1.5, y + h / 2], [x, y + 2], 10)]), lw || 3, dur, dl);
  }
  function ring(cx, cy, rad, dur, dl, col, lw) { return st(I.ensoPts(cx, cy, rad, 200, 340, 40, "r" + cx + "_" + cy), lw || 2.6, dur, dl, col); }
  function dot(cx, cy, rad, col, dl, cls) { return '<circle class="f' + (cls ? " " + cls : "") + '" cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + col + '" style="--delay:' + dl + 's"/>'; }
  function mover(d, dur, at, rad, end) { return '<circle class="mv" r="' + rad + '" fill="' + R + '" opacity="0" data-at="' + at + '"' + (end ? ' data-end="' + end + '"' : "") + '><animateMotion path="' + d + '" dur="' + dur + 's" begin="indefinite" repeatCount="3" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.77 0 0.175 1"/></circle>'; }
  function range(n, f) { var o = ""; for (var k = 0; k < n; k++) o += f(k); return o; }
  var SK = {
    web: function () {
      return box(20, 20, 320, 180, 0.7, 0, 3.2) + ln([20, 46], [340, 46], 0.3, 0.5, 2.4) + dot(34, 33, 3.2, PAPER, 0.6) + dot(45, 33, 3.2, PAPER, 0.65) + dot(56, 33, 3.2, PAPER, 0.7) +
        ln([92, 46], [92, 200], 0.25, 0.6, 2.2) + range(3, function (k) { return ln([34, 70 + k * 20], [78, 70 + k * 20], 0.18, 0.75 + k * 0.06, 2); }) +
        range(6, function (k) { var x = 120 + k * 38, h = [50, 80, 62, 110, 90, 128][k]; return ln([x, 184], [x, 184 - h], 0.3, 0.9 + k * 0.07, k === 3 ? 9 : 6, k === 3 ? R : PAPER); });
    },
    mobile: function () {
      return box(128, 10, 104, 200, 0.7, 0, 3.2) + ln([166, 24], [194, 24], 0.15, 0.45, 2.2) +
        range(4, function (k) { var y = 56 + k * 34; return ring(150, y + 4, 7, 0.25, 0.55 + k * 0.1, k === 1 ? R : PAPER, 2.2) + (k === 1 ? dot(150, y + 4, 4.5, R, 0.75) : "") + ln([164, y], [214, y], 0.2, 0.6 + k * 0.1, 2.2) + ln([164, y + 10], [198, y + 10], 0.18, 0.65 + k * 0.1, 1.8); }) +
        ln([128, 186], [232, 186], 0.25, 1, 2) + dot(150, 198, 2.5, PAPER, 1.1) + dot(180, 198, 2.5, R, 1.15) + dot(210, 198, 2.5, PAPER, 1.2) +
        box(26, 64, 84, 42, 0.4, 1.1, 2.2) + ln([38, 79], [98, 79], 0.15, 1.3, 2) + ln([38, 92], [76, 92], 0.12, 1.36, 1.8);
    },
    system: function () {
      return '<rect class="f" x="32" y="95" width="296" height="30" fill="' + R + '" style="--delay:1s;--fo:.85"/>' +
        box(30, 30, 300, 160, 0.7, 0) + ln([30, 62], [330, 62], 0.3, 0.45, 2.6) + range(3, function (k) { return ln([30, 94 + k * 32], [330, 94 + k * 32], 0.25, 0.55 + k * 0.08, 1.6); }) +
        range(2, function (k) { return ln([120 + k * 110, 30], [120 + k * 110, 190], 0.25, 0.7 + k * 0.08, 1.6); }) +
        [[44, 96], [134, 200], [244, 300]].map(function (c, k) { return ln([c[0], 46], [c[1], 46], 0.15, 0.85 + k * 0.05, 3) + range(4, function (r) { return ln([c[0], 78 + r * 32], [c[0] + (c[1] - c[0]) * (0.5 + 0.4 * ((r + k) % 3) / 2), 78 + r * 32], 0.12, 1.05 + r * 0.06 + k * 0.03, 1.8, r === 1 ? PAPER : "rgba(241,236,225,.7)"); }); }).join("");
    },
    design: function () {
      var c = "M40 196 C140 196 170 28 320 28", pts = [];
      for (var k = 0; k <= 40; k++) { var t = k / 40, u = 1 - t; pts.push([u * u * u * 40 + 3 * u * u * t * 140 + 3 * u * t * t * 170 + t * t * t * 320, u * u * u * 196 + 3 * u * u * t * 196 + 3 * u * t * t * 28 + t * t * t * 28]); }
      return ln([40, 196], [40, 24], 0.3, 0, 2) + ln([40, 196], [330, 196], 0.3, 0.1, 2) + st(pts, 3.4, 0.7, 0.35) + ln([40, 196], [140, 196], 0.2, 0.9, 1.2, R) + ln([320, 28], [170, 28], 0.2, 0.95, 1.2, R) +
        dot(140, 196, 4.5, R, 1) + dot(170, 28, 4.5, R, 1.05) + dot(40, 196, 3.5, PAPER, 0.4) + dot(320, 28, 3.5, PAPER, 1) + mover(c, 1.4, 1.2, 7, "320,28");
    },
    api: function () {
      var L = [50, 110, 170], Rt = [70, 150];
      return ring(180, 110, 24, 0.4, 0, PAPER, 3) + dot(180, 110, 9, R, 0.4) +
        L.map(function (y, n) { return ring(50, y, 12, 0.3, 0.15 + n * 0.08, PAPER, 2.2) + ln([62, y], [156, 110], 0.3, 0.55 + n * 0.08, 2) + mover("M62 " + y + " L156 110", 0.9, 1.3 + n * 0.3, 4); }).join("") +
        Rt.map(function (y, n) { return ring(310, y, 12, 0.3, 0.3 + n * 0.08, PAPER, 2.2) + ln([204, 110], [298, y], 0.3, 0.7 + n * 0.08, 2) + mover("M204 110 L298 " + y, 0.9, 1.5 + n * 0.35, 4); }).join("");
    },
    cloud: function () {
      return st(I.chain([I.quad([90, 110], [78, 70], [125, 72], 14), I.quad([125, 72], [140, 32], [185, 50], 14), I.quad([185, 50], [226, 28], [245, 70], 14),
        I.quad([245, 70], [288, 72], [275, 110], 14), I.quad([275, 110], [180, 117], [90, 110], 18)]), 3.2, 0.8, 0) +
        range(3, function (k) { var y = 138 + k * 22; return box(140, y, 80, 18, 0.3, 0.6 + k * 0.12, 2.4) + dot(152, y + 9, 3, R, 1 + k * 0.1, "led") + ln([166, y + 9], [206, y + 9], 0.15, 0.9 + k * 0.1, 1.6); }) +
        ln([180, 134], [180, 100], 0.25, 1.1, 2.4) + ln([170, 112], [180, 100], 0.12, 1.3, 2.4) + ln([190, 112], [180, 100], 0.12, 1.32, 2.4);
    }
  };
  var svc = SV.map(function (s, n) {
    return '<div class="svc" role="listitem"><span class="ink" aria-hidden="true"></span>' +
      '<h3><button class="svc-b" type="button" id="svcB' + n + '" aria-expanded="false" aria-controls="svcP' + n + '"><span class="rn">' + (ROMAN[n] || n + 1) + ".</span><span>" + esc(s.title) + '</span><span class="pm" aria-hidden="true"></span></button></h3>' +
      '<div class="svc-p" id="svcP' + n + '" role="region" aria-labelledby="svcB' + n + '"><div><div class="svc-in"><svg class="sk" viewBox="0 0 360 220" aria-hidden="true">' + (SK[s.icon] || SK.web)() + "</svg><p>" + esc(s.desc) + "</p></div></div></div></div>";
  }).join("");

  var words = SV.map(function (s) { return s.title; });
  function dotSpan(n) {
    var svg = I.brush(I.ensoPts(100, 100, 70, 100 + n * 40, 320, 80, "bd" + (n % 4)), function (t) { return 34 * ss(0, 0.06, t) * (1 - 0.5 * t) * (t > 0.8 ? (1 - t) / 0.2 : 1) + 3; }, { color: n % 2 ? INKC : "#c63a22", filter: "roughen" });
    return "<span>" + esc(words[n % words.length]) + '<svg viewBox="0 0 200 200" class="bdot">' + shown(svg) + "</svg></span>";
  }
  var bandA = "", bandB = "", count = words.length * 3;
  for (var d = 0; d < count; d++) bandA += dotSpan(d);
  for (var e = count; e < count * 2; e++) bandB += dotSpan(e);

  var P = BC.projects || [];
  var years = P.map(function (p) { return +p.year; }).filter(Boolean);
  var count = String(P.length).padStart(2, "0"), span = years.length ? Math.min.apply(null, years) + " — " + Math.max.apply(null, years) : "";
  var rail = P.map(function (p, n) { return '<li><a href="#pj-' + esc(p.slug) + '" data-i="' + n + '"><span class="n">' + String(n + 1).padStart(2, "0") + "</span><span>" + esc(p.title) + "</span></a></li>"; }).join("");
  var cards = P.map(function (p, n) {
    var k = 0, fx = function () { return ' class="fx" style="--i:' + (k++) + '"'; };
    var words = String(p.title || "").split(" ").map(function (t, i) { return '<span class="w"><span style="--i:' + i + '">' + esc(t) + "</span></span>"; }).join(" ");
    return '<a class="sheet" id="pj-' + esc(p.slug) + '" href="' + I.projectUrl(p) + '" data-ink data-color="' + esc(p.color) + '" data-title="' + esc(p.title) + '" data-cursor="Read the case" style="--k:' + n + ";--c:" + esc(p.color) + '">' +
      '<div class="pg"><div class="card" data-tear="a' + n + '">' +
      '<div class="thumb"><canvas data-i="' + n + '"></canvas><div class="spread"></div><div class="spread k"></div></div>' +
      '<div class="meta"><div' + fx() + '><div class="top"><span><b>No. ' + String(n + 1).padStart(2, "0") + "</b> / " + count + "</span><span>" + esc(p.category) + " · " + esc(p.year) + "</span></div></div>" +
      "<h3>" + words + "</h3><p" + fx() + ">" + esc(p.desc) + "</p>" +
      "<dl class=\"res fx\" style=\"--i:" + (k++) + '">' + (p.results || []).slice(0, 3).map(function (r) { return "<div><dt>" + esc(r.label) + '</dt><dd data-to="' + (+r.value || 0) + '" data-suffix="' + esc(r.suffix || "") + '">0' + esc(r.suffix || "") + "</dd></div>"; }).join("") + "</dl>" +
      '<div class="ft fx" style="--i:' + (k++) + '"><div class="tg">' + (p.tags || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + '</div><span class="read">Read the case <i aria-hidden="true">→</i></span></div>' +
      '</div><span class="dim" aria-hidden="true"></span></div></div></a>';
  }).join("");

  var PR = BC.process || [], NP = PR.length;
  function sengai(k) {
    var shapes = [
      function () { return I.brush(I.ensoPts(65, 65, 48, 110, 330, 90, "sg0"), function (t) { return 13 * ss(0, 0.06, t) * (1 - 0.5 * t) * (t > 0.8 ? (1 - t) / 0.2 : 1) + 1.5; }, { dur: 1.1, filter: "roughen", color: INKC, dry: 3 }); },
      function () { var p = I.chain([I.quad([65, 12], [40, 55], [12, 112], 20), I.quad([12, 112], [65, 114], [118, 110], 20), I.quad([118, 110], [92, 60], [67, 16], 20)]); return I.brush(p, function (t) { return 11 * ss(0, 0.05, t) * (1 - 0.4 * t) + 1.6; }, { dur: 1.2, filter: "roughen", color: INKC, dry: 2 }); },
      function () { var p = I.chain([I.quad([14, 16], [65, 13], [116, 17], 16), I.quad([116, 17], [118, 65], [115, 114], 16), I.quad([115, 114], [65, 117], [15, 113], 16), I.quad([15, 113], [12, 65], [16, 20], 16)]); return I.brush(p, function (t) { return 11 * ss(0, 0.05, t) * (1 - 0.45 * t) + 1.6; }, { dur: 1.3, filter: "roughen", color: INKC, dry: 2 }); },
      function () { var p = I.quad([4, 70], [65, 56], [126, 66], 40); return I.brush(p, function (t) { return 18 * ss(0, 0.08, t) * (1 - 0.6 * t) + 1.5; }, { dur: 0.9, filter: "roughen", color: "#c63a22", dry: 4 }); }
    ];
    return (shapes[k % 4])().replace(/class="paint"/g, 'class="scrub"');
  }
  var SHAPE = ["Circle", "Triangle", "Square", "Line"];
  var steps = PR.map(function (s, n) {
    var words = String(s.title || "").split(" ").map(function (t, i) { return '<span class="w"><span style="--i:' + i + '">' + esc(t) + "</span></span>"; }).join(" ");
    return '<li class="hz-step"><span class="hz-num" aria-hidden="true">' + String(n + 1).padStart(2, "0") + "</span>" +
      '<svg class="hz-shape" viewBox="-12 -12 154 154" aria-hidden="true">' + sengai(n) + "</svg>" +
      '<div class="hz-txt"><div class="no fx" style="--i:0"><b>' + (ROMAN[n] || n + 1) + ".</b>" + SHAPE[n % 4] + "</div><h3>" + words + '</h3><p class="fx" style="--i:1">' + esc(s.desc) + "</p></div></li>";
  }).join("");
  var tabs = PR.map(function (s, n) { return '<button class="hz-tab" type="button"><span>' + (ROMAN[n] || n + 1) + ".</span>" + esc(s.title) + "</button>"; }).join("");

  /* team: founder one on the left, the shared enso, founder two on the right; a third founder would wrap below */
  var HAND = ["The left hand", "The right hand"];
  var fds = (BC.founders || []).map(function (f, n) {
    var words = String(f.name || "").split(" ").map(function (t, i) { return '<span class="w"><span style="--i:' + i + '">' + esc(t) + "</span></span>"; }).join(" ");
    return '<article class="fd ' + (n % 2 ? "fd-b" : "fd-a") + '"><div class="hand fx" style="--i:0">' + esc(HAND[n] || "Another hand") + "</div><h3>" + words + '</h3><div class="role fx" style="--i:1">' + esc(f.role) +
      '</div><p class="fx" style="--i:2">' + esc(f.bio) + '</p><ul class="fd-sk fx" style="--i:3">' + (f.skills || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></article>";
  });
  function arm(a0, col, dl, seed) {
    return '<svg class="arm" viewBox="0 0 400 400">' + I.brush(I.ensoPts(200, 200, 150, a0, -178, 90, seed), function (t) { return 26 * ss(0, 0.05, t) * (1 - 0.55 * t) + 2.4; }, { dur: 1.1, delay: dl, color: col, filter: "roughen", dry: 3, bg: INKC }).replace(/class="paint"/g, 'class="paint4"') + "</svg>";
  }
  var enso = '<div class="duo-enso" aria-hidden="true">' + arm(268, PAPER, 0, "duoA") + arm(88, "#c63a22", 0.28, "duoB") + '<div class="seal">' + esc(BC.short || "") + "</div></div>";
  var team = (fds[0] || "") + enso + fds.slice(1).join("");
  var stack = (BC.stack || []).map(function (t, n) { return '<li class="tl" style="--i:' + n + '"><div class="spread"></div><div class="spread k"></div><span class="ix">' + String(n + 1).padStart(2, "0") + '</span><span class="nm">' + esc(t) + "</span></li>"; }).join("");
  var quotes = (BC.testimonials || []).map(function (t, n) {
    var words = String(t.quote || "").split(/\s+/).map(function (w) { return '<span class="qw">' + esc(w) + "</span>"; }).join(" ");
    return '<figure class="q"><span class="qm" aria-hidden="true">“</span><blockquote>' + words + "</blockquote><figcaption><b>" + String(n + 1).padStart(2, "0") + "</b>" + esc(t.name) + " — " + esc(t.company) + "</figcaption></figure>";
  }).join("");
  var mailU = I.underline(400, 26, "mail", 4, 8, { dur: 0.7, delay: 0.9, color: PAPER, filter: "dry" }).replace(/class="paint"/g, 'class="paint4"');

  cache = { tagline: tagline, codeFile: ident + ".ts", code: code, prose: prose, ledger: ledger, svc: svc, bandA: bandA, bandB: bandB, rail: rail, count: count, span: span, cards: cards, steps: steps, tabs: tabs, team: team, stack: stack, quotes: quotes, mailU: mailU };
  return cache;
}

export function mountHome() {
  var $ = I.$, $$ = I.$$, RM = I.RM, INKC = I.INKC;
  if (!$("#hero")) return function () {};
  var ac = new AbortController(), signal = ac.signal, timers = [], dead = false, bandRAF = 0;
  function listen(t, ev, fn, opt) { t.addEventListener(ev, fn, Object.assign({ signal: signal }, opt || {})); }
  function later(fn, ms) { var id = setTimeout(function () { if (!dead) fn(); }, ms); timers.push(id); return id; }
  I.setup();
  var html = document.documentElement, P = BC.projects || [];
  var mailSvg = $("#mailU");
  if (mailSvg && !mailSvg.querySelector("path")) mailSvg.innerHTML = homeContent().mailU;

  var studio = (function () {
    var root = $("#studio"), caret = document.createElement("i"), ran = false; caret.className = "caret";
    function morph() {
      var src = {}; $$("#codeSrc [data-m]").forEach(function (c) { src[c.getAttribute("data-m")] = c; });
      var fly = $$("#prose [data-m],#ledger [data-m]").map(function (el) {
        var c = src[el.getAttribute("data-m")]; if (!c) return null;
        var a = c.getBoundingClientRect(), b = el.getBoundingClientRect(), s = parseFloat(getComputedStyle(c).fontSize) / parseFloat(getComputedStyle(el).fontSize);
        return { el: el, x: a.left - b.left, y: a.top + a.height / 2 - b.top - b.height * s / 2, s: s };
      }).filter(Boolean);
      caret.remove(); root.classList.add("morph");
      fly.forEach(function (f, k) {
        var d = Math.min(k, 10) * 28;
        f.el.animate([{ transform: "translate(" + f.x.toFixed(1) + "px," + f.y.toFixed(1) + "px) scale(" + f.s.toFixed(3) + ")" }, { transform: "none" }],
          { duration: 820, delay: d, easing: "cubic-bezier(0.77,0,0.175,1)", fill: "backwards" });
        f.el.animate([{ opacity: 0.35, filter: "blur(4px)" }, { opacity: 1, filter: "blur(2px)", offset: 0.2 }, { opacity: 1, filter: "blur(0px)" }],
          { duration: 820, delay: d, fill: "backwards" });
      });
      $$("#prose .w:not([data-m]),#ledger dt").forEach(function (el, k) {
        el.animate([{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)" }],
          { duration: 520, delay: 540 + Math.min(k, 14) * 30, easing: "cubic-bezier(0.23,1,0.32,1)", fill: "backwards" });
      });
      later(function () {
        var stg = $(".stage", root), h0 = stg.offsetHeight; root.classList.add("done"); var h1 = stg.offsetHeight;
        if (Math.abs(h0 - h1) > 1) stg.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 420, easing: "cubic-bezier(0.23,1,0.32,1)" });
      }, 1500);
    }
    return function run() {
      if (ran) return; ran = true;
      if (RM) { root.classList.add("morph", "done"); return; }
      var toks = $$("#codeSrc .t"), i = 0, first = $("#codeSrc .ln"); first.classList.add("on"); first.insertBefore(caret, first.children[1]);
      function type() {
        if (i >= toks.length) { later(morph, 380); return; }
        var tk = toks[i++], ln = tk.parentNode; ln.classList.add("on"); tk.classList.add("on"); ln.insertBefore(caret, tk.nextSibling);
        later(type, i < toks.length && toks[i].parentNode !== ln ? 55 : (tk.textContent.trim() ? 18 : 0));
      }
      later(type, 650);
    };
  })();

  var svcReveal = (function () {
    var rows = $$("#svc .svc"), hoverRow = null;
    function reach(row, x, y, h) {
      var w = row.offsetWidth, d = Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
      row.style.setProperty("--x", x.toFixed(0) + "px"); row.style.setProperty("--y", y.toFixed(0) + "px"); row.style.setProperty("--s", (d / 20 * 1.08).toFixed(1)); row._x = x; row._y = y;
    }
    function paint(row) { var on = row === hoverRow || row.classList.contains("open"); if (on && !row.classList.contains("inked")) I.plop(0.22); row.classList.toggle("inked", on); }
    function movers(row, on) {
      (row._t || []).forEach(clearTimeout); row._t = [];
      $$(".mv", row).forEach(function (c) {
        var a = c.firstChild;
        if (!on) { if (a.endElement) try { a.endElement(); } catch (e) {} c.setAttribute("opacity", "0"); return; }
        if (RM) { var end = c.getAttribute("data-end"); if (end) { end = end.split(","); c.setAttribute("cx", end[0]); c.setAttribute("cy", end[1]); c.setAttribute("opacity", "1"); } return; }
        row._t.push(setTimeout(function () { if (dead) return; c.setAttribute("opacity", "1"); if (a.beginElement) a.beginElement(); }, (+c.getAttribute("data-at") || 0) * 1000));
      });
    }
    function set(i, x, y) {
      rows.forEach(function (row, k) {
        var on = k === i; if (on === row.classList.contains("open")) return;
        var b = $(".svc-b", row); b.setAttribute("aria-expanded", String(on));
        if (on) { var r = row.getBoundingClientRect(); reach(row, x == null ? 40 : x - r.left, y == null ? b.offsetHeight / 2 : y - r.top, b.offsetHeight + $(".svc-in", row).offsetHeight); }
        else reach(row, row._x || 40, row._y || b.offsetHeight / 2, b.offsetHeight);
        row.classList.toggle("open", on); movers(row, on); paint(row);
      });
    }
    var touched = false;
    rows.forEach(function (row, i) {
      var b = $(".svc-b", row);
      listen(b, "click", function (e) { touched = true; if (row.classList.contains("open")) set(-1); else if (e.detail) set(i, e.clientX, e.clientY); else set(i); });
      listen(row, "pointerenter", function (e) {
        if (e.pointerType !== "mouse") return; hoverRow = row;
        if (!row.classList.contains("open")) { var r = row.getBoundingClientRect(); reach(row, e.clientX - r.left, e.clientY - r.top, row.offsetHeight); }
        paint(row);
      });
      listen(row, "pointerleave", function () { if (hoverRow === row) hoverRow = null; paint(row); });
    });
    listen(window, "resize", function () { rows.forEach(function (row) { if (row.classList.contains("open")) reach(row, row._x, row._y, row.offsetHeight); }); });
    return function () { if (rows.length) later(function () { if (!touched) set(0); }, RM ? 0 : 750); };
  })();

  var sheets = $$("#arcStack .sheet"), railA = $$("#arcRail a"), arcProg = $("#arcProg"), mqA = matchMedia("(max-width:900px)");
  sheets.forEach(function (sh) { sh._pg = $(".pg", sh); sh._dim = $(".dim", sh); sh._d = 0; I.spreadOnHover(sh, $(".thumb", sh)); });
  /* one canvas per task: painting all ten at once blocked the page for ~150ms (600ms+ on slow phones) */
  var paintQ = [], paintT = 0;
  function drainPaint() { paintT = 0; var fn = paintQ.shift(); if (fn) fn(); if (paintQ.length) paintT = later(drainPaint, 0); }
  function queuePaint(fn) { paintQ.push(fn); if (!paintT) paintT = later(drainPaint, 0); }
  function paintSheets() {
    sheets.forEach(function (sh) { var cv = $("canvas", sh); queuePaint(function () { I.paintThumb(cv, P[+cv.getAttribute("data-i")], { multi: true }); }); });
    I.tear(sheets.map(function (sh) { return $(".card", sh); }));
  }
  function enterSheet(sh) {
    if (sh.classList.contains("in")) return; sh.classList.add("in");
    $$("[data-to]", sh).forEach(function (el) { el.setAttribute("data-count", el.getAttribute("data-to")); });
    I.countIn(sh);
  }
  var sheetIO = null;
  if (RM || !("IntersectionObserver" in window)) sheets.forEach(enterSheet);
  else {
    sheetIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { sheetIO.unobserve(e.target); enterSheet(e.target); } }); }, { rootMargin: "0px 0px -22% 0px" });
    sheets.forEach(function (sh) { sheetIO.observe(sh); });
  }
  /* each sheet is sticky; how far the ones after it have slid over it (0..3 sheets) sinks it: smaller, darker */
  var stuck = [], arcCur = -1;
  function measureArc() { stuck = sheets.map(function (sh) { return parseFloat(getComputedStyle(sh).top) || 0; }); }
  function onArc() {
    if (!sheets.length || !stuck.length) return;
    var vh = innerHeight, flat = RM || mqA.matches;
    var cov = sheets.map(function (sh, k) { return Math.max(0, Math.min(1, 1 - (sh.getBoundingClientRect().top - stuck[k]) / Math.max(1, vh - stuck[k]))); });
    var cur = 0, d = 0;
    for (var k = sheets.length - 1; k >= 0; k--) {
      if (cur === 0 && cov[k] > 0.5) cur = k;
      var sh = sheets[k], dk = flat ? 0 : Math.min(3, d);
      if (Math.abs(dk - sh._d) > 0.001) {
        sh._d = dk;
        sh._pg.style.transform = dk ? "translate3d(0," + (-dk * 9).toFixed(1) + "px,0) scale(" + (1 - dk * 0.045).toFixed(4) + ")" : "";
        sh._dim.style.opacity = dk ? Math.min(0.72, dk * 0.34).toFixed(3) : "";
      }
      d += cov[k];
    }
    if (arcProg) arcProg.style.transform = "scaleY(" + (sheets.length > 1 ? Math.min(1, (d - cov[0]) / (sheets.length - 1)) : 1).toFixed(4) + ")";
    if (cur !== arcCur) { arcCur = cur; railA.forEach(function (a, i) { a.classList.toggle("on", i === cur); if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
  }
  railA.forEach(function (a, i) {
    listen(a, "click", function (e) {
      e.preventDefault();
      var s0 = sheets[0], step = s0.offsetHeight + parseFloat(getComputedStyle(s0).marginBottom);
      scrollTo({ top: $("#arcStack").getBoundingClientRect().top + scrollY + i * step - stuck[i] + 1, behavior: RM ? "auto" : "smooth" });
    });
  });

  /* Method: a handscroll. The pinned track pans sideways as the page scrolls; each movement's brush shape draws as it nears the middle */
  var hz = $("#hz"), hzTrack = $("#hzTrack"), hzSteps = $$("#hzTrack .hz-step"), hzTabs = $$("#hzTabs .hz-tab"), hzFill = $("#hzFill"), hzNow = $("#hzNow"),
    hzNib = $("#hzNib"), hzThread = $("#hzThread"), mqM = matchMedia("(max-width:900px), (prefers-reduced-motion: reduce)"), hzW = 0, hzSpan = 1, hzCur = -2;
  var NPR = hzSteps.length, ROMN = function (i) { return I.ROMAN[i] || String(i + 1); };
  hzSteps.forEach(function (st) { st._num = $(".hz-num", st); st._ink = $$(".scrub", st); st._q = -1; });
  function waveY(u) { return 20 + Math.sin(u * 23) * 5 + Math.sin(u * 9 + 1) * 4; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sizeHZ() {
    if (mqM.matches || !hz) { if (hz) { hz.style.height = ""; hzTrack.style.transform = ""; hzSteps.forEach(function (st) { st._num.style.transform = ""; st._q = -1; }); } hzW = 0; return; }
    hzSteps.forEach(function (st) { st._ink.forEach(function (p) { p.getAnimations().forEach(function (an) { an.cancel(); }); }); });
    hzW = hzTrack.scrollWidth; hzSpan = Math.max(1, hzW - innerWidth);
    hz.style.height = (hzSpan + innerHeight) + "px";
    hzSteps.forEach(function (st) { st._x = st.offsetLeft; st._w = st.offsetWidth; });
    var th = hzThread.getBoundingClientRect().height, d = [];
    for (var k = 0; k <= 240; k++) { var u = k / 240; d.push((u * hzW).toFixed(1) + " " + (waveY(u) / 40 * th).toFixed(2)); }
    hzThread.setAttribute("viewBox", "0 0 " + hzW + " " + th);
    hzThread.innerHTML = '<path pathLength="1" d="M' + d.join(" L") + '"/>';
    hzThread._p = hzThread.firstChild; hzThread._h = th;
    onHZ();
  }
  function onHZ() {
    if (!hzW || mqM.matches) return;
    var vw = innerWidth, x = clamp01(-hz.getBoundingClientRect().top / hzSpan) * hzSpan, head = clamp01((x + vw * 0.5) / hzW), cur = -1;
    hzTrack.style.transform = "translate3d(" + (-x).toFixed(1) + "px,0,0)";
    hzThread._p.style.strokeDashoffset = (1 - head).toFixed(4);
    hzNib.style.transform = "translate3d(0," + (waveY(head) / 40 * hzThread._h).toFixed(1) + "px,0)";
    hzSteps.forEach(function (st, i) {
      var sx = st._x - x, q = clamp01((vw - sx) / (vw * 0.5 + st._w * 0.5));
      if (sx < vw * 0.5) cur = i;
      if (Math.abs(q - st._q) > 0.0005) { st._q = q; var e = 1 - Math.pow(1 - q, 2); st._ink.forEach(function (p) { p.style.strokeDashoffset = (1 - e).toFixed(4); }); }
      if (sx < vw && sx > -st._w) st._num.style.transform = "translate3d(" + ((sx + st._w * 0.5 - vw * 0.5) * -0.14).toFixed(1) + "px,-50%,0)";
    });
    hzFill.style.transform = "scaleX(" + (NPR ? clamp01((cur + 1) / NPR) : 0).toFixed(3) + ")";
    if (cur !== hzCur) {
      hzCur = cur; hzTabs.forEach(function (t, i) { t.classList.toggle("on", i === cur); if (i === cur) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current"); });
      hzNow.textContent = (cur < 0 ? "—" : ROMN(cur)) + " / " + ROMN(NPR - 1);
    }
  }
  hzTabs.forEach(function (t, i) {
    listen(t, "click", function () {
      var st = hzSteps[i]; if (!st || !hzW) return;
      var x = Math.max(0, Math.min(hzSpan, st._x - (innerWidth - st._w) * 0.5));
      scrollTo({ top: hz.getBoundingClientRect().top + scrollY + x, behavior: RM ? "auto" : "smooth" });
    });
  });
  /* words rise once per movement; on phones (stacked, no pan) the shape also draws then */
  var hzIO = null;
  function enterStep(st) {
    st.classList.add("in");
    if (mqM.matches && !RM) st._ink.forEach(function (p) { p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, delay: 150, easing: "cubic-bezier(0.23,1,0.32,1)", fill: "forwards" }); });
  }
  if (RM || !("IntersectionObserver" in window)) hzSteps.forEach(enterStep);
  else {
    hzIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { hzIO.unobserve(e.target); enterStep(e.target); } }); }, { rootMargin: "0px -30% -20% 0px" });
    hzSteps.forEach(function (st) { hzIO.observe(st); });
  }
  listen(mqM, "change", sizeHZ);

  /* team: the two halves of the enso draw, the seal stamps, each founder slides out from the middle; the enso leans toward the pointer */
  var teamG = $("#teamGrid"), teamIO = null, enRAF = 0;
  if (teamG) {
    if (RM || !("IntersectionObserver" in window)) teamG.classList.add("in");
    else { teamIO = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { teamIO.disconnect(); teamG.classList.add("in"); } }, { rootMargin: "0px 0px -25% 0px" }); teamIO.observe(teamG); }
    var ens = $(".duo-enso", teamG), enT = 0, enC = 0;
    if (ens && !RM && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var enTick = function () { enRAF = 0; if (dead) return; enC += (enT - enC) * 0.08; ens.style.transform = "rotate(" + enC.toFixed(2) + "deg)"; if (Math.abs(enT - enC) > 0.01) enRAF = requestAnimationFrame(enTick); };
      listen(teamG, "pointermove", function (e) { var r = teamG.getBoundingClientRect(); enT = ((e.clientX - r.left) / r.width - 0.5) * 10; if (!enRAF) enRAF = requestAnimationFrame(enTick); });
      listen(teamG, "pointerleave", function () { enT = 0; if (!enRAF) enRAF = requestAnimationFrame(enTick); });
    }
  }

  /* tools: cells rise in order, ink spreads in the one under the pointer. words: each quote soaks in word by word as it is scrolled through */
  var spec = $("#spec"), specIO = null;
  if (spec) {
    $$(".tl", spec).forEach(function (c) { I.spreadOnHover(c, c); });
    if (RM || !("IntersectionObserver" in window)) spec.classList.add("in");
    else { specIO = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { specIO.disconnect(); spec.classList.add("in"); } }, { rootMargin: "0px 0px -15% 0px" }); specIO.observe(spec); }
  }
  var qs = $$("#quotes .q").map(function (q) { return { el: q, w: $$(".qw", q), k: -1 }; });
  function onQuotes() {
    var vh = innerHeight;
    qs.forEach(function (q) {
      var r = q.el.getBoundingClientRect(), n = q.w.length;
      if (r.top > vh || r.bottom < 0) return;
      var k = RM ? n : Math.min(n, Math.round(Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.3))) * n * 1.15));
      if (k === q.k) return; q.k = k;
      q.w.forEach(function (w, i) { w.classList.toggle("on", i < k); });
      q.el.classList.toggle("seen", k > 0); q.el.classList.toggle("done", k >= n);
    });
  }

  /* contact: the address and colophon rise when reached; the wordmark soaks up ink as the page runs out, then the seal stamps */
  var ctIO = null, ctIn = $$("#contact [data-in]"), mark = $("#ctMark"), markO = mark && $(".o", mark), markW = mark && $(".fw", mark), markF = mark && $(".f", mark), markP = -1;
  if (RM || !("IntersectionObserver" in window)) ctIn.forEach(function (el) { el.classList.add("in"); });
  else { ctIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ctIO.unobserve(e.target); e.target.classList.add("in"); } }); }, { rootMargin: "0px 0px -12% 0px" }); ctIn.forEach(function (el) { ctIO.observe(el); }); }
  if ($("#mail")) I.spreadOnHover($("#mail"), $("#mail"));
  function fitMark() { if (!mark) return; mark.style.fontSize = ""; mark.style.fontSize = (parseFloat(getComputedStyle(mark).fontSize) * mark.clientWidth / markO.offsetWidth).toFixed(2) + "px"; }
  function onMark() {
    if (!mark || RM) return;
    var vh = innerHeight, a = Math.max(0, vh - mark.getBoundingClientRect().top), rest = Math.max(0, document.documentElement.scrollHeight - vh - scrollY);
    var p = a + rest > 0 ? Math.round(a / (a + rest) * 1000) / 1000 : 1;
    if (p === markP) return; markP = p;
    var k = ((1 - p) * 100).toFixed(1);
    markW.style.transform = "translate3d(0," + k + "%,0)"; markF.style.transform = "translate3d(0,-" + k + "%,0)";
    if (p > 0.985) mark.classList.add("sealed");
  }

  function paintStatic() { paintSheets(); measureArc(); onArc(); sizeHZ(); fitMark(); }
  paintStatic();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!dead) { paintSheets(); sizeHZ(); measureBand(); fitMark(); } });
  var rzT;
  listen(window, "resize", function () { clearTimeout(rzT); rzT = later(function () { paintStatic(); measureBand(); }, 250); });

  var bandA = $("#bandA"), bandB = $("#bandB"), bx = 0, vel = 0, lastY = scrollY, dir = 1, bandW = 0, scrollQueued = false;
  function measureBand() { bandW = bandA.scrollWidth / 3; }
  function onScroll() {
    onHZ(); onArc(); onQuotes(); onMark();
    var y = scrollY; vel += (y - lastY) * 0.12; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
  }
  listen(window, "scroll", function () { if (scrollQueued) return; scrollQueued = true; requestAnimationFrame(function () { scrollQueued = false; if (!dead) onScroll(); }); }, { passive: true });
  var bandVis = true, bandHold = false, bandK = 1;
  listen($(".band"), "pointerenter", function (e) { if (e.pointerType === "mouse") bandHold = true; });
  listen($(".band"), "pointerleave", function () { bandHold = false; });
  function bandTick() {
    bandRAF = 0; if (!bandVis || RM || dead) return;
    vel *= 0.9; bandK += ((bandHold ? 0 : 1) - bandK) * 0.12; bx += (0.5 + Math.min(14, Math.abs(vel))) * dir * bandK;
    if (bandW) { var m = ((bx % bandW) + bandW) % bandW; bandA.style.transform = "translate3d(" + (-m).toFixed(1) + "px,0,0)"; bandB.style.transform = "translate3d(" + (m - bandW).toFixed(1) + "px,0,0)"; }
    bandRAF = requestAnimationFrame(bandTick);
  }
  function startBand() { if (!bandRAF && bandVis && !RM) bandRAF = requestAnimationFrame(bandTick); }
  var bandIO = null;
  if ("IntersectionObserver" in window) {
    bandIO = new IntersectionObserver(function (es) { bandVis = es[0].isIntersecting; if (bandVis) startBand(); });
    bandIO.observe($(".band"));
  }
  measureBand(); startBand();

  I.drawLogo($("#navEnso"), 0.01, false, true, I.PAPER);
  var stopReveal = I.revealSections(function (s) { if (s.id === "about") studio(); else if (s.id === "services") svcReveal(); });
  var stopCur = I.cursor();
  I.bindLinks(document);
  var stopNav = I.autoNav($("#nav")), stopSnd = I.sound();
  function startHero() {
    html.classList.add("booted");
    $("#hero").classList.add("go");
    var total = I.drawLogo($("#ensoSvg"), RM ? 0.01 : 1.05, true, false);
    I.soak($("#tagline"), 60, 900);
    later(function () { $("#seal").classList.add("stamp"); }, RM ? 0 : Math.max(280, total * 1000 - 200));
    $("#ctaU").innerHTML = I.underline(300, 22, "cta", 3, 6, { dur: 0.55, delay: Math.max(0, total - 0.45), auto: true, color: INKC, filter: "dry" });
  }
  if (html.classList.contains("preload")) {
    var pl = $("#preload");
    I.drawLogo($("#plEnso"), 0.75, false, true, I.PAPER);
    $$("#plEnso .paint").forEach(function (p) { p.style.strokeDashoffset = 1; });
    html.classList.add("play");
    var started = false;
    later(function () { $$("#plEnso .paint").forEach(function (p, i) { p.style.animation = "paint " + (i ? ".18s" : ".45s") + " var(--ease-out) " + (i ? (0.28 + i * 0.05) : 0) + "s forwards"; }); }, 480);
    function finish() {
      if (started) return; started = true;
      try { sessionStorage.setItem("bc-seen", "1"); } catch (e) {}
      pl.classList.add("out");
      later(function () { html.classList.remove("preload"); startHero(); }, 280);
    }
    later(finish, 1150);
    ["click", "keydown", "wheel", "touchstart"].forEach(function (t) { listen(window, t, finish, { once: true, passive: true }); });
  } else if (html.classList.contains("veil-in")) {
    I.arrive({ start: startHero });
  } else startHero();
  onScroll();

  return function () {
    dead = true;
    ac.abort();
    timers.forEach(clearTimeout);
    if (bandRAF) cancelAnimationFrame(bandRAF);
    if (bandIO) bandIO.disconnect();
    if (sheetIO) sheetIO.disconnect();
    if (hzIO) hzIO.disconnect();
    if (teamIO) teamIO.disconnect();
    if (specIO) specIO.disconnect();
    if (ctIO) ctIO.disconnect();
    if (enRAF) cancelAnimationFrame(enRAF);
    stopReveal && stopReveal();
    stopCur && stopCur();
    stopNav && stopNav();
    stopSnd && stopSnd();
  };
}
