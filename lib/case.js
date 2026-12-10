import { BC } from "./content";
import { INK, resetBrushIds } from "./ink.js";

var I = INK;
var cache = Object.create(null);

export function caseMarkup(slug) {
  if (Object.prototype.hasOwnProperty.call(cache, slug)) return cache[slug];
  resetBrushIds();
  var esc = I.esc, seeded = I.seeded, ss = I.ss, ROMAN = I.ROMAN, INKC = I.INKC, PAPER = I.PAPER;
  var P = BC.projects || [], idx = -1;
  for (var i = 0; i < P.length; i++) if (P[i].slug === slug) idx = i;
  if (idx < 0) { cache[slug] = null; return null; }
  var p = P[idx], nx = P[(idx + 1) % P.length], n = P.length;
  function num(k) { return String(k + 1).padStart(2, "0"); }
  var feats = p.features || [], res = p.results || [], links = p.links || {};
  function words(t) { return String(t || "").split(/\s+/).filter(Boolean).map(function (w) { return '<span class="s">' + esc(w) + "</span>"; }).join(" "); }
  function sents(t) { return (String(t || "").match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(function (x) { return '<span class="s">' + esc(x.trim()) + "</span>"; }).join(" "); }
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
    '<section class="ink-sec dark brief" id="brief"><div class="inner wrap"><span class="label"><b>01</b> The brief</span>' +
    '<h2 class="big"><span class="ln"><span>Crossed out,</span></span><span class="ln"><span><em>then written.</em></span></span></h2>' +
    '<div class="bf" id="bf"><span class="bf-mid" aria-hidden="true"><i></i></span><div class="bf-c"><h3>The challenge<svg viewBox="0 0 300 18" preserveAspectRatio="none">' + I.underline(300, 18, "chl", 3, 6, { dur: 0.8, delay: 0.6, color: p.color, filter: "dry" }) + '</svg></h3><p class="bf-t">' + sents(p.challenge) + "</p></div>" +
    '<div class="bf-a"><h3>Our approach<svg viewBox="0 0 300 18" preserveAspectRatio="none">' + I.underline(300, 18, "apr", 3, 6, { dur: 0.8, delay: 0.9, color: p.color, filter: "dry" }) + '</svg></h3><p class="bf-t">' + words(p.solution) + "</p></div></div></div></section>" +
    (feats.length ? '<section class="ink-sec light" id="features"><div class="inner wrap"><span class="label"><b>02</b> What we built</span><h2 class="big"><span class="ln"><span>The pieces</span></span><span class="ln"><span><em>that matter.</em></span></span></h2>' +
      '<div class="fm" id="fm"><svg class="fm-lines" id="fmLines" aria-hidden="true"></svg>' +
      '<div class="fm-core" aria-hidden="true" style="grid-row:1 / span ' + Math.ceil(feats.length / 2) + '"><svg viewBox="0 0 200 200">' + core + "</svg><span>" + esc(p.title) + "</span></div>" +
      feats.map(function (f, i) {
        return '<article class="fm-card ' + (i % 2 ? "r" : "l") + '" style="--i:' + i + ";grid-row:" + (Math.floor(i / 2) + 1) + '"><span class="fm-n">' + (ROMAN[i] || i + 1) + ".</span><h3>" + esc(f.title) + "</h3><p>" + esc(f.desc) + "</p></article>";
      }).join("") +
      "</div></div></section>" : "") +
    '<section class="ink-sec dark screens" id="screens"><div class="inner"><div class="wrap"><span class="label"><b>03</b> Screens</span><h2 class="big"><span class="ln"><span>Sketches that</span></span><span class="ln"><span><em>became product.</em></span></span></h2></div>' +
    '<div class="deal" id="deal"><div class="deal-stage"><div class="deal-row">' + [1, 2, 3].map(function (v, i) {
      var r = seeded(p.title + "s" + i), f = feats[i] || {};
      return '<div class="sc" data-rot="' + ((r() - 0.5) * 3).toFixed(2) + '" style="z-index:' + (3 - i) + '"><div class="flip"><div class="face"><div class="cw" style="--rot:0deg;--c:' + esc(p.color) + '"><div class="card" data-tear="s' + i + '"><div class="thumb"><canvas data-v="' + v + '"></canvas><div class="spread"></div><div class="spread k"></div></div><div class="cap"><b>' + esc(f.title || ("View " + (i + 2))) + "</b><span>Fig. " + (i + 2) + "</span></div></div></div></div>" +
        '<div class="face back" aria-hidden="true"><span class="seal">' + esc((p.title || "?")[0]) + '</span><span class="fg">Fig. ' + (i + 2) + "</span></div></div></div>";
    }).join("") +
    "</div></div></div></div></section>" +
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
    '<span class="label"><b>→</b> Next case · ' + num((idx + 1) % n) + "</span>" +
    '<a class="big" href="' + I.projectUrl(nx) + '" data-ink data-color="' + esc(nx.color) + '" data-title="' + esc(nx.title) + '" data-cursor="Open"><span class="t">' + esc(nx.title) + '</span><span class="sub">' + esc(nx.category) + " · " + esc(nx.year) + "</span></a>" +
    '<a class="back" href="/#work" data-ink data-title="The archive">or return to the archive</a></section>' +
    '<footer class="endfoot"><div class="foot"><span>' + esc(BC.brand) + " © " + new Date().getFullYear() + '</span><a href="mailto:' + esc(BC.email) + '">' + esc(BC.email) + '</a><div class="soc">' + (BC.socials || []).map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + "</a>"; }).join("") + "</div></div></footer>";
  cache[slug] = html;
  return html;
}

