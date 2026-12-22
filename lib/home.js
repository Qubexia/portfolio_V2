import { BC, contentVersion } from "./content";
import { INK, resetBrushIds } from "./ink.js";

var I = INK;
var cache = null, cacheV = -1;

export function homeContent() {
  if (cache && cacheV === contentVersion) return cache;
  cacheV = contentVersion;
  resetBrushIds();
  var esc = I.esc, seeded = I.seeded, ss = I.ss, ROMAN = I.ROMAN, INKC = I.INKC, PAPER = I.PAPER;

  var w = (BC.tagline || "").split(" "), lines = [], per = Math.ceil(w.length / 3);
  for (var i = 0; i < w.length; i += per) lines.push(w.slice(i, i + per));
  var tagline = lines.map(function (l, n) {
    var txt = esc(l.join(" "));
    if (n === lines.length - 1) txt = "<em>" + txt + "</em>";
    return '<span class="rise"><span style="--i:' + n * 1.6 + '">' + txt + "</span></span>";
  }).join(" ");

  var brand = BC.brand || "BLACKCODE", ident = brand.toLowerCase().replace(/[^a-z0-9]/g, "") || "studio", loc = BC.location || "", stats = BC.stats || [];
  var two = (BC.founders || []).length || 2, NUM = ["zero", "one", "two", "three", "four", "five", "six"];
  function camel(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+([a-z0-9])/g, function (_, c) { return c.toUpperCase(); }).replace(/[^a-zA-Z0-9]/g, ""); }
  function str(v) { return [['"', "p"], [v, "s"], ['"', "p"]]; }
  function prop(key, val) { return [["  "], [key], [": ", "p"]].concat(val, [[",", "p"]]); }
  var codeLines = [[["const", "k"], [" "], [ident, "id"], [" = {", "p"]],
    prop("people", [[String(two), "id"]]), prop("writes", str("every line")), prop("draws", str("every screen")), prop("answers", str("every email"))]
    .concat(loc ? [prop("based", str(loc))] : [])
    .concat(stats.map(function (s) { return prop(camel(s.label), s.suffix ? str(String(s.value) + s.suffix) : [[String(s.value), "id"]]); }))
    .concat([[["};", "p"]]]);
  var code = codeLines.map(function (l, n) {
    return '<span class="cl" style="--i:' + n + '"><span class="n">' + (n + 1) + "</span>" + l.map(function (t) { return t[1] ? '<span class="' + t[1] + '">' + esc(t[0]) + "</span>" : esc(t[0]); }).join("") + "</span>";
  }).join("");
  var prose = I.words("Small by design. " + brand + " is " + (NUM[two] || two) + " people who write every line, draw every screen and answer every email.");
  var ledger = stats.map(function (s, n) { return '<div style="--i:' + n + '"><dt class="fx">' + esc(s.label) + '</dt><dd class="rise"><span style="--i:' + n * 2 + '">' + esc(s.value) + (s.suffix ? "<sup>" + esc(s.suffix) + "</sup>" : "") + "</span></dd></div>"; }).join("");

  var SV = BC.services || [], R = "#ec7357";
  function st(pts, width, dur, dl, col) { return '<path class="paint3" pathLength="1" d="M' + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L") + '" stroke="' + (col || PAPER) + '" stroke-width="' + (width * 0.8).toFixed(1) + '" style="--d:' + dur + "s;--delay:" + dl + 's"/>'; }
  function ln(a, b, dur, dl, width, col) { var r = seeded(a.join() + b.join()); return st(I.quad(a, [(a[0] + b[0]) / 2 + (r() - 0.5) * 4, (a[1] + b[1]) / 2 + (r() - 0.5) * 4], b, 14), width || 3, dur, dl, col); }
  function box(x, y, bw, h, dur, dl, lw) {
    return st(I.chain([I.quad([x, y], [x + bw / 2, y - 1.5], [x + bw, y], 10), I.quad([x + bw, y], [x + bw + 1.5, y + h / 2], [x + bw, y + h], 10),
      I.quad([x + bw, y + h], [x + bw / 2, y + h + 1.5], [x, y + h], 10), I.quad([x, y + h], [x - 1.5, y + h / 2], [x, y + 2], 10)]), lw || 3, dur, dl);
  }
  function ring(cx, cy, rad, dur, dl, col, lw) { return st(I.ensoPts(cx, cy, rad, 200, 340, 40, "r" + cx + "_" + cy), lw || 2.6, dur, dl, col); }
  function dot(cx, cy, rad, col, dl, cls) { return '<circle class="f' + (cls ? " " + cls : "") + '" cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + col + '" style="--delay:' + dl + 's"/>'; }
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
      var pts = [];
      for (var k = 0; k <= 40; k++) { var t = k / 40, u = 1 - t; pts.push([u * u * u * 40 + 3 * u * u * t * 140 + 3 * u * t * t * 170 + t * t * t * 320, u * u * u * 196 + 3 * u * u * t * 196 + 3 * u * t * t * 28 + t * t * t * 28]); }
      return ln([40, 196], [40, 24], 0.3, 0, 2) + ln([40, 196], [330, 196], 0.3, 0.1, 2) + st(pts, 3.4, 0.7, 0.35) + ln([40, 196], [140, 196], 0.2, 0.9, 1.2, R) + ln([320, 28], [170, 28], 0.2, 0.95, 1.2, R) +
        dot(140, 196, 4.5, R, 1) + dot(170, 28, 4.5, R, 1.05) + dot(40, 196, 3.5, PAPER, 0.4) + dot(320, 28, 3.5, PAPER, 1);
    },
    api: function () {
      var L = [50, 110, 170], Rt = [70, 150];
      return ring(180, 110, 24, 0.4, 0, PAPER, 3) + dot(180, 110, 9, R, 0.4) +
        L.map(function (y, n) { return ring(50, y, 12, 0.3, 0.15 + n * 0.08, PAPER, 2.2) + ln([62, y], [156, 110], 0.3, 0.55 + n * 0.08, 2); }).join("") +
        Rt.map(function (y, n) { return ring(310, y, 12, 0.3, 0.3 + n * 0.08, PAPER, 2.2) + ln([204, 110], [298, y], 0.3, 0.7 + n * 0.08, 2); }).join("");
    },
    cloud: function () {
      return st(I.chain([I.quad([90, 110], [78, 70], [125, 72], 14), I.quad([125, 72], [140, 32], [185, 50], 14), I.quad([185, 50], [226, 28], [245, 70], 14),
        I.quad([245, 70], [288, 72], [275, 110], 14), I.quad([275, 110], [180, 117], [90, 110], 18)]), 3.2, 0.8, 0) +
        range(3, function (k) { var y = 138 + k * 22; return box(140, y, 80, 18, 0.3, 0.6 + k * 0.12, 2.4) + dot(152, y + 9, 3, R, 1 + k * 0.1, "led") + ln([166, y + 9], [206, y + 9], 0.15, 0.9 + k * 0.1, 1.6); }) +
        ln([180, 134], [180, 100], 0.25, 1.1, 2.4) + ln([170, 112], [180, 100], 0.12, 1.3, 2.4) + ln([190, 112], [180, 100], 0.12, 1.32, 2.4);
    }
  };
  var svc = SV.map(function (s, n) {
    return '<li class="cr-li' + (n ? "" : " on") + '"><h3><button class="cr-b" type="button" id="crB' + n + '" aria-expanded="' + !n + '" aria-controls="crP' + n + '"><span class="rn">' + (ROMAN[n] || n + 1) + ".</span><span>" + esc(s.title) + '</span><i aria-hidden="true">→</i></button></h3>' +
      '<div class="cr-p" id="crP' + n + '" role="region" aria-labelledby="crB' + n + '"><svg class="sk-l" viewBox="0 0 360 220" aria-hidden="true">' + (SK[s.icon] || SK.web)() + "</svg><p>" + esc(s.desc) + "</p></div></li>";
  }).join("");

  /* two identical halves per row, so the loop can jump back by half unseen */
  function row(shift) {
    return SV.map(function (s, n) {
      var svg = I.brush(I.ensoPts(100, 100, 70, 100 + n * 40, 320, 80, "bd" + (n % 4)), function (t) { return 34 * ss(0, 0.06, t) * (1 - 0.5 * t) * (t > 0.8 ? (1 - t) / 0.2 : 1) + 3; }, { color: (n + shift) % 2 ? INKC : "#c63a22" });
      return "<span>" + esc(SV[(n + shift * 3) % SV.length].title) + '<svg viewBox="0 0 200 200">' + svg + "</svg></span>";
    }).join("");
  }
  var bandA = row(0) + row(0), bandB = row(1) + row(1);

  /* work: the first projects are plates, the rest is the index */
  var P = BC.projects || [], FEATURED = 6;
  var years = P.map(function (p) { return +p.year; }).filter(Boolean);
  var count = String(P.length).padStart(2, "0"), span = years.length ? Math.min.apply(null, years) + " — " + Math.max.apply(null, years) : "";
  function link(p) { return 'href="' + I.projectUrl(p) + '" data-ink data-color="' + esc(p.color) + '" data-title="' + esc(p.title) + '" data-r style="--c:' + esc(p.color) + '"'; }
  var plates = P.slice(0, FEATURED).map(function (p, n) {
    return '<a class="plate" ' + link(p) + '><div class="pl-f">' + I.swipe(p) + I.prints(p) + "</div>" +
      '<div class="pl-m"><span class="pl-n fx">' + String(n + 1).padStart(2, "0") + '</span><div><h3 class="rise"><span>' + esc(p.title) + '</span></h3><p class="fx" style="--i:1">' + esc(p.desc) + "</p></div>" +
      '<div class="pl-s fx" style="--i:2"><span>' + esc(p.category) + "</span><span>" + esc(p.year) + '</span><i aria-hidden="true">→</i></div></div></a>';
  }).join("");
  var index = P.slice(FEATURED).map(function (p, n) {
    return '<li><a class="ix" ' + link(p) + '><span class="ix-n">' + String(n + 1 + FEATURED).padStart(2, "0") + '</span><h3 class="rise"><span>' + esc(p.title) + "</span></h3><span>" + esc(p.category) + "</span><span>" + esc(p.year) + '</span><i aria-hidden="true">→</i></a></li>';
  }).join("");

  /* method: Sengai's circle, triangle and square, plus the line, painted one after another as one picture */
  function taper(w, k) { return function (t) { return w * ss(0, 0.06, t) * (1 - k * t) + 1.6; }; }
  var SHAPES = [
    ["Circle", function (o) { return I.brush(I.ensoPts(100, 100, 74, 110, 332, 180, "sg0"), I.ensoW, o); }],
    ["Triangle", function (o) { return I.brush(I.chain([I.quad([100, 18], [62, 84], [20, 172], 44), I.quad([20, 172], [100, 176], [182, 170], 44), I.quad([182, 170], [140, 92], [103, 24], 44)]), taper(17, 0.45), o); }],
    ["Square", function (o) { return I.brush(I.chain([I.quad([24, 26], [100, 22], [178, 28], 40), I.quad([178, 28], [181, 100], [176, 176], 40), I.quad([176, 176], [100, 180], [24, 175], 40), I.quad([24, 175], [20, 100], [26, 32], 40)]), taper(17, 0.5), o); }],
    ["Line", function (o) { o.color = "#c63a22"; return I.brush(I.quad([2, 112], [100, 84], [198, 100], 90), taper(30, 0.65), o); }]
  ];
  var steps = (BC.process || []).map(function (s, n) {
    var sh = SHAPES[n % 4];
    return '<li style="--b:' + n * 420 + 'ms"><svg viewBox="0 0 200 200" aria-hidden="true">' + sh[1]({ dur: 0.9, delay: n * 0.42, color: INKC, dry: 6, jit: 0.2 }) + '</svg><span class="sg-k fx"><b>' + (ROMAN[n] || n + 1) + ".</b>" + sh[0] + '</span><h3 class="rise"><span>' + esc(s.title) + '</span></h3><p class="fx" style="--i:2">' + esc(s.desc) + "</p></li>";
  }).join("");

  /* team: founder one on the left, the shared enso, founder two on the right; a third founder would wrap below */
  var HAND = ["The left hand", "The right hand"];
  var fds = (BC.founders || []).map(function (f, n) {
    return '<article class="fd ' + (n % 2 ? "fd-b" : "fd-a") + '"><div class="hand fx">' + esc(HAND[n] || "Another hand") + "</div><h3>" + I.words(f.name) + '</h3><div class="role fx" style="--i:1">' + esc(f.role) +
      '</div><p class="fx" style="--i:2">' + esc(f.bio) + '</p><ul class="fd-sk fx" style="--i:3">' + (f.skills || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></article>";
  });
  function arm(a0, col, dl, seed) {
    return '<svg class="arm" viewBox="0 0 400 400">' + I.brush(I.ensoPts(200, 200, 150, a0, -178, 130, seed), function (t) { return 28 * ss(0, 0.05, t) * (1 - 0.55 * t) + 2.4; }, { dur: 1.1, delay: dl, color: col, dry: 6, bg: INKC, jit: 0.2 }) + "</svg>";
  }
  var enso = '<div class="duo-enso" aria-hidden="true"><div class="duo-t">' + arm(268, PAPER, 0, "duoA") + arm(88, "#c63a22", 0.28, "duoB") + '</div><div class="seal">' + esc(BC.short || "") + "</div></div>";
  var team = (fds[0] || "") + enso + fds.slice(1).join("");
  var stack = (BC.stack || []).map(function (t, n) { return '<li class="rise"><span style="--i:' + n * 0.5 + '">' + esc(t) + "</span></li>"; }).join(" ");
  var quotes = (BC.testimonials || []).map(function (t, n) {
    return '<figure class="q" data-r><span class="qm fx" aria-hidden="true">“</span><blockquote>' + I.words(t.quote) + '</blockquote><figcaption class="fx" style="--i:4"><b>' + String(n + 1).padStart(2, "0") + "</b>" + esc(t.name) + " — " + esc(t.company) + "</figcaption></figure>";
  }).join("");
  var mailU = I.underline(400, 26, "mail", 4, 8, { dur: 0.8, delay: 0.5, color: PAPER });

  cache = { tagline: tagline, codeFile: ident + ".ts", code: code, prose: prose, ledger: ledger, svc: svc, bandA: bandA, bandB: bandB, count: count, span: span, plates: plates, index: index, steps: steps, team: team, stack: stack, quotes: quotes, mailU: mailU };
  return cache;
}

