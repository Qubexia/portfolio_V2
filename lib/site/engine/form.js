/* The request: three short steps, and beside them the sentence the answers make and how long similar projects took. Times come from projects we delivered, and nothing else. */
import { local } from '../pages';
import { kinds as kindsOf, name, ruler, ticks, time, weeks } from '../parts';
import { $, $$, ar, calm, plain, two } from './base';

export default function startForm(data) {
  const form = $('#reply'), note = $('#note'), msg = $('#msg'), list = $('#est'), to = $('#lead-to'), btn = $('.snd', form), D = data.cases;
  const on = (n) => $$(`[name=${n}]:checked`, form), values = (n) => on(n).map((x) => x.value), kinds = () => values('what').filter((x) => x !== 'design' && x !== 'cloud');
  const phrase = (n) => { const L = on(n).map((x) => (ar() ? x.dataset.pa : x.dataset.p)), and = ar() ? ' و' : ' and '; return ar() || L.length < 3 ? L.join(and) : L.slice(0, -1).join(', ') + and + L.at(-1) };
  const tell = (pair, bad) => { msg.classList.toggle('bad', !!bad); msg.setAttribute('role', bad ? 'alert' : 'status'); msg.innerHTML = pair ? two(pair) : '' };

  const has = (c, k) => kindsOf(c).split(' ').includes(k);
  /** Projects with these kinds of work, shortest first. All of the kinds when some project has them all, any of them otherwise; '*' is every project. */
  function est(k) {
    let L = k[0] === '*' ? D : D.filter((c) => k.every((x) => has(c, x)));
    if (!L.length) L = D.filter((c) => k.some((x) => has(c, x)));
    L = L.filter(weeks).sort((a, b) => weeks(a) - weeks(b));
    if (!k.length || !L.length) return null;
    const a = L[0], b = L.at(-1), q = (c) => local(c, ar()).tm.replace(' ', '\u00a0'), one = a === b || a.tm === b.tm;
    return { L, w: weeks, st: plain(one ? q(a) : ar() ? `من ${q(a)} إلى ${q(b)}` : `${q(a)} to ${q(b)}`) };
  }
  /** The request as plain text, for an email. */
  const text = () => {
    const [a, b, c] = ['what', 'stage', 'when'].map(phrase), n = note.value.trim(), A = ar();
    return [a && (A ? `نريد ${a}.` : `We need ${a}.`), b && (A ? `المشروع الآن ${b}.` : `It is ${b}.`), c && (A ? `نحتاجه ${c}.` : `We want it ${c}.`), n && (A ? 'التفاصيل: ' : 'Details: ') + n].filter(Boolean).join('\n');
  };

  let shown = null;
  function draw() {
    for (const u of $$('u[data-g]', form)) { const p = phrase(u.dataset.g), hint = ar() ? u.dataset.pha : u.dataset.ph; if (u.textContent !== (p || hint)) { u.textContent = p || hint; if (p && !calm.on) u.animate([{ opacity: 0 }, { opacity: 1 }], 350) } u.classList.toggle('no', !p); u.classList.toggle('b', !p && !hint) }
    /* up to three, spread from the shortest to the longest */
    const k = kinds(), all = est(k.length ? k : values('what').length ? [] : ['*'])?.L ?? [], n = Math.min(3, all.length), E = Array.from({ length: n }, (_, i) => all[n < 2 ? 0 : Math.round((i * (all.length - 1)) / (n - 1))]), key = E.map((c) => c.s).join() || '-';
    if (key === shown) return;
    shown = key;
    list.innerHTML = E.length ? E.map((c) => `<li class="on"><b class="nm">${two(name(c))}</b><span>${two(time(c))}</span>${ruler(ticks(c))}</li>`).join('') : `<li><span>${two(['It depends on what exists today. We set it together.', 'تعتمد على ما هو موجود اليوم. نحددها معًا.'])}</span></li>`;
  }
  const set = (n, v) => { const x = $(`[name=${n}][value="${v}"]`, form); if (x && !x.closest('label').hidden) x.checked = true };

  /* one step at a time. The others keep their place, so the panel does not jump, and cannot be reached */
  const steps = $$('.rqp:not(.rqd)', form), tabs = $$('.rqn button', form), done = $('.rqd', form), panel = $('.rqf', form); let at = 0;
  function show(n, by) {
    at = n; form.dataset.at = n; done.hidden = n !== 'done';
    steps.forEach((s, i) => { s.inert = i !== n; s.classList.toggle('on', i === n); s.classList.toggle('past', i < n || n === 'done') });
    tabs.forEach((b, i) => { b.classList.toggle('past', i < n || n === 'done'); i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current') });
    if (!by) return;
    const head = n === 'done' ? $('h3', done) : $('legend,label', steps[n]); if (n !== 'done') head.tabIndex = -1; head.focus({ preventScroll: true });
    const y = panel.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .6) scrollTo({ top: y + scrollY - 96, behavior: calm.on ? 'instant' : 'smooth' });
  }
  const step = (n) => { tell(null); show(n, true) };
  tabs.forEach((b, i) => { b.onclick = () => step(i) });
  $('.nxt', form).onclick = () => step(at + 1); $('.bck', form).onclick = () => step(at - 1); $('[data-again]', form).onclick = () => step(0);

  let sending = false;
  form.addEventListener('change', draw);
  /* a warning goes as the answer is written, not when the field is left: that is the moment of the tap on the button, and it would move from under the finger */
  form.addEventListener('input', () => { if (!sending && msg.firstChild) tell(null) });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending || at === 'done') return;
    /* Enter in a choice moves on, as the button there does */
    if (at < 2) return step(at + 1);
    if (!on('what').length && !note.value.trim()) { tell(['Write what you need in a few words, or choose it in the first step.', 'اكتب ما تحتاجه في كلمات قليلة، أو اختره في الخطوة الأولى.'], true); note.focus(); return }
    if (!window.BOTLEAD) { const a = document.createElement('a'); a.href = `mailto:${plain(data.email)}?subject=${encodeURIComponent(ar() ? 'مشروع جديد' : 'A new project')}&body=${encodeURIComponent(text())}`; a.click(); return }
    /* the request goes to the dashboard's inbox, so it needs a way to answer */
    if (!to.value.trim()) { tell(['Write your email or WhatsApp, so we can reply.', 'اكتب إيميلك أو رقم واتساب لنردّ عليك.'], true); to.focus(); return }
    sending = true; btn.disabled = true; tell(['Sending…', 'جارٍ الإرسال…']);
    let ok = true;
    try { await window.BOTLEAD({ name: $('#lead-name').value.trim(), to: to.value.trim(), what: values('what'), stage: values('stage')[0] ?? '', when: values('when')[0] ?? '', note: note.value.trim(), lang: ar() ? 'ar' : 'en', src: 'form' }) } catch { ok = false }
    sending = false; btn.disabled = false;
    if (!ok) return tell([`It was not sent. Try again, or write to ${data.email}`, `لم يصل الطلب. جرّب مرة أخرى، أو راسلنا على ${data.email}`], true);
    form.reset(); draw(); step('done');
  });
  addEventListener('bc:lang', draw);

  window.BRIEF = {
    draw() { shown = null; draw() }, step: (n) => show(n), est, text, tags: (s) => { const c = D.find((c) => c.s === s); return c ? kindsOf(c) : '' },
    /** Written elsewhere: by the assistant. */
    fill(b) { for (const x of $$('[name=what],[name=stage],[name=when]', form)) x.checked = false; (b.what ?? []).forEach((v) => set('what', v)); if (b.stage) set('stage', b.stage); if (b.when) set('when', b.when); note.value = b.note ?? ''; draw(); show(!on('what').length ? 0 : !on('stage').length || !on('when').length ? 1 : 2) },
    /** What a link to the form already says: a service (data-what) or a place to start (data-pack). */
    preset({ what, pack }) {
      if (!what && !pack) return;
      for (const x of $$('[name=what]', form)) x.checked = false;
      if (what) set('what', what);
      if (pack === 'mvp') { set('what', 'mobile'); set('stage', 'idea') }
      if (pack === 'full') { set('what', 'web'); set('what', 'mobile') }
      if (pack === 'system') set('what', 'systems');
      draw(); show(0);
    },
  };
  draw(); show(0);
}
