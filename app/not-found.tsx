import type { Metadata } from "next";

export const metadata: Metadata = { title: "Missing page, BLACKCODE" };

export default function NotFound() {
  return (
    <main className="in" style={{ minHeight: "100svh", display: "grid", alignContent: "center", justifyItems: "start", gap: 26 }}>
      <a className="logo" href="/" aria-label="BLACKCODE, home"><i /><b>BLACKCODE</b></a>
      <h1 style={{ fontSize: "clamp(38px,4.7vw,68px)" }}>
        <span lang="en" dir="ltr">This page does not exist.</span><br />
        <span lang="ar" dir="rtl">هذه الصفحة غير موجودة.</span>
      </h1>
      <a className="btn" href="/">BLACKCODE</a>
    </main>
  );
}
