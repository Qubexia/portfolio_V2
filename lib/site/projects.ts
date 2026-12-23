/* The projects page: six projects looked at closely, then the archive by year. */
import { archive, archiveLead, ask, details, dial, projectsLead, reel } from "./parts";
import { dress } from "./overlay";
import type { SiteData } from "./types";

export const projectsHtml = (d: SiteData) => dress(d, `<section id="work"><div class="in"><h1 style="font-size:clamp(44px,6vw,88px);font-weight:300" data-k="t.work.1" data-ar="المشاريع">Projects</h1>${projectsLead(d)}</div>
  <div class="in reel" id="reel">${reel(d)}</div>
</section>

<section id="archive" aria-labelledby="ah"><div class="in arch" id="arch">
  <div class="dial" aria-hidden="true"><div class="spot" id="a4b"><div class="year" id="year">${dial(d)}</div></div><div class="det" id="det">${details(d)}</div></div>
  <div class="list"><h2 id="ah" data-k="t.archive.12" data-ar="بقية الأرشيف">The rest of the archive</h2>${archiveLead(d)}${archive(d)}</div>
</div></section>
${ask(d, "a8")}`);
