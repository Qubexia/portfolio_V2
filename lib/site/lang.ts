/* English lives at /, Arabic at /ar. One page never carries both to a search engine: the server leaves the other language out (single). */
export type Lang = "en" | "ar";

/** An address without its language: /ar/work/evo → /work/evo. */
export const bare = (path: string) => path.replace(/^\/ar(?=[/#]|$)/, "").replace(/^(?!\/)/, "/");
/** The same address in a language. */
export const inLang = (path: string, lang: Lang) => (lang === "ar" ? "/ar" + bare(path).replace(/^\/(?=#|$)/, "") : bare(path));
/** Links inside the site, turned to the Arabic pages. Uploads and pictures have one address. */
export const localize = (html: string, lang: Lang) => (lang === "ar" ? html.replace(/ href="(\/(?!\/|uploads\/|img\/|_next\/|api\/|review)[^"]*)"/g, (_, p: string) => ` href="${inLang(p, "ar")}"`) : html);

/** Empties the spans of the other language (see bilingual in overlay.ts). They stay in place for the style sheet. */
export function single(html: string, lang: Lang) {
  const open = `<span class="${lang === "ar" ? "e" : "a"}">`;
  let out = "", at = 0;
  for (let i = html.indexOf(open); i >= 0; i = html.indexOf(open, at)) {
    const from = i + open.length, tags = /<(\/?)span\b[^>]*>/g;
    let depth = 1, end = html.length;
    tags.lastIndex = from;
    for (let m = tags.exec(html); m; m = tags.exec(html)) if (!(depth += m[1] ? -1 : 1)) { end = m.index; break }
    out += html.slice(at, from);
    at = end;
  }
  return out + html.slice(at);
}
