import type { Metadata } from "next";
import Language from "@/components/language";

export const metadata: Metadata = { title: "Missing page, BLACKCODE" };

export default function NotFound() {
  return (
    <main className="in none">
      <Language />
      <a className="logo" href="/" aria-label="BLACKCODE"><i /><b /></a>
      <h1><span className="e">This page does not exist.</span><span className="a">هذه الصفحة غير موجودة.</span></h1>
      <div className="act">
        <a className="btn" href="/"><span className="e">Go to the home page</span><span className="a">إلى الصفحة الرئيسية</span></a>
        <a className="u" href="/projects"><span className="e">See our projects</span><span className="a">شاهد مشاريعنا</span></a>
      </div>
    </main>
  );
}
