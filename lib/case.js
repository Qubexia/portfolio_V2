import { BC, contentVersion } from "./content";
import { INK, resetBrushIds } from "./ink.js";

var I = INK;
var cache = Object.create(null), cacheV = -1;

/* the flood behind a finished screen: the project colour, darkened until paper text reads on it (4.6:1); bright colours keep ink text instead */
function field(hex) {
  var n = parseInt(String(hex || "#888888").slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255];
  function onPaper() { var l = c.map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.89 / (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] + 0.05); }
  if (onPaper() < 3) return [hex, I.INKC];
  while (onPaper() < 4.6) c = c.map(function (v) { return v * 0.97; });
  return ["rgb(" + c.map(Math.round).join(",") + ")", I.PAPER];
}
/* the three screens: shots[0..2] when the project has its own cover list, otherwise the ones after the cover; null = drawn mock-up */
function screensOf(p) { var sh = p.shots || []; return sh.length ? (p.cover ? sh.slice(0, 3) : sh.slice(1, 4)) : [null, null, null]; }

export function caseMarkup(slug) {
  if (cacheV !== contentVersion) { cache = Object.create(null); cacheV = contentVersion; }
  if (Object.prototype.hasOwnProperty.call(cache, slug)) return cache[slug];
  resetBrushIds();
  var esc = I.esc, seeded = I.seeded, ss = I.ss, ROMAN = I.ROMAN, INKC = I.INKC, PAPER = I.PAPER;
  var P = BC.projects || [], idx = -1;
  for (var i = 0; i < P.length; i++) if (P[i].slug === slug) idx = i;
  if (idx < 0) { cache[slug] = null; return null; }
  var p = P[idx], nx = P[(idx + 1) % P.length], n = P.length;
  function num(k) { return String(k + 1).padStart(2, "0"); }
  var feats = p.features || [], res = p.results || [], links = p.links || {};
  function words(t) { return String(t || "").split(/\s+/).filter(Boolean).map(function (w) { return "<span>" + esc(w) + "</span>"; }).join(" "); }
  /* title page: letters rise one by one, the project's own enso draws on the right and the seal stamps inside it */
  var ci = 0;
  var titleHTML = String(p.title || "").split(" ").map(function (w, i, a) {
    var chars = Array.from(w).map(function (c) { return '<span class="ch-c" style="--i:' + (ci++) + '">' + esc(c) + "</span>"; }).join("");
    return '<span class="ch-w">' + (i === a.length - 1 && a.length > 1 ? "<em>" + chars + "</em>" : chars) + "</span>";
  }).join(" ");
  var index = P.map(function (q, k) {
    return '<li style="--i:' + k + '"><a href="' + I.projectUrl(q) + '" data-ink data-color="' + esc(q.color) + '" data-title="' + esc(q.title) + '" aria-label="Case ' + num(k) + ": " + esc(q.title) + '"' + (k === idx ? ' aria-current="page"' : "") + ' style="--c:' + esc(q.color) + '"></a></li>';
  }).join("");
  var enso = I.brush(I.ensoPts(200, 200, 150, -80, 328, 120, p.slug || p.title), function (t) { return 30 * ss(0, 0.04, t) * (1 - 0.5 * t) + 2.4; }, { dur: 1.3, delay: 0.25, color: p.color, filter: "roughen", dry: 4, bg: PAPER }).replace(/class="paint"/g, 'class="paint4"');
  /* fig. 1 pins: spread across the plate left to right, alternating high and low, nudged by a seed */
  var mr = seeded(p.title + "marks"), marks = feats.map(function (f, k) { return [(14 + (k + 0.5) * (72 / feats.length) + (mr() - 0.5) * 8).toFixed(1), ((k % 2 ? 64 : 32) + (mr() - 0.5) * 14).toFixed(1)]; });
  var core = I.brush(I.ensoPts(100, 100, 82, -90, 330, 90, (p.slug || p.title) + "core"), function (t) { return 13 * ss(0, 0.05, t) * (1 - 0.5 * t) + 1.6; }, { dur: 1, delay: 0.1, color: INKC, filter: "roughen", dry: 3, bg: PAPER }).replace(/class="paint"/g, 'class="paint4"');
  /* outcome odometer: each digit is a strip 0-9 twice over, so it spins a full turn before settling on its value */
  var DIG = "";
  for (var d = 0; d < 20; d++) DIG += "<span>" + (d % 10) + "</span>";
  function odo(v) { return Array.from(String(v)).map(function (c, j, a) { return /\d/.test(c) ? '<span class="od" aria-hidden="true"><span class="od-r" style="--d:' + (10 + +c) + ";--j:" + (a.length - 1 - j) + '">' + DIG + "</span></span>" : '<span class="od-s" aria-hidden="true">' + esc(c) + "</span>"; }).join(""); }
  /* the quote is written out letter by letter, then signed: a looping pen scribble (prolate cycloid) with a tail */
  var qt = String((p.quote && p.quote.text) || ""), qn = Array.from(qt.replace(/\s+/g, "")).length, step = Math.min(24, 1600 / Math.max(1, qn)), qc = 0;
  var letter = qt.split(/\s+/).filter(Boolean).map(function (w) { return '<span class="lt-w">' + Array.from(w).map(function (c) { return '<span style="--t:' + Math.round(300 + qc++ * step) + 'ms">' + esc(c) + "</span>"; }).join("") + "</span>"; }).join(" ");
  var sigAt = (300 + qn * step + 300) / 1000, sr = seeded((p.slug || p.title) + "sig"), sp = [];
  var amps = [0, 0, 0, 0, 0, 0].map(function () { return 0.55 + sr() * 0.6; });
  for (var si = 0; si <= 150; si++) { var st = si / 150, th = st * 9 * Math.PI + 0.7 * Math.sin(st * 6), cap = 1 + 1.3 * Math.exp(-Math.pow((st - 0.04) / 0.07, 2)), amp = 13 * cap * amps[Math.min(5, Math.floor(st * 4.5))]; sp.push([16 + st * 196 - 15 * Math.sin(th), 40 - amp * Math.cos(th) - st * 8 + (sr() - 0.5) * 1.2]); }
  var sigEnd = sp[sp.length - 1], sig = I.brush(I.chain([sp, I.quad(sigEnd, [sigEnd[0] + 30, sigEnd[1] + 26], [252, 26], 24)]), function (t) { return 2.6 * ss(0, 0.04, t) * (1 - 0.45 * t) + 1.1; }, { dur: 1.5, delay: sigAt, color: PAPER, jit: 0.3 }).replace(/class="paint"/g, 'class="paint4"');
  /* opening quote mark: two written 6s, a thin tail swinging down into a bowl that the brush fills as it closes */
  function curl(cx) { var arc = []; for (var k = 0; k <= 30; k++) { var u = k / 30, a = (180 - 330 * u) * Math.PI / 180, r = 13 * (1 - 0.55 * u); arc.push([cx + Math.cos(a) * r, 58 + Math.sin(a) * r]); } return I.chain([I.quad([cx + 17, 10], [cx - 20, 22], [cx - 13, 58], 16), arc]); }
  var qmark = [34, 84].map(function (cx, k) { return I.brush(curl(cx), function (t) { return 2.4 + 15 * ss(0.3, 0.75, t); }, { dur: 0.6, delay: 0.1 + k * 0.22, color: p.color, filter: "roughen", bg: INKC }).replace(/class="paint"/g, 'class="paint4"'); }).join("");
  var scr = screensOf(p), fld = field(p.color);
  var spec = [["Client", p.client], ["Role", p.role], ["Duration", p.duration], ["Platforms", p.platforms], ["Year", p.year]].filter(function (m) { return m[1]; });
  var html =
    '<header class="ch" id="ch">' +
    '<div class="ch-top"><a class="ch-back" href="/#work" data-ink data-title="The archive">← The archive</a>' +
    '<nav class="ch-idx" aria-label="Cases"><span class="ch-n"><b>' + num(idx) + "</b> / " + String(n).padStart(2, "0") + "</span><ol>" + index + '</ol></nav><i class="ch-rule"></i></div>' +
    '<div class="ch-grid"><div class="ch-txt" id="chTxt">' +
    '<div class="ch-kick fx" style="--i:0"><span>' + esc(p.category) + "</span><span>" + esc(p.year) + "</span></div>" +
    '<h1 id="ptitle" aria-label="' + esc(p.title) + '"><span aria-hidden="true">' + titleHTML + "</span></h1>" +
    '<p class="lede fx" style="--i:2">' + esc(p.desc) + "</p></div>" +
    '<div class="ch-art" id="chArt" aria-hidden="true"><svg class="ch-enso" viewBox="0 0 400 400">' + enso + '</svg><div class="seal" id="pseal">' + esc((p.title || "?")[0]) + "</div></div></div>" +
    '<dl class="ch-spec">' + spec.map(function (m, k) { return '<div class="fx" style="--i:' + (k + 3) + '"><dt>' + m[0] + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl>" +
    "</header>" +
    '<section class="cover" id="cover" style="--n:' + Math.max(1, feats.length) + '"><div class="cv-stage">' +
    '<div class="cv-head"><span class="label"><b>Fig. 1</b> ' + esc(p.title) + ', main view</span><span>' + (p.tags || []).map(esc).join(" · ") + "</span></div>" +
    '<figure class="cv-plate" id="plate"><div class="cw" style="--c:' + esc(p.color) + '"><div class="card" data-tear="cover"><div class="thumb"><canvas id="coverCv"></canvas></div></div></div>' +
    '<ol class="cv-marks" aria-hidden="true">' + feats.map(function (f, k) { return '<li style="left:' + marks[k][0] + "%;top:" + marks[k][1] + '%"><b>' + (ROMAN[k] || k + 1) + "</b></li>"; }).join("") + "</ol></figure>" +
    '<ol class="cv-key">' + feats.map(function (f, k) { return "<li><b>" + (ROMAN[k] || k + 1) + ".</b>" + esc(f.title) + "</li>"; }).join("") + "</ol></div></section>" +
    '<section class="ink-sec dark brief" id="brief"><div class="inner"><div class="wrap"><span class="label"><b>01</b> The brief</span>' +
    '<h2 class="big"><span class="ln"><span>Taken apart,</span></span><span class="ln"><span><em>then put together.</em></span></span></h2></div>' +
    '<div class="bf" id="bf" style="--fbg:' + fld[0] + ";--ffg:" + fld[1] + '"><div class="bf-stage">' + [["c", "The challenge", p.challenge], ["a", "Our approach", p.solution]].map(function (b) {
      return '<div class="bf-b bf-' + b[0] + '"><h3>' + b[1] + '</h3><p class="sr">' + esc(b[2]) + '</p><p class="bf-t" aria-hidden="true">' + words(b[2]) + "</p></div>";
    }).join("") + "</div></div></div></section>" +
    (feats.length ? '<section class="ink-sec light" id="features"><div class="inner wrap"><span class="label"><b>02</b> What we built</span><h2 class="big"><span class="ln"><span>The pieces</span></span><span class="ln"><span><em>that matter.</em></span></span></h2>' +
      '<div class="fm" id="fm"><svg class="fm-lines" id="fmLines" aria-hidden="true"></svg>' +
      '<div class="fm-core" aria-hidden="true" style="grid-row:1 / span ' + Math.ceil(feats.length / 2) + '"><svg viewBox="0 0 200 200">' + core + "</svg><span>" + esc(p.title) + "</span></div>" +
      feats.map(function (f, i) {
        return '<article class="fm-card ' + (i % 2 ? "r" : "l") + '" style="--i:' + i + ";grid-row:" + (Math.floor(i / 2) + 1) + '"><span class="fm-n">' + (ROMAN[i] || i + 1) + ".</span><h3>" + esc(f.title) + "</h3><p>" + esc(f.desc) + "</p></article>";
      }).join("") +
      "</div></div></section>" : "") +
    '<section class="ink-sec dark screens" id="screens"><div class="inner"><div class="wrap"><span class="label"><b>03</b> Screens</span><h2 class="big"><span class="ln"><span>Sketches that</span></span><span class="ln"><span><em>became product.</em></span></span></h2></div>' +
    '<div class="dv" id="dv" style="--n:' + scr.length + ";--fbg:" + fld[0] + ";--ffg:" + fld[1] + '"><div class="dv-stage">' + scr.map(function (src, i) {
      var f = feats[i] || {}, t = esc(f.title || "View " + (i + 2)), no = '<span class="dv-no">Fig. ' + (i + 2) + "</span>", ar = src && p.kind === "mobile" ? 0.462 : 1.6;
      function layer(tag, cls, attr, text, screen) { return "<" + tag + ' class="dv-l ' + cls + (ar < 1 ? " tall" : "") + '" style="--ar:' + ar + '"' + attr + '><div class="dv-t">' + no + text + '</div><div class="dv-s"><div class="dv-scr">' + screen + "</div></div></" + tag + ">"; }
      return layer("div", "dv-sk", ' aria-hidden="true"', '<div><p class="dv-h">' + t + '</p><p class="dv-d">' + esc(f.desc) + "</p>" + (i ? "" : '<p class="dv-tip">&nbsp;</p>') + "</div>", "<canvas></canvas>") +
        layer("article", "dv-pr", "", '<div><h3 class="dv-h">' + t + '</h3><p class="dv-d">' + esc(f.desc) + "</p>" + (i ? "" : '<p class="dv-tip"><span class="m">Point at the screen to see the sketch under it.</span><span class="t">Press and hold the screen to see the sketch under it.</span></p>') + "</div>",
          src ? '<img src="' + esc(src) + '" crossorigin="anonymous" alt="' + esc(p.title) + ": " + t + '" loading="lazy" decoding="async" draggable="false">' : '<canvas data-v="' + (i + 1) + '" role="img" aria-label="' + esc(p.title) + ": " + t + '"></canvas>');
    }).join("") + "</div></div></div></section>" +
    (res.length ? '<section class="ink-sec light" id="results"><div class="inner wrap"><span class="label"><b>04</b> Outcome</span><h2 class="big"><span class="ln"><span>What changed</span></span><span class="ln"><span><em>after launch.</em></span></span></h2>' +
      '<div class="oc" id="oc">' + res.map(function (s, i) {
        var v = +s.value || 0, suf = s.suffix || "";
        return '<div class="oc-s" style="--k:' + i + '"><div class="oc-k"><b>' + (ROMAN[i] || i + 1) + ".</b>" + esc(s.label) + '</div><div class="oc-n" role="img" aria-label="' + esc(v + suf) + '">' + odo(v) + (suf ? '<span class="oc-x">' + esc(suf) + "</span>" : "") +
          '</div><svg viewBox="0 0 200 26" preserveAspectRatio="none">' + I.underline(200, 26, "rs" + i, 4, 8, { dur: 0.8, delay: 1.2 + i * 0.16, color: p.color, filter: "dry" }).replace(/class="paint"/g, 'class="paint4"') + "</svg></div>";
      }).join("") + "</div>" +
      '<div class="tools" id="ocTools"><span class="label"><b>●</b> Built with</span>' + (p.tags || []).map(function (t, i) { return '<span class="tg" style="--i:' + i + '">' + esc(t) + "</span>"; }).join("") + "</div></div></section>" : "") +
    ((p.quote || links.live || links.store) ? '<section class="ink-sec dark qt" id="voice"><div class="inner wrap"><span class="label"><b>05</b> In their words</span>' +
      (p.quote ? '<figure class="lt" id="lt" style="--sd:' + sigAt.toFixed(2) + 's"><svg class="lt-mark" viewBox="0 0 120 80" aria-hidden="true">' + qmark + "</svg>" +
        '<blockquote><span class="sr">' + esc(p.quote.text) + '</span><span aria-hidden="true">' + letter + "</span></blockquote>" +
        '<figcaption><svg class="lt-sig" viewBox="0 0 260 72" aria-hidden="true">' + sig + '</svg><span class="lt-who"><b>' + esc(p.quote.name) + "</b>" + esc(p.client || p.title) + '</span><span class="seal lt-seal" aria-hidden="true">' + esc((p.title || "?")[0]) + "</span></figcaption></figure>" : "") +
      [["live", "Live site", "Visit the live site"], ["store", "App store", "Get the app"]].filter(function (l) { return links[l[0]]; }).map(function (l) {
        return '<a class="ct-mail lt-go" href="' + esc(links[l[0]]) + '" target="_blank" rel="noopener"><span class="spread"></span><span class="ct-k">' + l[1] + '</span><span class="ct-addr">' + l[2] + '</span><i class="ct-arr" aria-hidden="true">↗</i></a>';
      }).join("") + "</div></section>" : "") +
    '<section class="next" id="next" style="--nc:' + esc(nx.color) + '"><div class="blob"></div><div class="blob k"></div>' +
    '<div class="nx-top"><span class="label"><b>→</b> Next case</span><span class="nx-no"><b>' + num((idx + 1) % n) + "</b> / " + num(n - 1) + "</span></div>" +
    '<a class="big" href="' + I.projectUrl(nx) + '" data-ink data-color="' + esc(nx.color) + '" data-title="' + esc(nx.title) + '" data-cursor="Open" aria-label="Next case: ' + esc(nx.title) + '">' +
    '<span class="nx-txt"><span class="t">' + String(nx.title || "").split(" ").map(function (t, i) { return '<span class="w"><span style="--i:' + i + '">' + esc(t) + "</span></span>"; }).join(" ") + "</span>" +
    '<svg class="nx-ul" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true">' + I.underline(400, 26, "nx" + idx, 4, 8, { dur: 0.9, delay: 0.55, color: nx.color, filter: "dry" }).replace(/class="paint"/g, 'class="paint4"') + "</svg>" +
    '<span class="sub">' + esc(nx.category) + " · " + esc(nx.year) + '</span><span class="nx-go">Turn the page <i aria-hidden="true">→</i></span></span>' +
    '<span class="nx-plate" aria-hidden="true"><span class="cw" style="--rot:4deg;--c:' + esc(nx.color) + '"><span class="card" data-tear="next"><span class="thumb"><canvas id="nextCv"></canvas></span></span></span></span></a>' +
    '<a class="back" href="/#work" data-ink data-title="The archive">or return to the archive</a></section>' +
    '<footer class="endfoot"><div class="foot"><span>' + esc(BC.brand) + " © " + new Date().getFullYear() + '</span><a href="mailto:' + esc(BC.email) + '">' + esc(BC.email) + '</a><div class="soc">' + (BC.socials || []).map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + "</a>"; }).join("") + "</div></div></footer>";
  cache[slug] = html;
  return html;
}

