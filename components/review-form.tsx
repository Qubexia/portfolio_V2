"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

const T = {
  en: {
    other: "عربي", otherLabel: "اعرض الصفحة بالعربية", home: "BLACKCODE, home",
    title: "How was it to work with us?", lead: "Two minutes are enough. Write what really happened, the good and what we should do better.",
    name: "Your name", role: "Your job or company", work: "The project we did together", text: "Your review", hint: "It appears on the site as you write it. We do not change a word.",
    contact: "Email or WhatsApp", private: "We never publish it. It is only for us to make sure the review is yours.", opt: "optional",
    yes: "I agree that BLACKCODE publishes my name and my review on its website.",
    send: "Send the review", sending: "Sending…", thanks: "Thank you. It reached us.", after: "We read every review before it appears on the site. To change or remove yours later, write to", back: "See the BLACKCODE site",
    short: "Write a little more: at least ten letters.", many: "Too many tries. Wait a minute, then send it again.", fail: "It was not sent. What you wrote is still here, try again in a moment.",
  },
  ar: {
    other: "EN", otherLabel: "Show this page in English", home: "BLACKCODE، الصفحة الأولى",
    title: "كيف كان العمل معنا؟", lead: "تكفي دقيقتان. اكتب ما حدث فعلًا، الجيد وما كان يمكن أن نفعله أفضل.",
    name: "اسمك", role: "عملك أو شركتك", work: "المشروع الذي عملنا عليه معًا", text: "رأيك", hint: "يظهر في الموقع كما تكتبه. لا نغيّر فيه كلمة.",
    contact: "إيميل أو واتساب", private: "لا ننشره أبدًا. هو لنا فقط، لنتأكد أن الرأي منك.", opt: "اختياري",
    yes: "أوافق على أن تنشر BLACKCODE اسمي ورأيي على موقعها.",
    send: "أرسل رأيك", sending: "جارٍ الإرسال…", thanks: "شكرًا لك. وصلنا رأيك.", after: "نقرأ كل رأي قبل أن يظهر في الموقع. إن أردت تعديله أو حذفه لاحقًا، راسلنا على", back: "شاهد موقع BLACKCODE",
    short: "اكتب أكثر قليلًا: عشرة أحرف على الأقل.", many: "محاولات كثيرة. انتظر دقيقة ثم أرسله مرة أخرى.", fail: "لم يُرسل. ما كتبته ما زال هنا، جرّب بعد لحظات.",
  },
};

export default function ReviewForm() {
  const [lang, setLang] = useState<"en" | "ar">("en"), [state, setState] = useState<"" | "busy" | "done">(""), [error, setError] = useState<"" | "short" | "many" | "fail">("");
  const t = T[lang], done = useRef<HTMLHeadingElement>(null);

  // The language was chosen before the page was drawn (app/layout.tsx), which also keeps Arabic hidden until it is in place.
  useEffect(() => { setLang(document.documentElement.lang === "ar" ? "ar" : "en") }, []);
  useEffect(() => { const h = document.documentElement; if (h.lang === lang) h.classList.remove("sw") }, [lang]);
  useEffect(() => { if (state === "done") { scrollTo(0, 0); done.current?.focus() } }, [state]);
  const turn = () => { const l = lang === "ar" ? "en" : "ar", h = document.documentElement; h.lang = l; h.dir = l === "ar" ? "rtl" : "ltr"; try { localStorage.setItem("bc-lang", l) } catch {} setLang(l) };

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state) return;
    const f = new FormData(e.currentTarget), get = (k: string) => String(f.get(k) ?? "").trim();
    if (get("text").length < 10) { setError("short"); e.currentTarget.querySelector("textarea")?.focus(); return }
    setState("busy"); setError("");
    // A person never sees this field. Whoever fills it is told the same as everyone else.
    if (get("website")) { setState("done"); return }
    try {
      const r = await fetch("/api/review", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: get("name"), role: get("role"), work: get("work"), text: get("text"), contact: get("contact"), agree: true }) });
      setState(r.ok ? "done" : ""); if (!r.ok) setError(r.status === 429 ? "many" : "fail");
    } catch { setState(""); setError("fail") }
  }

  const label = (text: string, opt = false) => <span>{text}{opt && <small> ({t.opt})</small>}</span>;
  return (
    <main className="rvp">
      <header><a className="logo" href="/" aria-label={t.home}><i /><b>BLACKCODE</b></a><button className="lang" type="button" onClick={turn} aria-label={t.otherLabel} lang={lang === "ar" ? "en" : "ar"}>{t.other}</button></header>
      {state === "done" ? (
        <><h1 ref={done} tabIndex={-1} style={{ outline: 0 }}>{t.thanks}</h1><p>{t.after} <a className="u" href="mailto:info@black-code.tech">info@black-code.tech</a></p><p style={{ marginTop: 32 }}><a className="btn" href="/">{t.back}</a></p></>
      ) : (
        <><h1>{t.title}</h1><p>{t.lead}</p>
          <form onSubmit={send}>
            <label>{label(t.text)}<textarea name="text" required maxLength={2000} dir="auto" aria-describedby="rv-h" /><small id="rv-h">{t.hint}</small></label>
            <div className="two">
              <label>{label(t.name)}<input name="name" required maxLength={100} autoComplete="name" dir="auto" /></label>
              <label>{label(t.role, true)}<input name="role" maxLength={120} autoComplete="organization-title" dir="auto" /></label>
            </div>
            <label>{label(t.work, true)}<input name="work" maxLength={120} dir="auto" /></label>
            <label>{label(t.contact)}<input name="contact" required maxLength={200} autoComplete="email" dir="auto" aria-describedby="rv-c" /><small id="rv-c">{t.private}</small></label>
            <label className="yes"><input type="checkbox" name="agree" required /><span>{t.yes}</span></label>
            <div className="trap" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
            <p role="alert">{error && t[error]}</p>
            <button className="btn" disabled={state === "busy"}>{state === "busy" ? t.sending : t.send}</button>
          </form></>
      )}
    </main>
  );
}
