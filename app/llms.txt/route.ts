import { getOverlay } from "@/lib/content";
import { AGENCY, SITE } from "@/lib/seo";
import { facts } from "@/lib/site/facts";

export const dynamic = "force-static";

/** The site in plain text for AI assistants (llmstxt.org): the same facts our own assistant answers from. */
export async function GET() {
  const f = facts(await getOverlay()), line = (s: string) => s.replace(/\s+/g, " ").trim();
  const text = `# BLACKCODE

> ${AGENCY[0]}

${AGENCY[1]}

- Website: ${SITE} (English), ${SITE}/ar (Arabic)
- Email: ${f.company.email}${f.company.whatsapp ? `\n- WhatsApp: +${f.company.whatsapp}` : ""}
- Based in: ${f.company.cities}, Egypt. Clients in Saudi Arabia, Yemen and other countries
- Every page exists in Arabic at the same address under /ar

## Services

${f.services.map((s) => `- [${line(s.name[0])}](${SITE}/services/${s.id}): ${line(s.about)} Includes: ${s.you_get.map(line).join(", ")}.`).join("\n")}

## Projects

${f.projects.map((p) => `- [${line(p.name[0])}](${SITE}/work/${p.id}): ${line(p.about)} ${line(p.type)}, delivered in ${line(p.took)}. Built with ${line(p.built_with)}.`).join("\n")}

## Questions

${f.questions.map((q) => `### ${line(q.q)}\n\n${line(q.a)}`).join("\n\n")}
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