export function mountCase(slug) {
  var $ = I.$, $$ = I.$$, RM = I.RM, ss = I.ss;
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
    $$("#deal canvas").forEach(function (cv) { I.paintThumb(cv, p, { multi: false, variant: +cv.getAttribute("data-v") }); });
    I.tear($$(".card"));
  }
  $$("#deal .cw").forEach(function (c) { I.spreadOnHover(c, $(".thumb", c)); });

  paint();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!dead) { I.tear($$(".card")); sizeFM(); } });
  var rzT;
  listen(window, "resize", function () { clearTimeout(rzT); rzT = later(function () { paint(); sizeFM(); onScroll(); }, 250); });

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
  /* brief: the first stretch of scroll strikes the problem sentence by sentence, the rest writes the answer word by word */
  var bf = $("#bf"), bfC = $$("#bf .bf-c .s"), bfA = $$("#bf .bf-a .s"), bfMid = $("#bf .bf-mid i"), bfK = -1;
  function onBrief() {
    if (!bf) return;
    var r = bf.getBoundingClientRect(), vh = innerHeight;
    if (!RM && (r.top > vh || r.bottom < 0)) return;
    var p = RM ? 1 : Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height + vh * 0.15)));
    var kC = Math.round(Math.min(1, p / 0.4) * bfC.length), kA = Math.min(bfA.length, Math.round(Math.max(0, (p - 0.4) / 0.6) * bfA.length * 1.05)), k = kC * 1000 + kA;
    if (k === bfK) return; bfK = k;
    bfC.forEach(function (s, i) { s.classList.toggle("on", i < kC); });
    bfA.forEach(function (s, i) { s.classList.toggle("on", i < kA); });
    bfMid.style.transform = "scaleY(" + p.toFixed(3) + ")";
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
  /* screens: the sheets wait face down in a pile; scrolling deals them into a fanned row, each turning over as it lands */
  var deal = $("#deal"), slots = $$("#deal .sc"), flips = $$("#deal .flip");
  function onDeal() {
    if (!deal) return;
    if (RM || mq.matches) { slots.forEach(function (s, i) { s.style.transform = ""; flips[i].style.transform = ""; }); deal.classList.add("dealt"); return; }
    var r = deal.getBoundingClientRect(), vh = innerHeight;
    if (r.top > vh || r.bottom < 0) return;
    var p = Math.max(0, Math.min(1, (vh * 0.35 - r.top) / (r.height - vh + vh * 0.35))), n = slots.length, mid = (n - 1) / 2, W = slots[0].offsetWidth, gap = innerWidth * 0.035;
    slots.forEach(function (s, i) {
      var q = Math.max(0, Math.min(1, (p - i * 0.1) / 0.6)), e = 1 - Math.pow(1 - q, 3), d = i - mid;
      var x = d * 14 * (1 - e) + d * (W + gap) * e, y = -i * 10 * (1 - e) + Math.abs(d) * 22 * e, rot = d * 5 * (1 - e) + (+s.getAttribute("data-rot")) * e;
      s.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + rot.toFixed(2) + "deg) scale(" + (0.9 + 0.1 * e).toFixed(4) + ")";
      flips[i].style.transform = "perspective(1400px) rotateY(" + (180 * (1 - ss(0.35, 0.9, q))).toFixed(1) + "deg)";
    });
    deal.classList.toggle("dealt", p > 0.8);
  }
  /* outcome: figures roll in, then the stack tags drop in */
  var ocIO = null, ocEls = $$("#oc, #ocTools");
  if (RM || !("IntersectionObserver" in window)) ocEls.forEach(function (el) { el.classList.add("in"); });
  else { ocIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ocIO.unobserve(e.target); e.target.classList.add("in"); } }); }, { rootMargin: "0px 0px -18% 0px" }); ocEls.forEach(function (el) { ocIO.observe(el); }); }
  /* voice: the letter writes itself once in view; the link rows fill with ink under the pointer */
  var ltIO = null, ltEls = $$("#lt, #voice .lt-go");
  ltEls.forEach(function (a) { if (a.classList.contains("lt-go")) I.spreadOnHover(a, a); });
  if (RM || !("IntersectionObserver" in window)) ltEls.forEach(function (el) { el.classList.add("in"); });
  else { ltIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ltIO.unobserve(e.target); e.target.classList.add("in"); } }); }, { rootMargin: "0px 0px -20% 0px" }); ltEls.forEach(function (el) { ltIO.observe(el); }); }
  function onScroll() {
    onCover(); onBrief(); onDeal();
    if (RM) return;
    /* the title page drifts apart as it leaves: enso turns and sinks, text lifts */
    var y = scrollY;
    if (y < innerHeight * 1.2) { chArt.style.transform = "translate3d(0," + (y * 0.22).toFixed(1) + "px,0) rotate(" + (y * 0.035).toFixed(2) + "deg)"; chTxt.style.transform = "translate3d(0," + (y * -0.08).toFixed(1) + "px,0)"; }
  }
  listen(window, "scroll", function () { if (scrollQueued) return; scrollQueued = true; requestAnimationFrame(function () { scrollQueued = false; if (!dead) onScroll(); }); }, { passive: true });
  onScroll();

  var nxs = $("#next");
  listen(nxs, "pointerenter", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    var r = nxs.getBoundingClientRect();
    $$(".blob", nxs).forEach(function (b) { b.style.left = (e.clientX - r.left) + "px"; b.style.top = (e.clientY - r.top) + "px"; b.style.setProperty("--s", (Math.hypot(r.width, r.height) / 24).toFixed(1)); });
    nxs.classList.add("inked"); I.plop(0.3);
  });
  listen(nxs, "pointerleave", function () { nxs.classList.remove("inked"); });

  var stopReveal = I.revealSections();
  var stopCur = I.cursor();
  I.bindLinks(document);
  var stopNav = I.autoNav($("#nav")), stopSnd = I.sound();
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
    if (fmIO) fmIO.disconnect();
    if (ocIO) ocIO.disconnect();
    if (ltIO) ltIO.disconnect();
    stopReveal && stopReveal();
    stopCur && stopCur();
    stopNav && stopNav();
    stopSnd && stopSnd();
  };
}