export function mountCase(slug) {
  var $ = I.$, $$ = I.$$, RM = I.RM, ss = I.ss, seeded = I.seeded;
  var P = BC.projects || [], idx = -1;
  for (var i = 0; i < P.length; i++) if (P[i].slug === slug) idx = i;
  if (idx < 0 || !$("#ch")) return function () {};
  var p = P[idx];
  var ac = new AbortController(), signal = ac.signal, timers = [], dead = false;
  function listen(t, ev, fn, opt) { t.addEventListener(ev, fn, Object.assign({ signal: signal }, opt || {})); }
  function later(fn, ms) { var id = setTimeout(function () { if (!dead) fn(); }, ms); timers.push(id); return id; }
  I.setup();
  I.drawLogo($("#navEnso"), 0.01, false, true, I.PAPER);

  var coverCv = $("#coverCv");
  function paint() {
    I.paintThumb(coverCv, p, { multi: true, variant: 0 });
    $$("#dv canvas[data-v]").forEach(function (cv) { I.paintThumb(cv, p, { multi: false, variant: +cv.getAttribute("data-v") }); });
    I.paintThumb($("#nextCv"), P[(idx + 1) % P.length], { multi: true, variant: 1 });
    I.tear($$(".card"));
  }

  paint();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!dead) { I.tear($$(".card")); sizeFM(); sizeBF(); onScroll(); } });
  var rzT;
  listen(window, "resize", function () { clearTimeout(rzT); rzT = later(function () { paint(); sizeFM(); sizeBF(); sizeDV(); onScroll(); }, 250); });

  var chArt = $("#chArt"), chTxt = $("#chTxt"), mq = matchMedia("(max-width:900px)"), scrollQueued = false;
  /* fig. 1: while the section is pinned the plate straightens and grows to full size, then the pins drop in one by one with their key */
  var cover = $("#cover"), plate = $("#plate"), pins = $$("#cover .cv-marks li"), keys = $$("#cover .cv-key li"), pinK = -1;
  keys.forEach(function (li, k) {
    listen(li, "pointerenter", function () { if (pins[k]) pins[k].classList.add("hot"); });
    listen(li, "pointerleave", function () { if (pins[k]) pins[k].classList.remove("hot"); });
  });
  function setPins(k) {
    if (k === pinK) return; pinK = k;
    pins.forEach(function (el, i) { el.classList.toggle("on", i < k); });
    keys.forEach(function (el, i) { el.classList.toggle("on", i < k); });
  }
  function onCover() {
    if (RM || mq.matches) { plate.style.transform = ""; setPins(pins.length); return; }
    var r = cover.getBoundingClientRect(), vh = innerHeight, lead = vh * 0.6;
    if (r.top > vh || r.bottom < 0) return;
    var p = Math.max(0, Math.min(1, (lead - r.top) / (r.height - vh + lead))), e = 1 - Math.pow(1 - Math.min(1, p / 0.5), 3);
    plate.style.transform = "translate3d(0," + ((1 - e) * 8).toFixed(2) + "vh,0) scale(" + (0.7 + 0.3 * e).toFixed(4) + ") rotate(" + (-2.5 * (1 - e)).toFixed(2) + "deg)";
    setPins(Math.max(0, Math.min(pins.length, Math.floor((p - 0.5) / (0.42 / Math.max(1, pins.length))) + 1)));
  }
  /* brief: the problem is one slab of words. Scrolling shakes it loose, the words drop into a heap, then the heap is turned over
     piece by piece (top ones first) and laid, in reading order, as the answer. u counts viewport heights since the stage pinned */
  var bf = $("#bf"), bfStage = $(".bf-stage", bf), bfT = $$(".bf-t", bf), bfC = $$(".bf-c .bf-t span", bf), bfA = $$(".bf-a .bf-t span", bf), bfP = [], bfQ = [];
  function cl(v) { return Math.max(0, Math.min(1, v)); }
  function sizeBF() {
    if (RM) return;
    var W = bfStage.clientWidth, H = bfStage.clientHeight, edge = W * 0.03, r = seeded(p.title + "heap"), n = bfC.length, m = bfA.length;
    /* biggest type that fits: the slab leaves room to fall, the answer may fill the stage */
    bfT.forEach(function (t, i) {
      var h = $("h3", t.parentNode), room = (H - h.offsetTop - h.offsetHeight - H * 0.08) * (i ? 1 : 0.62), f = Math.min(92, Math.max(30, W * 0.062));
      do t.style.fontSize = f.toFixed(1) + "px"; while (t.offsetHeight > room && (f *= 0.96) > 13);
    });
    function box(el) { return { w: el.offsetWidth, h: el.offsetHeight, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 }; }
    bfP = bfC.map(box); bfQ = bfA.map(box);
    /* the heap: lowest words fall first, each lands on whatever is already under it (a skyline in 10px columns) */
    var sky = new Float32Array(Math.ceil(W / 10) + 1), order = bfP.map(function (b, i) { return [b.y + r() * b.h * 1.5, i]; }).sort(function (a, b) { return b[0] - a[0]; });
    order.forEach(function (o, k) {
      var b = bfP[o[1]], half = b.w / 2, top = 0, x, c;
      b.rot = (r() - 0.5) * Math.min(64, 190 * b.h / b.w);
      x = Math.max(edge + half, Math.min(W - edge - half, b.x + (W / 2 - b.x) * 0.2 + (r() - 0.5) * W * 0.12));
      var a = Math.max(0, Math.floor((x - half) / 10)), z = Math.min(sky.length - 1, Math.ceil((x + half) / 10));
      for (c = a; c <= z; c++) top = Math.max(top, sky[c]);
      for (c = a; c <= z; c++) sky[c] = top + b.h * 0.32;
      b.dx = x - b.x; b.dy = H - 14 - top - b.h / 2 - Math.abs(Math.sin(b.rot * 0.01745)) * half * (top ? 0.3 : 0.9) - b.y;
      b.at = k / n * 0.6;
      /* turned over together with the last answer word it supplies */
      b.out = (Math.ceil((n - k) * m / n) - 1) / m * 0.75;
    });
    bfQ.forEach(function (q, k) { q.from = bfP[order[n - 1 - Math.floor(k * n / m)][1]]; q.at = k / m * 0.75; });
  }
  function put(el, tf) { if (el._tf !== tf) el.style.transform = el._tf = tf; }
  function onBrief() {
    var R = bf.getBoundingClientRect(); if (RM || R.top > innerHeight || R.bottom < 0) return;
    var u = -R.top / bfStage.clientHeight, f = cl((u - 0.3) / 0.65), g = cl((u - 1.05) / 0.85);
    bf.classList.toggle("loose", f > 0); bf.classList.toggle("put", g > 0.02);
    bfP.forEach(function (b, i) {
      var t = cl((f - b.at) / 0.4), y = t < 0.8 ? t * t / 0.64 : 1 - 0.05 * Math.sin((t - 0.8) * 15.708), k = 1 - cl((g - b.out) / 0.05);
      put(bfC[i], t ? "translate(" + (b.dx * t).toFixed(1) + "px," + (b.dy * y).toFixed(1) + "px) rotate(" + (b.rot * Math.min(1, t * 1.25)).toFixed(2) + "deg) scaleY(" + k.toFixed(3) + ")" : "");
    });
    bfQ.forEach(function (q, i) {
      var t = cl((g - q.at) / 0.25), e = ss(0, 1, cl((t - 0.1) / 0.9)), s = q.from, v = 1 - e, z = 1 + (s.h / q.h - 1) * v;
      put(bfA[i], t >= 1 ? "none" : "translate(" + ((s.x + s.dx - q.x) * v).toFixed(1) + "px," + ((s.y + s.dy - q.y) * v - Math.sin(e * 3.1416) * q.h * 0.8).toFixed(1) + "px) rotate(" + (s.rot * v).toFixed(2) + "deg) scale(" + z.toFixed(3) + "," + (z * cl(t / 0.2)).toFixed(3) + ")");
    });
  }
  /* features: the core enso draws, a line runs out to each piece, and each piece lands where its line ends */
  var fm = $("#fm"), fmIO = null;
  function sizeFM() {
    if (!fm || mq.matches) return;
    var svg = $("#fmLines"), core = $(".fm-core", fm), R = fm.getBoundingClientRect(), c = core.getBoundingClientRect();
    var cx = c.left + c.width / 2 - R.left, cy = c.top + c.height / 2 - R.top, rad = c.width * 0.46;
    function f(v) { return v.toFixed(1); }
    svg.setAttribute("viewBox", "0 0 " + f(R.width) + " " + f(R.height));
    svg.innerHTML = $$(".fm-card", fm).map(function (card, i) {
      var b = card.getBoundingClientRect(), left = card.classList.contains("l");
      var ax = (left ? b.right + 22 : b.left - 22) - R.left, ay = b.top + Math.min(b.height / 2, 60) - R.top, ang = Math.atan2(ay - cy, ax - cx), sx = cx + Math.cos(ang) * rad, sy = cy + Math.sin(ang) * rad, mx = (sx + ax) / 2;
      return '<path pathLength="1" style="--i:' + i + '" d="M' + f(sx) + " " + f(sy) + " C" + f(mx) + " " + f(sy) + " " + f(mx) + " " + f(ay) + " " + f(ax) + " " + f(ay) + '"/><circle style="--i:' + i + '" cx="' + f(ax) + '" cy="' + f(ay) + '" r="5"/>';
    }).join("");
  }
  if (fm) {
    $$(".fm-card", fm).forEach(function (card, i) {
      listen(card, "pointerenter", function () { var l = $$("#fmLines path")[i]; if (l) l.classList.add("hot"); });
      listen(card, "pointerleave", function () { var l = $$("#fmLines path")[i]; if (l) l.classList.remove("hot"); });
    });
    if (RM || !("IntersectionObserver" in window)) fm.classList.add("in");
    else { fmIO = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fmIO.disconnect(); fm.classList.add("in"); } }, { rootMargin: "0px 0px -22% 0px" }); fmIO.observe(fm); }
    sizeFM();
  }
  /* screens: six full-bleed layers, sketch / product / sketch / ... Each one floods over the last as a growing ink blot, so the chalk
     drawing turns into the real screen where the colour passes. Pointing at a finished screen opens a hole back to its sketch.
     Scroll units are viewport heights; every screen takes UNIT of them: product floods in, holds, next sketch floods in */
  var UNIT = 1.35, dv = $("#dv"), stage = $(".dv-stage", dv), dvL = $$(".dv-l", dv), dvS = dvL.map(function (l) { return $(".dv-scr", l); });
  var dvW = 0, dvH = 0, dvO = [], dvTo = 0, dvAt = -1, dvTs = 0, dvRAF = 0, ptr = null, lens = { x: 0, y: 0, r: 0 };
  function sizeDV() {
    if (RM) return;
    dvW = stage.clientWidth; dvH = stage.clientHeight; dvAt = -1;
    dvO = dvL.map(function (l, k) {
      var r = seeded(p.title + "flood" + k), s = dvS[k], ph = [r() * 6.28, r() * 6.28, r() * 6.28], b = stage.getBoundingClientRect(), c = s.parentNode.getBoundingClientRect();
      /* colour starts under the screen, black starts under the words */
      var x = k % 2 ? c.left - b.left + c.width * (0.35 + r() * 0.3) : dvW * (0.08 + r() * 0.2), y = dvH * (k % 2 ? 0.35 + r() * 0.3 : 0.75 + r() * 0.15);
      var drops = []; for (var j = 0; j < 12; j++) drops.push([r() * 6.28, 60 + r() * 110, 4 + r() * r() * 30]);
      return { x: x, y: y, ph: ph, drops: drops, max: Math.hypot(Math.max(x, dvW - x), Math.max(y, dvH - y)) * 1.2, h: s.offsetHeight };
    });
  }
  /* closed wobbly outline; rev turns it the other way round, which makes it a hole under the nonzero rule */
  function blotPath(x, y, r, ph, rev) {
    var n = 120, pts = [], d = "", amp = Math.min(r * 0.16, 70);
    for (var i = 0; i < n; i++) { var a = (rev ? -i : i) / n * 6.2832, rr = r + amp * (0.5 * Math.sin(3 * a + ph[0]) + 0.26 * Math.sin(7 * a + ph[1]) + 0.16 * Math.sin(13 * a + ph[2]) + 0.1 * Math.sin(29 * a + ph[1])); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    pts.forEach(function (q, i) { var m = pts[(i + 1) % n], mx = ((q[0] + m[0]) / 2).toFixed(1), my = ((q[1] + m[1]) / 2).toFixed(1); d += i ? "Q" + q[0].toFixed(1) + " " + q[1].toFixed(1) + " " + mx + " " + my : "M" + mx + " " + my; });
    return d + "Q" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1) + " " + ((pts[0][0] + pts[1][0]) / 2).toFixed(1) + " " + ((pts[0][1] + pts[1][1]) / 2).toFixed(1) + "Z";
  }
  function dvFrame(ts) {
    dvRAF = 0; if (dead) return;
    var dt = dvTs ? Math.min(0.05, (ts - dvTs) / 1000) : 1 / 60, i, k, top = 0, q = [1]; dvTs = ts;
    if (dvAt < 0 || Math.abs(dvTo - dvAt) < 0.0005) dvAt = dvTo; else dvAt += (dvTo - dvAt) * (1 - Math.exp(-11 * dt));
    for (k = 1; k < dvL.length; k++) { i = k >> 1; q[k] = Math.max(0, Math.min(1, k % 2 ? (dvAt - 0.1 - i * UNIT) / 0.55 : (dvAt - i * UNIT + 0.35) / 0.35)); if (q[k] >= 1) top = k; }
    var open = 0;
    if (ptr && top % 2 && !q[top + 1]) {
      var b = dvS[top].getBoundingClientRect(), o = stage.getBoundingClientRect();
      if (ptr.x > b.left && ptr.x < b.right && ptr.y > b.top && ptr.y < b.bottom) {
        open = Math.min(dvW, dvH) * 0.19; var lx = ptr.x - o.left, ly = ptr.y - o.top, g = lens.r < 2 ? 1 : 1 - Math.exp(-14 * dt); lens.x += (lx - lens.x) * g; lens.y += (ly - lens.y) * g;
      }
    }
    lens.r += (open - lens.r) * (1 - Math.exp(-9 * dt)); if (!open && lens.r < 1) lens.r = 0;
    dvL.forEach(function (l, j) {
      var O = dvO[j], clip = "none", show = j >= top - (lens.r ? 1 : 0) && q[j] > 0;
      l.style.visibility = show ? "visible" : "hidden"; if (!show) return;
      if (q[j] < 1) {
        /* droplets thrown ahead of the front, swallowed as it catches up */
        var R = O.max * Math.pow(q[j], 1.5), g2 = Math.min(1, R / 160);
        clip = 'path("' + blotPath(O.x, O.y, R, O.ph) + O.drops.map(function (t) { var e = t[2] * g2, d = R + t[1] * g2; return "M" + (O.x + Math.cos(t[0]) * d + e).toFixed(1) + " " + (O.y + Math.sin(t[0]) * d).toFixed(1) + "a" + e.toFixed(1) + " " + e.toFixed(1) + " 0 1 1 " + (-2 * e).toFixed(1) + " 0a" + e.toFixed(1) + " " + e.toFixed(1) + " 0 1 1 " + (2 * e).toFixed(1) + " 0Z"; }).join("") + '")';
      }
      else if (j === top && j % 2 && lens.r) { var w = ts / 900; clip = 'path("M0 0H' + dvW + "V" + dvH + "H0Z" + blotPath(lens.x, lens.y, lens.r, [O.ph[0] + w, O.ph[1] - w * 1.4, O.ph[2] + w], true) + '")'; }
      l.style.clipPath = clip;
      /* a phone screen stands taller than the stage and slides past while its scene is up */
      var over = O.h + dvH * 0.2 - dvH, v = ss(0, 1, dvAt - (j >> 1) * UNIT);
      dvS[j].style.transform = over > 0 && !mq.matches ? "translate3d(0," + (over / 2 * (1 - 2 * v)).toFixed(1) + "px,0)" : "";
    });
    if (dvAt !== dvTo || open || lens.r) dvRAF = requestAnimationFrame(dvFrame); else dvTs = 0;
  }
  function dvKick() { if (!dvRAF && !RM) dvRAF = requestAnimationFrame(dvFrame); }
  function onDV() {
    var r = dv.getBoundingClientRect(); if (RM || r.top > innerHeight || r.bottom < 0) return;
    dvTo = Math.max(0, -r.top / dvH); dvKick();
  }
  /* redraws a screen as chalk: outlines from its own edges, hatching where it is dark (or light, on a dark UI), a ruled frame around it */
  function chalk(cv, src, ar) {
    var w = ar < 1 ? 560 : 1200, h = Math.round(w / ar), pad = 34, t = document.createElement("canvas"), tc = t.getContext("2d", { willReadFrequently: true }), x, y, i, r = seeded(p.title + w);
    t.width = w; t.height = h; tc.drawImage(src, 0, 0, w, h);
    var d = tc.getImageData(0, 0, w, h), px = d.data, L = new Float32Array(w * h), sum = 0;
    for (i = 0; i < L.length; i++) sum += L[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11;
    var dark = sum / L.length < 110;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var sx = Math.max(1, Math.min(w - 2, Math.round(x + 1.6 * Math.sin(y * 0.023)))), sy = Math.max(1, Math.min(h - 2, Math.round(y + 1.6 * Math.sin(x * 0.019)))), o = sy * w + sx;
      var e = Math.abs(L[o + 1] - L[o - 1]) + Math.abs(L[o + w] - L[o - w]), a = Math.min(1, Math.max(0, e - 4) / 42);
      if ((dark ? L[o] > 150 : L[o] < 120) && (x + y) % 8 < 2) a = Math.max(a, 0.34);
      i = (y * w + x) * 4; px[i] = 241; px[i + 1] = 236; px[i + 2] = 225; px[i + 3] = 255 * a * (0.55 + r() * 0.45);
    }
    tc.putImageData(d, 0, 0);
    cv.width = w + 2 * pad; cv.height = h + 2 * pad;
    cv.style.cssText = "left:" + (-pad / w * 100) + "%;top:" + (-pad / h * 100) + "%;width:" + (cv.width / w * 100) + "%;height:" + (cv.height / h * 100) + "%";
    var c = cv.getContext("2d"); c.drawImage(t, pad, pad); c.strokeStyle = "rgba(241,236,225,.8)"; c.lineCap = "round";
    function j() { return (r() - 0.5) * 7; }
    [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]].forEach(function (s) {
      for (var n = 0; n < 2; n++) { var ux = s[2] - s[0], uy = s[3] - s[1], ov = 10 + r() * 18; c.lineWidth = 1 + r() * 1.4; c.beginPath(); c.moveTo(pad + s[0] * w - ux * ov + j(), pad + s[1] * h - uy * ov + j()); c.lineTo(pad + s[2] * w + ux * ov + j(), pad + s[3] * h + uy * ov + j()); c.stroke(); }
    });
  }
  /* the picture decides the layout: phone shots stand, desktop shots lie */
  dvL.forEach(function (l, k) {
    if (!(k % 2)) return;
    var img = $("img", l), sk = dvL[k - 1];
    function ready() {
      var ar = img.naturalWidth / img.naturalHeight; if (dead || !ar) return;
      [l, sk].forEach(function (el) { el.style.setProperty("--ar", ar.toFixed(4)); el.classList.toggle("tall", ar < 1); });
      if (RM) return;
      sizeDV(); dvKick(); later(function () { chalk($("canvas", sk), img, ar); }, 0);
    }
    if (!img) { if (!RM) later(function () { chalk($("canvas", sk), $("canvas", l), 1.6); }, 400); }
    else if (img.complete) ready(); else listen(img, "load", ready);
  });
  if (!RM) {
    listen(stage, "pointermove", function (e) { if (e.pointerType === "mouse" || ptr) { ptr = { x: e.clientX, y: e.clientY }; dvKick(); } }, { passive: true });
    listen(stage, "pointerdown", function (e) { if (e.pointerType !== "mouse") { ptr = { x: e.clientX, y: e.clientY }; dvKick(); } });
    listen(stage, "pointerleave", function () { ptr = null; });
    ["pointerup", "pointercancel"].forEach(function (t) { listen(stage, t, function (e) { if (e.pointerType !== "mouse") ptr = null; }); });
    sizeDV();
  }
  /* outcome: figures roll in, then the stack tags drop in */
  var ocIO = null, ocEls = $$("#oc, #ocTools");
  if (RM || !("IntersectionObserver" in window)) ocEls.forEach(function (el) { el.classList.add("in"); });
  else { ocIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ocIO.unobserve(e.target); e.target.classList.add("in"); } }); }, { rootMargin: "0px 0px -18% 0px" }); ocEls.forEach(function (el) { ocIO.observe(el); }); }
  /* voice: the letter writes itself once in view; the link rows fill with ink under the pointer */
  var ltIO = null, ltEls = $$("#lt, #voice .lt-go, #next");
  ltEls.forEach(function (a) { if (a.classList.contains("lt-go")) I.spreadOnHover(a, a); });
  if (RM || !("IntersectionObserver" in window)) ltEls.forEach(function (el) { el.classList.add("in"); });
  else { ltIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ltIO.unobserve(e.target); e.target.classList.add("in"); } }); }, { rootMargin: "0px 0px -20% 0px" }); ltEls.forEach(function (el) { ltIO.observe(el); }); }
  function onScroll() {
    onCover(); onBrief(); onDV();
    if (RM) return;
    /* the title page drifts apart as it leaves: enso turns and sinks, text lifts */
    var y = scrollY;
    if (y < innerHeight * 1.2) { chArt.style.transform = "translate3d(0," + (y * 0.22).toFixed(1) + "px,0) rotate(" + (y * 0.035).toFixed(2) + "deg)"; chTxt.style.transform = "translate3d(0," + (y * -0.08).toFixed(1) + "px,0)"; }
  }
  listen(window, "scroll", function () { if (scrollQueued) return; scrollQueued = true; requestAnimationFrame(function () { scrollQueued = false; if (!dead) onScroll(); }); }, { passive: true });
  sizeBF(); onScroll();

  var nxs = $("#next");
  listen(nxs, "pointerenter", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    var r = nxs.getBoundingClientRect();
    $$(".blob", nxs).forEach(function (b) { b.style.left = (e.clientX - r.left) + "px"; b.style.top = (e.clientY - r.top) + "px"; b.style.setProperty("--s", (Math.hypot(r.width, r.height) / 24).toFixed(1)); });
    nxs.classList.add("inked");
  });
  listen(nxs, "pointerleave", function () { nxs.classList.remove("inked"); });

  var stopReveal = I.revealSections();
  var stopCur = I.cursor();
  I.bindLinks(document);
  var stopNav = I.autoNav($("#nav"));
  function start() {
    document.documentElement.classList.add("booted");
    $("#ch").classList.add("go");
    later(function () { $("#pseal").classList.add("stamp"); }, RM ? 0 : 1500);
  }
  if (document.documentElement.classList.contains("veil-in")) I.arrive({ start: start });
  else start();

  return function () {
    dead = true;
    ac.abort();
    timers.forEach(clearTimeout);
    if (dvRAF) cancelAnimationFrame(dvRAF);
    if (fmIO) fmIO.disconnect();
    if (ocIO) ocIO.disconnect();
    if (ltIO) ltIO.disconnect();
    stopReveal && stopReveal();
    stopCur && stopCur();
    stopNav && stopNav();
  };
}
