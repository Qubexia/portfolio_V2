/* The import of the previous dashboard's content: `npm run test:import`. Needs no database. */
import assert from "node:assert/strict";
import { type Old, overlayFromOld } from "../prisma/from-old";
import seed from "../prisma/seed.json";
import { checkOverlay } from "../src/overlay";

const fresh = () => {
  const { site, projects } = structuredClone(seed) as unknown as Old;
  return { site: site!, projects, get: (s: string) => projects.find((p) => p.slug === s)! };
};
const parts = (o: ReturnType<typeof overlayFromOld>) => ({ v: o.v, hide: o.hide, cnt: o.cnt, img: o.img, link: o.link, order: o.order, added: o.add.p.length });

// Nothing was edited: nothing differs, also when the database filled in empty lists
const a = fresh();
for (const p of a.projects) p.shots ??= [];
assert.deepEqual(parts(overlayFromOld(a)), { v: {}, hide: {}, cnt: {}, img: {}, link: {}, order: {}, added: 0 });

const b = fresh();
b.site.email = "new@example.com";
b.site.stats[0].value = 45;
b.site.services[0].title = "Web things";
b.get("molnz").title = "Molnz <b>";
b.get("evo").duration = "11 weeks";
b.get("evo").features.pop();
b.get("darzah").results.push({ value: 9, suffix: "+", label: "shops" });
b.get("asema").published = false;
b.get("visionway").shots = ["/uploads/a.jpg"];
b.projects.push({ ...structuredClone(b.get("atlas-crm")), slug: "brand-new", kind: "web", shots: ["/uploads/b.jpg", "/uploads/c.jpg"] });
b.projects.splice(b.projects.findIndex((p) => p.slug === "throwline"), 1);
const o = overlayFromOld(b);
checkOverlay(o);
assert.deepEqual(parts(o), {
  v: {
    "p.molnz.n": ["Molnz <b>", "مولنز"], "p.evo.tm": ["11 weeks", "11 أسبوعًا"], "p.darzah.r.3.0": ["9+", "9+"], "p.darzah.r.3.1": ["shops", "shops"],
    "x.visionway.v.0": "old-visionway-1", "x.visionway.v.1": "", "x.visionway.fi.0": "", "x.visionway.fi.1": "", "x.visionway.fi.2": "", "x.visionway.fi.3": "",
    "x.brand-new.v.0": "old-brand-new-1-dashboard", "x.brand-new.v.1": "old-brand-new-2-dashboard", "t.top.5": ["45+", "45+"], "s.web.n": ["Web things", "المواقع ومنصات الويب"],
  },
  hide: { "p.evo.f.3": 1, "p.asema": 1, "p.throwline": 1 }, cnt: { "p.darzah.r": 4 },
  img: { "old-visionway-1": "/uploads/a.jpg", "old-brand-new-1-dashboard": "/uploads/b.jpg", "old-brand-new-2-dashboard": "/uploads/c.jpg" },
  link: { mail: "new@example.com" }, order: { p: b.projects.map((p) => p.slug) }, added: 1,
});
console.log("import: all checks passed");
