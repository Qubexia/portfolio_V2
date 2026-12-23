/* Moving between the pages, the language switch, and the request form. One document holds every page:
   the ink canvas never reloads, so the stroke flows from where it was into the new page. */
import { caseHtml, local, serviceHtml } from '../pages';
import { weeks } from '../parts';

export default function startPages(data) {
{
const $ = s => document.querySelector(s), home = $('#home'), proj = $('#proj'), box = $('#case'), SV = window.SERVICES, D = window.CASES, RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const AR = () => document.documentElement.lang === 'ar', loc = c => local(c, AR());
/* names from the dashboard are escaped for HTML; titles and plain text need them as written */
const plain = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const name = () => { const a = AR() ? 1 : 0; document.title = plain(at.k === 'case' ? a ? `${at.c.ar.n}، من مشاريع BLACKCODE` : `${at.c.n}, a BLACKCODE project` : at.k === 'serv' ? `${at.c.n[a]}${a ? '، ' : ', '}BLACKCODE` : at.k === 'proj' ? a ? 'مشاريع BLACKCODE' : 'BLACKCODE projects' : data.o.seo?.title?.[a] || (a ? 'BLACKCODE، وكالة برمجيات' : 'BLACKCODE, a software agency')) };
const main = $('main'), wait = ms => new Promise(r => setTimeout(r, ms)), root = document.documentElement;
/* four kinds of page live here: the agency, its projects, one project, one service */
const page = u => { const [, kind, slug] = u.pathname.replace(/\/$/, '').split('/'); if (!kind) return { k: 'home' }; if (kind === 'projects' && !slug) return { k: 'proj' };
  const c = kind === 'work' ? D.find(x => x.s === slug) : kind === 'services' ? SV.find(x => x.s === slug) : null; return c ? { k: kind === 'work' ? 'case' : 'serv', c } : null };
const same = (a, b) => a.k === b.k && a.c === b.c, mem = { home: 0, proj: 0 };
let at = { k: '' }, click = '', busy = 0, left = null;
try { history.scrollRestoration = 'manual' } catch { }
const jump = y => scrollTo({ top: y, behavior: 'instant' });
function show() { const p = at, dyn = p.k === 'case' || p.k === 'serv'; home.hidden = p.k !== 'home'; proj.hidden = p.k !== 'proj'; box.hidden = !dyn; root.dataset.page = p.k; box.style.setProperty('--c', p.k === 'serv' ? '#c63a22' : dyn ? p.c.c : '');
  if (dyn) { box.innerHTML = p.k === 'case' ? caseHtml(data, p.c, AR()) : serviceHtml(data, p.c, AR()); window.LANG.fill(box) } else box.innerHTML = ''; name(); window.INK.enter(p.k, dyn ? box : null, p.c); dispatchEvent(new Event('bc:page')) }
async function route(first) {
  const h = location.hash, to = page(location), by = click, was = at; click = ''; if (!to || same(to, at)) { left = null; return }
  const id = ++busy; if (!first && !RM) { main.classList.add('away'); await wait(320); if (id !== busy) return }
  if (was.k in mem) mem[was.k] = left ?? scrollY; left = null; if (!first) window.INK.leave(); at = to; show();
  const dyn = to.k === 'case' || to.k === 'serv', target = !dyn && to.k === 'home' && h.length > 1 && /^#[\w-]+$/.test(h) ? $(h) : null; let e = null;
  if (by === 'back' && was.c) { e = document.querySelector((to.k === 'proj' ? '#proj' : '#home') + ` a[href="/${was.k === 'case' ? 'work' : 'services'}/${was.c.s}"]`) }
  if (e) { const b = (e.closest('.case') || e).getBoundingClientRect(), y = window.INK.card(e); jump(y ?? b.top + scrollY + b.height / 2 - innerHeight / 2); e.focus({ preventScroll: true }) }
  else if (dyn) jump(0); else if (by || first) target ? target.scrollIntoView({ behavior: 'instant' }) : jump(0); else jump(mem[to.k]);
  window.INK.settle(); dispatchEvent(new Event('scroll')); dispatchEvent(new Event('resize'));
  if (dyn && !first) $('#case h1').focus({ preventScroll: true });
  requestAnimationFrame(() => main.classList.remove('away')); if (RM || first) main.classList.remove('away');
}
addEventListener('click', e => { const a = e.target.closest('a[href^="/"]'), to = a && page(a); if (!to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  if (a.classList.contains('skip') && at.k !== 'home') { e.preventDefault(); main.querySelector('h1:not([hidden])')?.focus(); return }
  if (a.hash === '#contact') window.BRIEF.preset(a.dataset);
  /* a passage of the page that is open: the browser scrolls there. Any other page is opened here, without a reload */
  if (same(to, at)) { if (!a.hash) { e.preventDefault(); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }) } else if (location.search) { e.preventDefault(); location.hash = a.hash } return }
  e.preventDefault(); click = a.hasAttribute('data-back') ? 'back' : 'link'; left = scrollY; history.pushState(null, '', a.href); route(false) }, true);
addEventListener('popstate', () => route(false));
/* language switch: fade, swap every text, mirror the page, and stay on the passage being read */
let turning = false;
$('#lang').onclick = async () => { if (turning) return; turning = true; if (!RM) { main.classList.add('away'); await wait(320) }
  const S = () => [...(at.k === 'home' ? home : at.k === 'proj' ? proj : box).querySelectorAll(':scope>section')], mid = innerHeight / 2; let i = 0, f = 0; S().forEach((s, k) => { const r = s.getBoundingClientRect(); if (r.top <= mid) { i = k; f = (mid - r.top) / r.height } }); const top = scrollY < 40;
  window.INK.leave(); window.LANG.set(AR() ? 'en' : 'ar', true); window.BRIEF.draw(); show();
  if (top) jump(0); else { const r = S()[i].getBoundingClientRect(); jump(r.top + scrollY + r.height * f - mid) }
  window.INK.settle(); dispatchEvent(new Event('resize')); main.classList.remove('away'); turning = false };

/* the request: chips on one side, and what we understood inside the ring. Times come from delivered projects only */
const TG = { molnz: 'web mobile shop', evo: 'mobile', visionway: 'mobile', realestate: 'mobile shop', buildstore: 'mobile shop', harajcom: 'web shop', fawateer: 'mobile api', darzah: 'web mobile shop', asema: 'web mobile shop', 'orbit-hr': 'web systems', throwline: 'mobile', 'bayan-learn': 'web', 'waypoint-maps': 'mobile', 'ledger-pro': 'web systems', 'souq-express': 'web shop api', 'pulse-clinic': 'web mobile systems', 'atlas-crm': 'web systems' };
const form = $('#reply'), note = $('#note'), on = n => [...form.querySelectorAll(`[name=${n}]:checked`)];
const T = { en: { later: 'We set it together', why: 'It depends on what exists today.', wait: 'The time will appear here', and: ' and ', c: ', ', what: 'We need ', stage: 'It is ', when: ', and we want it ', more: 'Details: ', dot: '.', sub: 'A new project', to: ' to ', copied: 'Request copied', fail: 'Copying is blocked here, use the email button', copy: 'Copy the request' }, ar: { later: 'نحددها معًا', why: 'تعتمد على ما هو موجود اليوم.', wait: 'ستظهر المدة هنا', and: ' و', c: '، ', what: 'نريد ', stage: 'المشروع الآن ', when: '، ونحتاجه ', more: 'التفاصيل: ', dot: '.', sub: 'مشروع جديد', to: ' إلى ', copied: 'تم نسخ الطلب', fail: 'النسخ غير متاح هنا، استخدم زر البريد', copy: 'انسخ الطلب' } };
const say = () => T[AR() ? 'ar' : 'en'];
/* the request is one sentence. Every blank is a button, and its choices wait in the tray under it */
const STEP = ['what', 'stage', 'when', 'send'], gaps = [...form.querySelectorAll('.gap')], trays = STEP.map(k => $('#q-' + k)); let step = 0;
const phrase = k => { const L = on(k).map(x => AR() ? x.dataset.pa : x.dataset.p), t = say(); return AR() ? L.join(t.and) : L.length < 3 ? L.join(t.and) : L.slice(0, -1).join(t.c) + t.and + L[L.length - 1] };
const text = () => { const t = say(), a = phrase('what'), b = phrase('stage'), c = phrase('when'), n = note.value.trim(), s2 = b && c ? t.stage + b + t.when + c + t.dot : b ? t.stage + b + t.dot : c ? t.when.slice(2).replace(/^and w/, 'W').replace(/^و/, '') + c + t.dot : ''; return [a && t.what + a + t.dot, s2, n && t.more + n].filter(Boolean).join('\n') };
/* how long similar projects took, for these kinds of work */
const tags = c => c.tg ?? TG[c.s] ?? '', has = c => tags(c).split(' ');
const est = k => { const t = say(); let L = k[0] === '*' ? D : D.filter(c => k.every(x => has(c).includes(x))); if (!L.length) L = D.filter(c => k.some(x => has(c).includes(x))); L = L.filter(weeks); if (!k.length || !L.length) return null; L = [...L].sort((a, b) => weeks(a) - weeks(b)); const a = L[0], b = L[L.length - 1], q = c => loc(c).tm.replace(' ', '\u00a0'), one = a === b || a.tm === b.tm; return { L, w: weeks, st: one ? q(a) : (AR() ? 'من ' : '') + q(a) + t.to + q(b), sp: plain(one ? loc(a).n : loc(a).n + t.and + loc(b).n) } };
function draw() { const t = say(); gaps.forEach((g, i) => { const v = g.firstElementChild, p = phrase(g.dataset.k), s = p || (AR() ? v.dataset.pha : v.dataset.ph); g.classList.toggle('ok', !!p); g.classList.toggle('at', i === step); i === step ? g.setAttribute('aria-current', 'step') : g.removeAttribute('aria-current'); if (v.textContent !== s) { v.textContent = s; v.classList.remove('fresh'); if (p) { v.offsetWidth; v.classList.add('fresh') } } });
  trays.forEach((e, i) => { e.hidden = i !== step; const b = e.querySelector('.nx'); if (b) b.disabled = !on(STEP[i]).length }); $('.est').classList.toggle('on', step === 3);
  const w = on('what').map(x => x.value), k = w.filter(x => x !== 'design' && x !== 'cloud'), st = $('#st'), sp = $('#sp'), lab = $('.est small'); lab.style.visibility = k.length ? '' : 'hidden';
  if (!w.length) { st.textContent = ''; sp.textContent = t.wait } else if (!k.length) { st.textContent = t.later; sp.textContent = t.why } else {
    const r = est(k) || { st: t.later, sp: t.why }; st.textContent = r.st; sp.textContent = r.sp }
  window.INK?.ask(step < 3 ? gaps[step].querySelector('.ul') : null) }
/* the blank being filled stays in sight, also on a phone */
const see = () => { const y = (gaps[step] || gaps[0]).getBoundingClientRect().top; if (y < 88) scrollBy({ top: y - 118, behavior: RM ? 'auto' : 'smooth' }) };
const go = (i, f) => { step = i; draw(); if (i < 3) see(); if (f) (trays[i].querySelector(':checked') || trays[i].querySelector('input,textarea')).focus({ preventScroll: true }) };
const first = () => { const i = STEP.findIndex((k, n) => n < 3 && !on(k).length); return i < 0 ? 3 : i }, after = () => { for (let i = step + 1; i < 3; i++) if (!on(STEP[i]).length) return i; return first() };
gaps.forEach((g, i) => { g.onclick = () => go(i, true) }); form.querySelectorAll('.nx').forEach(b => { b.onclick = () => go(after(), true) });
form.addEventListener('change', draw);
/* a single choice moves on by itself when it was pointed at; with the keyboard, Next does it */
let pressed = 0; form.addEventListener('pointerdown', e => { pressed = e.target.closest('.chips') ? Date.now() : 0 }); form.addEventListener('change', e => { if (e.target.type === 'radio' && Date.now() - pressed < 900) { const s = step; setTimeout(() => { if (step === s) go(after()) }, RM ? 0 : 520) } });
form.addEventListener('submit', e => { e.preventDefault(); if (step < 3) { if (on(STEP[step]).length) go(after(), true); return } if (window.BOTLEAD) { deliver(); return } const a = document.createElement('a'); a.href = 'mailto:' + data.email + '?subject=' + encodeURIComponent(say().sub) + '&body=' + encodeURIComponent(text()); a.click() });
/* the request goes to the dashboard's inbox, so it needs a way to answer */
let sending = false; async function deliver() { const to = $('#lead-to'), act = trays[3].querySelector('.act'), one = n => on(n)[0]?.value || ''; trays[3].querySelector('.sentok')?.remove(); if (sending) return; if (!to.value.trim()) { to.focus(); to.placeholder = AR() ? 'لنرد عليك' : 'So we can reply'; return }
  const tell = (t, bad) => { const p = document.createElement('p'); p.className = bad ? 'sentok no' : 'sentok'; p.setAttribute('role', bad ? 'alert' : 'status'); p.textContent = t; act.before(p); return p };
  sending = true; act.querySelector('.btn').disabled = true; let ok = true; try { await window.BOTLEAD({ name: $('#lead-name').value.trim(), to: to.value.trim(), what: on('what').map(x => x.value), stage: one('stage'), when: one('when'), note: note.value.trim(), lang: AR() ? 'ar' : 'en', src: 'form' }) } catch { ok = false } sending = false; act.querySelector('.btn').disabled = false;
  if (!ok) { tell((AR() ? 'لم يصل الطلب. جرّب مرة أخرى، أو راسلنا على ' : 'It was not sent. Try again, or write to ') + data.email, true); return }
  const p = tell(AR() ? 'وصلنا طلبك. نردّ عليك قريبًا.' : 'We have your request. We will reply soon.'); act.hidden = true; form.reset(); draw(); setTimeout(() => { p.remove(); act.hidden = false; if (step === 3) { step = first(); draw() } }, 6000) }
$('#copy').onclick = async e => { const b = e.currentTarget; let ok = true; try { await navigator.clipboard.writeText(text() || data.email) } catch { ok = false } b.textContent = ok ? say().copied : say().fail; setTimeout(() => { b.textContent = say().copy }, 2600) };
const set = (n, v) => { const x = form.querySelector(`[name=${n}][value=${v}]`); if (x) x.checked = true };
window.BRIEF = { draw, est, text, tags: s => { const c = D.find(c => c.s === s); return c ? tags(c) : '' }, fill(b) { form.querySelectorAll('[name=what],[name=stage],[name=when]').forEach(x => { x.checked = false }); (b.what || []).forEach(v => set('what', v)); if (b.stage) set('stage', b.stage); if (b.when) set('when', b.when); note.value = b.note || ''; step = first(); draw() }, preset(d) { if (!d.what && !d.pack) return; form.querySelectorAll('[name=what]').forEach(x => { x.checked = false }); if (d.what) set('what', d.what); if (d.pack === 'mvp') { set('what', 'mobile'); set('stage', 'idea'); set('when', 'soon') } if (d.pack === 'full') { set('what', 'web'); set('what', 'mobile') } if (d.pack === 'system') set('what', 'systems'); step = first(); draw() } };
draw(); route(true);
/* opens an address the way a link would */
return u => { click = 'link'; left = scrollY; history.pushState(null, '', u); route(false) };
}
}
