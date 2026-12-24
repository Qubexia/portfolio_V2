/* Both languages are on the page and the style sheet shows one. Here: the switch itself, and the labels that live in attributes. */
import { $$, ar, root } from './base';

export default function startLang() {
  window.LANG = {
    fill(box) {
      for (const [k, name] of [['label', 'aria-label'], ['ph', 'placeholder']]) for (const e of $$(`[data-ar-${k}]`, box)) { e['en' + k] ??= e.getAttribute(name); e.setAttribute(name, ar() ? e.getAttribute('data-ar-' + k) : e['en' + k]) }
    },
    set(l) { root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; this.fill(document); try { localStorage.setItem('bc-lang', l) } catch { } dispatchEvent(new Event('bc:lang')) },
  };
  window.LANG.fill(document);
}
