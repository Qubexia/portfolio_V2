import { BC, contentVersion } from "./content";
import { INK, resetBrushIds } from "./ink.js";

var I = INK;
var cache = Object.create(null), cacheV = -1;

/* the three screens: shots[0..2] when the project has its own cover list, otherwise the ones after the cover; null = drawn stand-in */
function screensOf(p) { var sh = p.shots || []; return sh.length ? (p.cover ? sh.slice(0, 3) : sh.slice(1, 4)) : [null, null, null]; }

export function caseMarkup(slug) {
  if (cacheV !== contentVersion) { cache = Object.create(null); cacheV = contentVersion; }
  if (Object.prototype.hasOwnProperty.call(cache, slug)) return cache[slug];
  resetBrushIds();
  var esc = I.esc, seeded = I.seeded, ss = I.ss, ROMAN = I.ROMAN, PAPER = I.PAPER;
  var P = BC.projects || [], idx = -1;
  for (var i = 0; i < P.length; i++) if (P[i].slug === slug) idx = i;
  if (idx < 0) { cache[slug] = null; return null; }
  var p = P[idx], nx = P[(idx + 1) % P.length], n = P.length;
  function num(k) { return String(k + 1).padStart(2, "0"); }
  var feats = p.features || [], res = p.results || [], links = p.links || {}, fld = I.field(p.color), nf = I.field(nx.color), scr = screensOf(p), mob = I.isMobile(p);
  /* the title is as big as its length allows on one line; the longest word decides on phones, where it wraps */
  function fit(t) { t = String(t || ""); return "--fs:" + Math.min(17, 150 / Math.max(6, t.length)).toFixed(2) + ";--fw:" + Math.min(24, 150 / Math.max.apply(null, t.split(" ").map(function (w) { return Math.max(4, w.length); }))).toFixed(2); }
  function head(no, label, a, b) { return '<div class="sh wrap" data-r><span class="label fx"><b>' + no + "</b> " + label + '</span><h2 class="big"><span class="rise"><span>' + a + '</span></span><span class="rise"><span style="--i:1"><em>' + b + "</em></span></span></h2></div>"; }
  var index = P.map(function (q, k) {
    return '<li><a href="' + I.projectUrl(q) + '" data-ink data-color="' + esc(q.color) + '" data-title="' + esc(q.title) + '" aria-label="Case ' + num(k) + ": " + esc(q.title) + '"' + (k === idx ? ' aria-current="page"' : "") + ' style="--c:' + esc(q.color) + '"></a></li>';
  }).join("");
  var enso = I.brush(I.ensoPts(200, 200, 150, -80, 328, 200, p.slug || p.title), function (t) { return 34 * ss(0, 0.04, t) * (1 - 0.5 * t) + 2.4; }, { dur: 1.3, delay: 0.25, color: p.color, dry: 7, bg: PAPER, jit: 0.2 });
  /* outcome odometer: each digit is a strip 0-9 twice over, so it spins a full turn before settling on its value */
  var DIG = "";
  for (var d = 0; d < 20; d++) DIG += "<span>" + (d % 10) + "</span>";
  function odo(v) { return Array.from(String(v)).map(function (c, j, a) { return /\d/.test(c) ? '<span class="od" aria-hidden="true"><span class="od-r" style="--d:' + (10 + +c) + ";--j:" + (a.length - 1 - j) + '">' + DIG + "</span></span>" : '<span aria-hidden="true">' + esc(c) + "</span>"; }).join(""); }
  /* the client's signature: a looping pen scribble (prolate cycloid) with a tail */
  var sr = seeded((p.slug || p.title) + "sig"), sp = [], amps = [0, 0, 0, 0, 0, 0].map(function () { return 0.55 + sr() * 0.6; });
  for (var si = 0; si <= 150; si++) { var st = si / 150, th = st * 9 * Math.PI + 0.7 * Math.sin(st * 6), cap = 1 + 1.3 * Math.exp(-Math.pow((st - 0.04) / 0.07, 2)), amp = 13 * cap * amps[Math.min(5, Math.floor(st * 4.5))]; sp.push([16 + st * 196 - 15 * Math.sin(th), 40 - amp * Math.cos(th) - st * 8 + (sr() - 0.5) * 1.2]); }
  var sigEnd = sp[sp.length - 1], sig = I.brush(I.chain([sp, I.quad(sigEnd, [sigEnd[0] + 30, sigEnd[1] + 26], [252, 26], 24)]), function (t) { return 2.6 * ss(0, 0.04, t) * (1 - 0.45 * t) + 1.1; }, { dur: 1.5, delay: 0.9, color: PAPER, jit: 0.3 });
  var spec = [["Client", p.client], ["Role", p.role], ["Duration", p.duration], ["Platforms", p.platforms], ["Year", p.year]].filter(function (m) { return m[1]; });
  var html =
    '<header class="ch" id="ch">' +
    '<div class="ch-top fx"><a class="ch-back" href="/#work" data-ink data-title="The archive">← The archive</a>' +
    '<nav class="ch-idx" aria-label="Cases"><span><b>' + num(idx) + "</b> / " + String(n).padStart(2, "0") + "</span><ol>" + index + "</ol></nav></div>" +
    '<div class="ch-art" aria-hidden="true"><svg viewBox="0 0 400 400">' + enso + '</svg><div class="seal">' + esc((p.title || "?")[0]) + "</div></div>" +
    '<div class="ch-mid"><span class="label fx"><b>●</b> ' + esc(p.category) + '</span><h1 id="ptitle" style="' + fit(p.title) + '">' + I.words(p.title) + "</h1></div>" +
    '<div class="ch-b"><p class="lede fx" style="--i:3">' + esc(p.desc) + '</p><dl class="ch-spec">' + spec.map(function (m, k) { return '<div class="fx" style="--i:' + (k + 4) + '"><dt>' + m[0] + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl></div></header>" +
    '<section class="cover" aria-label="Main view" style="--fbg:' + fld[0] + ";--ffg:" + fld[1] + '"><div class="cv-f">' + I.prints(p, true) + "</div></section>" +
    '<section class="ink-sec dark brief" id="brief">' + I.edge("b") + head("01", "The brief", "The problem,", "and the answer.") +
    '<div class="bf" style="--fbg:' + fld[0] + ";--ffg:" + fld[1] + '">' + [["c", "The challenge", p.challenge], ["a", "Our approach", p.solution]].filter(function (b) { return b[2]; }).map(function (b) {
      return '<div class="bf-b bf-' + b[0] + '"><div class="bf-in" data-r><h3 class="rise"><span>' + b[1] + '</span></h3><p class="bf-t">' + I.words(b[2]) + "</p></div></div>";
    }).join("") + "</div></section>" +
    (feats.length ? '<section class="ink-sec light" id="features">' + head("02", "What we built", "The pieces", "that matter.") +
      '<div class="ft wrap">' + feats.map(function (f, i) {
        return '<article data-r><i class="hair"></i><span class="ft-n fx">' + (ROMAN[i] || i + 1) + '.</span><h3 class="rise"><span>' + esc(f.title) + '</span></h3><p class="fx" style="--i:2">' + esc(f.desc) + "</p></article>";
      }).join("") + "</div></section>" : "") +
    (scr.length ? '<section class="ink-sec dark screens" id="screens">' + I.edge("s") + head("03", "Screens", "The product,", "up close.") +
      '<div class="sc-w" style="--fbg:' + fld[0] + ";--ffg:" + fld[1] + '">' + scr.map(function (src, i) {
        var f = feats[i] || {}, t = f.title || "View " + (i + 1);
        return '<article class="sc' + (mob ? " mob" : "") + '"><div class="sc-in" data-r><div class="sc-t"><span class="sc-no fx">' + num(i) + " / " + num(scr.length - 1) + '</span><div><h3 class="rise"><span>' + esc(t) + '</span></h3><p class="fx" style="--i:2">' + esc(f.desc) + "</p></div></div>" +
          '<div class="sc-s fx">' + I.screen(p, src, i + 1, "(max-width:900px) 90vw, 60vw", p.title + ": " + t) + "</div></div></article>";
      }).join("") + "</div></section>" : "") +
    (res.length ? '<section class="ink-sec light" id="results">' + head("04", "Outcome", "What changed", "after launch.") +
      '<div class="oc wrap" data-r>' + res.map(function (s, i) {
        var v = +s.value || 0, suf = s.suffix || "";
        return '<div class="oc-s" style="--k:' + i + '"><i class="hair"></i><div class="oc-n" role="img" aria-label="' + esc(v + suf) + '">' + odo(v) + (suf ? '<span class="oc-x">' + esc(suf) + "</span>" : "") +
          '</div><svg viewBox="0 0 200 26" preserveAspectRatio="none" aria-hidden="true">' + I.underline(200, 26, "rs" + i, 4, 8, { dur: 0.8, delay: 0.7 + i * 0.14, color: p.color }) + '</svg><div class="oc-k">' + esc(s.label) + "</div></div>";
      }).join("") + "</div>" +
      '<div class="tools wrap" data-r><span class="label fx"><b>●</b> Built with</span>' + (p.tags || []).map(function (t, i) { return '<span class="tg fx" style="--i:' + (i + 1) + '">' + esc(t) + "</span>"; }).join("") + "</div></section>" : "") +
    ((p.quote || links.live || links.store) ? '<section class="ink-sec dark" id="voice">' + I.edge("v") + '<div class="wrap">' +
      (p.quote ? '<figure class="lt" data-r><span class="label fx"><b>05</b> In their words</span><blockquote>' + I.words(p.quote.text) + "</blockquote>" +
        '<figcaption><svg class="lt-sig" viewBox="0 0 260 72" aria-hidden="true">' + sig + '</svg><span class="lt-who fx" style="--i:6"><b>' + esc(p.quote.name) + "</b>" + esc(p.client || p.title) + "</span></figcaption></figure>" : "") +
      [["live", "Live site", "Visit the live site"], ["store", "App store", "Get the app"]].filter(function (l) { return links[l[0]]; }).map(function (l) {
        return '<a class="ct-mail lt-go" data-r href="' + esc(links[l[0]]) + '" target="_blank" rel="noopener"><span class="ct-k fx">' + l[1] + '</span><span class="ct-addr rise"><span>' + l[2] + '</span></span><i class="ct-arr" aria-hidden="true">↗</i></a>';
      }).join("") + "</div></section>" : "") +
    '<section class="next" style="--fbg:' + nf[0] + ";--ffg:" + nf[1] + '"><a class="nx" data-r href="' + I.projectUrl(nx) + '" data-ink data-color="' + esc(nx.color) + '" data-title="' + esc(nx.title) + '" aria-label="Next case: ' + esc(nx.title) + '">' +
    '<span class="nx-top fx"><span>Next case</span><span>' + num((idx + 1) % n) + " / " + num(n - 1) + '</span></span><span class="nx-t" style="' + fit(nx.title) + '">' + I.words(nx.title) + '</span><span class="nx-go fx" style="--i:3">' + esc(nx.category) + ' <i aria-hidden="true">→</i></span><span class="nx-p">' + I.prints(nx, true) + "</span></a></section>" +
    '<footer class="endfoot"><div class="foot"><span>' + esc(BC.brand) + " © " + new Date().getFullYear() + '</span><a href="mailto:' + esc(BC.email) + '">' + esc(BC.email) + '</a><div class="soc">' + (BC.socials || []).map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + "</a>"; }).join("") + "</div></div></footer>";
  cache[slug] = html;
  return html;
}

export function mountCase(slug) {
  var $ = I.$, P = BC.projects || [], html = document.documentElement;
  if (!$("#ch")) return function () {};
  var ac = new AbortController(), stops = [I.drawSketches(P), I.autoNav($("#nav"))];
  I.drawLogo($("#navEnso"), 0.01, false, true, I.PAPER);
  I.bindLinks(ac.signal);
  function start() { if (ac.signal.aborted) return; html.classList.add("booted"); $("#ch").classList.add("in"); stops.push(I.reveal()); }
  if (html.classList.contains("veil-in")) I.arrive(start); else start();
  return function () { ac.abort(); stops.forEach(function (f) { f(); }); };
}
