import { studioCard } from "./studio";
/* The projects page: every project as a card, by field. Choosing a field moves the cards (engine/pages.js). */
import { dress } from "./overlay";
import { el, footer, invite, label } from "./parts";
import type { Case, Pair, SiteData } from "./types";

const FIELDS: [string, Pair][] = [["shop", ["Stores and marketplaces", "متاجر وأسواق"]], ["book", ["Bookings and services", "حجوزات وخدمات"]], ["sys", ["Business systems", "أنظمة شركات"]], ["comm", ["Learning and community", "تعليم ومجتمع"]], ["tool", ["Work tools", "أدوات عمل"]]];
const OF: Record<string, string> = {
  shop: "done-store alsalam molnz realestate buildstore harajcom asema earno souq-express darzah", book: "kantic puresite visionway realer fawateer heat throwline", sys: "film-photography triple-admin gate german-cranes mosque-lessons orbit-hr ledger-pro pulse-clinic atlas-crm", comm: "tabyan zakerly na-academy evo throwback treasure-hunt bayan-learn", tool: "replink factory-panel qalamy waypoint-maps",
};
/** A project added later is placed by its kinds of work. When they do not tell, it is found under All. */
const field = (c: Case) => Object.keys(OF).find((k) => OF[k].split(" ").includes(c.s)) ?? (/shop/.test(c.tg ?? "") ? "shop" : /systems/.test(c.tg ?? "") ? "sys" : "");

export function projectsHtml(d: SiteData) {
  const n = d.cases.length, chip = (f: string, k: string, t: Pair, count: number) => `<button type="button" data-f="${f}" aria-pressed="${f === "all"}">${el("span", k, t)}<i>${count}</i></button>`;
  const chips = chip("all", "t.work.3", ["All", "الكل"], n) + FIELDS.map(([f, t], i) => { const x = d.cases.filter((c) => field(c) === f).length; return x ? chip(f, `t.work.${4 + i}`, t, x) : "" }).join("");
  return dress(d, `<section class="ph1"><div class="in"><h1 tabindex="-1"><span class="rw">${el("span", "t.work.1", ["Projects", "مشاريعنا"])}</span><sup class="num2" data-to="${n}">${n}</sup></h1>${el("p", "t.work.2", ["Everything we have built and launched, or are still building. Pick a field, then open a project.", "كل ما بنيناه وأطلقناه، وما زلنا نبنيه. اختر المجال، ثم افتح المشروع."], 'class="lead"')}</div></section>
<div class="fwr"><div class="fbar"><div class="chips" role="group" ${label(["Filter", "تصفية"])}>${chips}</div></div>
<section class="pgs"><div class="in"><ul class="pg3">${d.cases.map((c, i) => studioCard(d, c, field(c), i === d.cases.length - 1 && [1, 3].includes(i % 5) ? 0 : i % 5)).join("")}</ul><p class="sr" role="status" id="pst"></p></div></section></div>
${invite("t.work.9", [`Yours could be number ${n + 1}`, `المشروع رقم ${n + 1} قد يكون مشروعك`])}${footer(d)}`);
}
