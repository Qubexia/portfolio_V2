/* The email a client gets: a letter on the studio's paper. Tables and inline styles, because mail apps drop most of the rest.
   It reads well without its pictures, which many mail apps hide at first. Pictures: email-logo.png, email-stroke.png and email-stroke-ar.png in public/. */
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const PAPER = "#f4f0e7", SHEET = "#fffdf8", INK = "#1a1816", DIM = "#635c51", SEAL = "#c63a22";
const SANS = "'Segoe UI',Tahoma,Arial,sans-serif", SERIF = "Georgia,'Times New Roman',serif";
const WORDS = {
  ar: { subject: "طلبك من BLACKCODE", team: "فريق BLACKCODE", answer: "للرد علينا، أجب على هذه الرسالة مباشرة.", line: "نبني المواقع والتطبيقات والأنظمة التي يقوم عليها عملك.", place: "القاهرة والرياض وعن بُعد" },
  en: { subject: "Your request to BLACKCODE", team: "The BLACKCODE team", answer: "To answer us, just reply to this email.", line: "We build the sites, apps and systems your business runs on.", place: "Cairo, Riyadh and remote" },
};

const arabic = (text: string) => /[\u0590-\u08ff]/.test(text.match(/\p{L}/u)?.[0] ?? "");
export const subjectFor = (text: string) => WORDS[arabic(text) ? "ar" : "en"].subject;

/** The first letter of the reply decides the language of everything around it, whatever language the client saw the site in. */
export function letter(text: string, mail: string, site = "") {
  const ar = arabic(text), w = WORDS[ar ? "ar" : "en"], dir = ar ? "rtl" : "ltr", start = ar ? "right" : "left";
  site = site.replace(/\/$/, ""); const host = site && new URL(site).host;
  const p = text.split(/\r?\n[ \t]*\r?\n\s*/).map((x) => `<p style="margin:0 0 18px">${esc(x).replace(/\r?\n/g, "<br>")}</p>`).join("");
  const td = `dir="${dir}" align="${start}"`, link = (href: string, t: string, c: string) => `<a href="${esc(href)}" style="color:${c};text-decoration:none"><bdi dir="ltr">${esc(t)}</bdi></a>`;
  const html = `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${w.subject}</title>
<style>@media(max-width:560px){.out{padding:0!important}.in{padding-left:24px!important;padding-right:24px!important}.sheet{border-radius:0!important}}</style></head>
<body style="margin:0;padding:0;background:${PAPER}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(text.replace(/\s+/g, " ").slice(0, 140))}${"&#8199;&#847; ".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAPER}" style="background:${PAPER}"><tr><td class="out" align="center" style="padding:36px 12px">
<table role="presentation" class="sheet" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${SHEET}" style="max-width:600px;background:${SHEET};border-radius:6px;overflow:hidden">
<tr><td class="in" ${td} style="padding:32px 44px 0"><table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="60" style="width:60px">${site ? `<a href="${esc(site)}"><img src="${esc(site)}/email-logo.png" width="60" height="60" alt="" style="display:block;border:0"></a>` : ""}</td>
<td ${td} style="padding-${start}:16px;font-family:${SERIF};font-size:20px;line-height:26px;color:${INK}"><span dir="ltr" style="letter-spacing:5px">BLACKCODE</span></td>
</tr></table></td></tr>
<tr><td class="in" ${td} style="padding:18px 44px 0;font-size:0;line-height:0">${site ? `<img src="${esc(site)}/email-stroke${ar ? "-ar" : ""}.png" width="256" height="24" alt="" style="border:0">` : ""}</td></tr>
<tr><td class="in" ${td} style="padding:20px 44px 10px;font-family:${SANS};font-size:17px;line-height:${ar ? "1.95" : "1.7"};color:${INK};text-align:${start}">${p}<p style="margin:26px 0 0;font-weight:bold">${w.team}</p></td></tr>
<tr><td class="in" ${td} style="padding:0 44px 34px;font-family:${SANS};font-size:14px;line-height:1.7;color:${DIM};text-align:${start}">${w.answer}</td></tr>
<tr><td class="in" ${td} bgcolor="${INK}" style="background:${INK};padding:28px 44px 30px;font-family:${SANS};text-align:${start}">
<div style="font-size:16px;line-height:1.7;color:${PAPER}">${w.line}</div>
<div style="padding-top:12px;font-size:14px;line-height:1.9;color:#b9b0a1">${w.place}<br>${site ? link(site, host, "#ff8f78") + `<span style="padding:0 10px;color:#6f675c">|</span>` : ""}${link("mailto:" + mail, mail, PAPER)}</div>
</td></tr></table></td></tr></table></body></html>`;
  return { text: `${text}\n\n${w.team}\n${mail}${site ? "\n" + site : ""}\n`, html };
}
