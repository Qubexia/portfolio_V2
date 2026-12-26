/* Page titles, in the words people search with. The server writes them (lib/pages.tsx) and the engine keeps them right while it moves between pages. */
import { plain } from "./overlay";
import type { Case, Pair, Service, SiteData } from "./types";

const by = ([en, ar]: Pair): Pair => [`${en} | BLACKCODE`, `${ar} | BLACKCODE`];
const SERVICE: Record<string, Pair> = {
  web: ["Website and web platform development", "تصميم وبرمجة المواقع والمتاجر الإلكترونية"],
  mobile: ["Mobile app development for iOS and Android", "برمجة تطبيقات الموبايل iOS وAndroid"],
  systems: ["Business systems and ERP development", "برمجة أنظمة إدارة الشركات وERP"],
  design: ["UI and UX design for apps and websites", "تصميم واجهات المواقع والتطبيقات UI/UX"],
  api: ["API development and system integration", "ربط الأنظمة وبوابات الدفع والـ API"],
  cloud: ["Deployment, monitoring and support", "نشر المواقع والتطبيقات ودعمها بعد الإطلاق"],
};
export const homeTitle = (d: SiteData): Pair => [
  d.o.seo?.title?.[0] || "BLACKCODE | Web, app and software development, Cairo and Riyadh",
  d.o.seo?.title?.[1] || "BLACKCODE | برمجة مواقع وتطبيقات وأنظمة في القاهرة والرياض",
];
export const projectsTitle = by(["Websites, apps and systems we built", "مشاريعنا: مواقع وتطبيقات وأنظمة"]);
export const privacyTitle = by(["Privacy", "الخصوصية"]);
/** A service added or renamed later goes by its name. */
export const serviceTitle = (s: Service) => by(SERVICE[s.s] ?? [plain(s.n[0]), plain(s.n[1])]);
export const caseTitle = (c: Case) => by([`${plain(c.n)}: ${plain(c.t)}`, `${plain(c.ar.n)}: ${plain(c.ar.t)}`]);