export function mountHome() {
  var $ = I.$, $$ = I.$$, RM = I.RM;
  if (!$("#hero")) return function () {};
  var ac = new AbortController(), timers = [], html = document.documentElement;
  function listen(t, ev, fn, opt) { t.addEventListener(ev, fn, Object.assign({ signal: ac.signal }, opt || {})); }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  /* craft: the pointer, focus or a tap picks a row; the ink slab slides to it and the board shows its drawing */
  var craft = $("#craft"), rows = $$(".cr-li", craft);
  function pick(i) {
    craft.style.setProperty("--a", i);
    rows.forEach(function (r, k) { r.classList.toggle("on", k === i); $(".cr-b", r).setAttribute("aria-expanded", String(k === i)); });
  }
  rows.forEach(function (r, i) {
    var b = $(".cr-b", r);
    listen(b, "pointerenter", function (e) { if (e.pointerType === "mouse") pick(i); });
    listen(b, "focus", function () { pick(i); });
    listen(b, "click", function () { pick(i); });
  });

  /* contact: the wordmark spans the column whatever the brand's length */
  var mark = $("#ctMark"), rzT;
  function fitMark() { mark.style.fontSize = ""; mark.style.fontSize = (parseFloat(getComputedStyle(mark).fontSize) * mark.clientWidth / $(".o", mark).offsetWidth).toFixed(2) + "px"; }
  fitMark();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!ac.signal.aborted) fitMark(); });
  listen(window, "resize", function () { clearTimeout(rzT); rzT = setTimeout(fitMark, 200); });

  I.drawLogo($("#navEnso"), 0.01, false, true, I.PAPER);
  I.drawLogo($("#ensoSvg"), 1.1, true, false);
  $("#ctaU").innerHTML = I.underline(300, 22, "cta", 3, 6, { dur: 0.6, delay: 0.9 });
  I.bindLinks(ac.signal);
  var stops = [I.drawSketches(BC.projects || []), I.autoNav($("#nav"))];
  function start() {
    if (ac.signal.aborted) return;
    html.classList.add("booted"); $("#hero").classList.add("in"); stops.push(I.reveal());
  }
  if (html.classList.contains("preload") && !RM) {
    var pl = $("#preload"), left = false;
    I.drawLogo($("#plEnso"), 0.7, true, true, I.PAPER);
    pl.classList.add("in");
    var leave = function () {
      if (left || ac.signal.aborted) return; left = true;
      try { sessionStorage.setItem("bc-seen", "1"); } catch (e) {}
      pl.classList.add("out");
      later(start, 300); later(function () { html.classList.remove("preload"); }, 900);
    };
    later(leave, 1350);
    ["click", "keydown", "wheel", "touchstart"].forEach(function (t) { listen(window, t, leave, { once: true, passive: true }); });
  } else if (html.classList.contains("veil-in")) I.arrive(start);
  else start();

  return function () {
    ac.abort();
    timers.forEach(clearTimeout); clearTimeout(rzT);
    stops.forEach(function (f) { f(); });
  };
}
