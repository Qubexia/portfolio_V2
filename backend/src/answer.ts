/* Reading what a client wrote out of the email they sent. */

/** Invisible marks that mail apps put around Arabic lines. */
const MARKS = /[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
const bare = (l: string) => l.replace(MARKS, "").trim();
const OLD = /^(-{2,}\s*(original message|الرسالة الأصلية)|_{12,}$)/i, HEAD = /^\*?(from|من|de|von)\s*:\*?/i;

/** The new words only: our own message, which mail apps repeat below the answer, goes. When in doubt it keeps everything. */
export function newPart(text: string, mail: string) {
  const L = text.replace(/\r\n?/g, "\n").replace(/\0/g, "").split("\n"), B = L.map(bare), quoted = (i: number) => B[i].startsWith(">");
  let end = L.length;
  // Quoted to the end. Words between the quotes are answers to each point, and need them.
  const q = B.findIndex((_, i) => quoted(i));
  if (q >= 0 && B.every((l, i) => i < q || !l || quoted(i))) end = q;
  // Outlook: a line, or our name in a "From:" line
  const o = B.findIndex((l) => OLD.test(l) || (HEAD.test(l) && (l.includes(mail) || /blackcode/i.test(l))));
  if (o >= 0) end = Math.min(end, o);
  // "On ... BLACKCODE <info@...> wrote:", in any language, on up to four lines above
  if (end < L.length) {
    let e = end; while (e > 0 && !B[e - 1]) e--;
    let s = e; while (s > 0 && B[s - 1] && e - s < 4) { s--; const t = B.slice(s, e).join(" "); if (/[:：]$/.test(t) && t.includes("@") && (/\d{4}/.test(t) || t.includes(mail)) && (!B[s - 1] || /^(on|في|le|am|el)\b|^في /i.test(B[s]))) { end = s; break } }
  }
  const out = L.slice(0, end).join("\n").trim();
  return (out || text.replace(/\0/g, "").trim()).slice(0, 20_000);
}

const NAMED: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
/** For the few emails that come without a plain version. The dashboard shows text only, so nothing of the page is kept.
    It goes through the page once, whatever is in it: anyone can write to the studio, and a pattern can take minutes on a page made for it. */
export function plain(html: string) {
  const low = html.toLowerCase(), out: string[] = []; let i = 0;
  while (i < html.length) {
    const t = html.indexOf("<", i);
    if (t < 0) { out.push(html.slice(i).replace(/\s+/g, " ")); break }
    out.push(html.slice(i, t).replace(/\s+/g, " "));
    const comment = html.startsWith("<!--", t), e = html.indexOf(comment ? "-->" : ">", t);
    if (e < 0) break;
    i = e + (comment ? 3 : 1); if (comment) continue;
    const tag = low.slice(t + 1, Math.min(e, t + 400)), name = tag.match(/^\/?[a-z\d]+/)?.[0] ?? "";
    if (name === "blockquote" || (name === "div" && tag.includes("gmail_quote"))) break; // our own message, repeated
    if (["style", "script", "head", "title"].includes(name)) { const c = low.indexOf("</" + name, i); if (c < 0) break; const x = low.indexOf(">", c); if (x < 0) break; i = x + 1 }
    else if (/^(br|\/(p|div|tr|li|h\d))$/.test(name)) out.push("\n");
  }
  return out.join("").replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]{2,6}));/gi, (all, d, h, n) => { if (n) return NAMED[n.toLowerCase()] ?? all; const c = d ? +d : parseInt(h, 16); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : "" })
    .replace(/[ \t]+/g, " ").split("\n").map((l) => l.trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
