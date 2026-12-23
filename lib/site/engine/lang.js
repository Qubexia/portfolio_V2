export default function startLang() {
/* English lives in the page, Arabic beside it in data-ar. The page opens in the browser's language. */
window.LANG = {
  fill(root) { const ar = document.documentElement.lang === 'ar'; for (const e of root.querySelectorAll('[data-ar]')) { e.en ??= e.innerHTML; e.innerHTML = ar ? e.dataset.ar : e.en }
    for (const [k, a] of [['arLabel', 'aria-label'], ['arAlt', 'alt'], ['arPh', 'placeholder']]) for (const e of root.querySelectorAll(`[data-ar-${k.slice(2).toLowerCase()}]`)) { e['en' + a] ??= e.getAttribute(a); e.setAttribute(a, ar ? e.dataset[k] : e['en' + a]) } },
  set(l, keep) { const h = document.documentElement, ar = l === 'ar'; h.lang = l; h.dir = ar ? 'rtl' : 'ltr';
    this.fill(document, true);
    const b = document.getElementById('lang'); b.textContent = ar ? 'EN' : 'عربي'; b.lang = ar ? 'en' : 'ar'; b.setAttribute('aria-label', ar ? 'Show the site in English' : 'اعرض الموقع بالعربية');
    document.getElementById('burger').setAttribute('aria-label', ar ? 'القائمة' : 'Menu'); if (keep) try { localStorage.setItem('bc-lang', l) } catch { } h.classList.remove('sw') }
};
LANG.set(document.documentElement.lang);
}
