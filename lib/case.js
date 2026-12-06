import { BC } from "./content";
import { INK, resetBrushIds } from "./ink.js";

var I = INK;
var cache = Object.create(null);

export function caseMarkup(slug) {
  if (Object.prototype.hasOwnProperty.call(cache, slug)) return cache[slug];
  resetBrushIds();
  var esc = I.esc, seeded = I.seeded, ROMAN = I.ROMAN, INKC = I.INKC, PAPER = I.PAPER;
  var P = BC.projects || [], idx = -1;
  for (var i = 0; i < P.length; i++) if (P[i].slug === slug) idx = i;
  if (idx < 0) { cache[slug] = null; return null; }
  var p = P[idx], nx = P[(idx + 1) % P.length], n = P.length;
  function num(k) { return String(k + 1).padStart(2, "0"); }
  var feats = p.features || [], res = p.results || [], links = p.links || {};
  var firstSentence = (p.solution || p.desc || "").split(". ")[0].replace(/\.$/, "") + ".";
  var titleHTML = esc(p.title).split(" ").map(function (w, i, a) {
    var inner = i === a.length - 1 && a.length > 1 ? "<em>" + w + "</em>" : w;
    return '<span class="ch-l" style="animation-delay:' + (0.06 + i * 0.07) + 's">' + inner + "</span>";
  }).join(" ");
  var html =
    '<header class="ch" id="ch"><canvas id="wash" aria-hidden="true"></canvas>' +
    '<div class="crumbs"><a href="/#work" data-ink data-title="The archive">← The archive</a><span>Case ' + num(idx) + " / " + String(n).padStart(2, "0") + "</span><span>" + esc(p.category) + "</span><span>" + esc(p.year) + "</span></div>" +
    '<div class="seal" id="pseal">' + esc((p.title || "?")[0]) + "</div>" +
    '<h1 id="ptitle">' + titleHTML + "</h1>" +
    '<p class="lede">' + esc(p.desc) + "</p>" +
    '<dl class="meta">' + [["Client", p.client], ["Role", p.role], ["Duration", p.duration], ["Platforms", p.platforms], ["Year", p.year]].filter(function (m) { return m[1]; }).map(function (m) { return "<div><dt>" + m[0] + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl>" +
    "</header>" +
    '<section class="cover"><div class="par" id="par"><div class="cw" id="coverCw" style="--c:' + esc(p.color) + '"><div class="card" data-tear="cover"><div class="thumb"><canvas id="coverCv"></canvas><div class="spread"></div><div class="spread k"></div></div></div></div></div>' +
    '<div class="cap"><span>Fig. 1 — ' + esc(p.title) + ", main view</span><span>" + (p.tags || []).map(esc).join(" · ") + "</span></div></section>" +
    '<section class="ink-sec dark brief" id="brief"><div class="inner wrap"><span class="label"><b>01</b> The brief</span>' +
    '<p class="pull">' + esc(firstSentence).replace(/^(\S+\s+\S+\s+\S+)/, "<em>$1</em>") + "</p>" +
    '<div class="two"><div><h3>The challenge<svg viewBox="0 0 300 18" preserveAspectRatio="none">' + I.underline(300, 18, "chl", 3, 6, { dur: 0.8, delay: 0.6, color: p.color, filter: "dry" }) + "</svg></h3><p>" + esc(p.challenge) + "</p></div>" +
    '<div><h3>Our approach<svg viewBox="0 0 300 18" preserveAspectRatio="none">' + I.underline(300, 18, "apr", 3, 6, { dur: 0.8, delay: 0.9, color: p.color, filter: "dry" }) + "</svg></h3><p>" + esc(p.solution) + "</p></div></div></div></section>" +
    (feats.length ? '<section class="ink-sec light" id="features"><div class="inner wrap"><span class="label"><b>02</b> What we built</span><h2 class="big">The pieces<br><em>that matter.</em></h2><div class="feat-list">' +
      feats.map(function (f, i) {
        var r = seeded("ft" + i), pts = [];
        for (var k = 0; k <= 30; k++) { var t = k / 30; pts.push([t * 300, 50 + Math.sin(t * 2 + r()) * 6 + (r() - 0.5) * 2]); }
        return '<div class="ft"><span class="rn">' + (ROMAN[i] || i + 1) + '.</span><h3><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path class="swipe" pathLength="1" d="M' + pts.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L") + '" stroke="' + INKC + '" stroke-width="88" fill="none" stroke-linecap="round" filter="url(#roughen)"/></svg>' + esc(f.title) + "</h3><p>" + esc(f.desc) + "</p></div>";
      }).join("") +
      "</div></div></section>" : "") +
    '<section class="ink-sec dark screens" id="screens"><div class="inner"><div class="wrap"><span class="label"><b>03</b> Screens</span><h2 class="big">Sketches that<br><em>became product.</em></h2></div>' +
    '<div class="strip" id="strip">' + [1, 2, 3].map(function (v, i) {
      var r = seeded(p.title + "s" + i), f = feats[i] || {};
      return '<div class="cw" style="--rot:' + ((r() - 0.5) * 3).toFixed(2) + "deg;--c:" + esc(p.color) + '"><div class="card" data-tear="s' + i + '"><div class="thumb"><canvas data-v="' + v + '"></canvas><div class="spread"></div><div class="spread k"></div></div><div class="cap"><b>' + esc(f.title || ("View " + (i + 2))) + "</b><span>Fig. " + (i + 2) + "</span></div></div></div>";
    }).join("") +
    "</div></div></section>" +
    (res.length ? '<section class="ink-sec light" id="results"><div class="inner wrap"><span class="label"><b>04</b> Outcome</span><h2 class="big">What changed<br><em>after launch.</em></h2>' +
      '<div class="res">' + res.map(function (s, i) { return '<div><b data-count="' + (+s.value || 0) + '" data-suffix="' + esc(s.suffix) + '">0' + esc(s.suffix) + '</b><svg viewBox="0 0 200 26" preserveAspectRatio="none">' + I.underline(200, 26, "rs" + i, 4, 8, { dur: 0.8, delay: 0.5 + i * 0.15, color: p.color, filter: "dry" }) + "</svg><span>" + esc(s.label) + "</span></div>"; }).join("") + "</div>" +
      '<div class="tools"><span class="label"><b>●</b> Built with</span>' + (p.tags || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("<i></i>") + "</div></div></section>" : "") +
    ((p.quote || links.live || links.store) ? '<section class="ink-sec dark qt" id="voice"><div class="inner wrap"><span class="label"><b>05</b> In their words</span>' +
      (p.quote ? "<figure><blockquote>" + esc(p.quote.text) + "</blockquote><figcaption>" + esc(p.quote.name) + " — " + esc(p.client || p.title) + "</figcaption></figure>" : "") +
      '<div class="links">' + (links.live ? '<a href="' + esc(links.live) + '" target="_blank" rel="noopener">Visit the live site ↗<svg viewBox="0 0 300 18" preserveAspectRatio="none">' + I.underline(300, 18, "lv", 3, 6, { dur: 0.8, delay: 0.7, color: PAPER, filter: "dry" }) + "</svg></a>" : "") +
      (links.store ? '<a href="' + esc(links.store) + '" target="_blank" rel="noopener">Get the app ↗<svg viewBox="0 0 300 18" preserveAspectRatio="none">' + I.underline(300, 18, "st", 3, 6, { dur: 0.8, delay: 0.8, color: PAPER, filter: "dry" }) + "</svg></a>" : "") + "</div></div></section>" : "") +
    '<section class="next" id="next" style="--nc:' + esc(nx.color) + '"><div class="blob"></div><div class="blob k"></div>' +
    '<span class="label"><b>→</b> Next case · ' + num((idx + 1) % n) + "</span>" +
    '<a class="big" href="' + I.projectUrl(nx) + '" data-ink data-color="' + esc(nx.color) + '" data-title="' + esc(nx.title) + '" data-cursor="Open"><span class="t">' + esc(nx.title) + '</span><span class="sub">' + esc(nx.category) + " · " + esc(nx.year) + "</span></a>" +
    '<a class="back" href="/#work" data-ink data-title="The archive">or return to the archive</a></section>' +
    '<footer class="endfoot"><div class="foot"><span>' + esc(BC.brand) + " © " + new Date().getFullYear() + '</span><a href="mailto:' + esc(BC.email) + '">' + esc(BC.email) + '</a><div class="soc">' + (BC.socials || []).map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + "</a>"; }).join("") + "</div></div></footer>";
  cache[slug] = html;
  return html;
}

export function mountCase(slug) {
  var $ = I.$, $$ = I.$$, seeded = I.seeded, RM = I.RM, hexA = I.hexA;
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
    $$("#strip canvas").forEach(function (cv) { I.paintThumb(cv, p, { multi: false, variant: +cv.getAttribute("data-v") }); });
    I.tear($$(".card"));
    sizeWash();
  }
  I.spreadOnHover($("#coverCw"), $("#coverCw .thumb"));
  $$("#strip .cw").forEach(function (c) { I.spreadOnHover(c, $(".thumb", c)); });

  var wash = $("#wash"), wctx = wash.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), washDone = false, washK = 0, washR = null;
  function sizeWash() {
    var ch = $("#ch"), w = ch.clientWidth * dpr, h = ch.clientHeight * dpr;
    if (wash.width === w && wash.height === h) return;
    wash.width = w; wash.height = h; wctx.setTransform(dpr, 0, 0, dpr, 0, 0); washR = null;
    if (washDone) drawWash(1);
  }
  /* incremental: each frame adds only the new blots (the canvas keeps the old ones) instead of repainting all 420 */
  function drawWash(prog) {
    var W = wash.width / dpr, H = wash.height / dpr, N = 420, r, lim = Math.floor(N * prog);
    if (!washR) { wctx.clearRect(0, 0, W, H); washR = seeded(p.title + "wash"); washK = 0; }
    r = washR; wctx.globalCompositeOperation = "multiply";
    for (; washK < lim; washK++) {
      var t = washK / N, x = W * (0.35 + t * 0.75) + Math.sin(t * 5) * W * 0.04, y = H * (0.12 + Math.sin(t * 3.2 + 0.5) * 0.22 + t * 0.18) + (r() - 0.5) * H * 0.12, rad = H * 0.16 * (1 - t * 0.5) * (0.4 + r() * 0.8);
      I.blot(wctx, x, y, rad, p.color, W < 700 ? 0.012 : 0.02, r);
    }
    if (prog >= 1) { for (var s = 0; s < 60; s++) { wctx.beginPath(); wctx.arc(W * (0.3 + r() * 0.7), H * (r() * 0.8), 0.8 + r() * 3, 0, 6.283); wctx.fillStyle = hexA(p.color, 0.5 + r() * 0.4); wctx.fill(); } }
    wctx.globalCompositeOperation = "source-over";
  }
  function animWash() {
    if (RM) { washDone = true; drawWash(1); return; }
    var t0 = null;
    (function f(ts) {
      if (dead) return;
      if (!t0) t0 = ts;
      var q = Math.min(1, (ts - t0) / 900);
      drawWash(1 - Math.pow(1 - q, 2));
      if (q < 1) requestAnimationFrame(f); else washDone = true;
    })(performance.now());
  }

  paint();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!dead) I.tear($$(".card")); });
  var rzT;
  listen(window, "resize", function () { clearTimeout(rzT); rzT = later(function () { paint(); measureStrip(); }, 250); });

  var par = $("#par"), strip = $("#strip"), scr = $("#screens"), mq = matchMedia("(max-width:900px)"), stripD = 0, scrollQueued = false;
  function measureStrip() { if (strip) stripD = Math.max(0, strip.scrollWidth - innerWidth + innerWidth * 0.1); }
  function onScroll() {
    if (RM) return;
    var r = par.getBoundingClientRect();
    par.style.transform = "translate3d(0," + (Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)) * -24).toFixed(1) + "px,0)";
    if (!mq.matches) { var s = scr.getBoundingClientRect(), pr = Math.max(0, Math.min(1, (innerHeight - s.top) / (s.height + innerHeight))); strip.style.transform = "translate3d(" + (innerWidth * 0.08 - pr * stripD).toFixed(1) + "px,0,0)"; }
  }
  listen(window, "scroll", function () { if (scrollQueued) return; scrollQueued = true; requestAnimationFrame(function () { scrollQueued = false; if (!dead) onScroll(); }); }, { passive: true });
  measureStrip(); onScroll();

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
    I.soak($("#ptitle"), 80, 900);
    animWash();
    later(function () { $("#pseal").classList.add("stamp"); }, RM ? 0 : 620);
  }
  if (document.documentElement.classList.contains("veil-in")) I.arrive({ start: start });
  else start();

  return function () {
    dead = true;
    ac.abort();
    timers.forEach(clearTimeout);
    stopReveal && stopReveal();
    stopCur && stopCur();
    stopNav && stopNav();
  };
}
