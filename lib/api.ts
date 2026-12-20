import { BC, type Content } from "./content";

/** Site content from the API. Cached under the "content" tag: the API asks /api/revalidate to refresh it after each change,
    and it also refreshes every hour. Without API_URL, or when the API fails, the bundled lib/content.ts is used. */
export async function getContent(): Promise<Content> {
  const api = process.env.API_URL;
  if (!api) return BC;
  try {
    const r = await fetch(api.replace(/\/$/, "") + "/api/content", { cache: "force-cache", next: { tags: ["content"], revalidate: 3600 } });
    if (!r.ok) throw new Error("API answered " + r.status);
    return (await r.json()) as Content;
  } catch (e) {
    console.error("Content API failed, using bundled content:", e);
    return BC;
  }
}
