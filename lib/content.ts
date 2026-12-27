import type { Overlay } from "./site/overlay";
import { siteData } from "./site/data";

const api = () => process.env.API_URL?.replace(/\/$/, "");

/** What the dashboard published, as changes over the original content. Cached under the "content" tag: the API asks /api/revalidate
    to refresh it after each publish, and it also refreshes every hour. Without API_URL the site shows the original content. */
export async function getOverlay(): Promise<Overlay> {
  if (!api()) return {};
  try {
    const r = await fetch(`${api()}/api/content?build=${process.env.BUILT_AT}`, { cache: "force-cache", next: { tags: ["content"], revalidate: 3600 } });
    if (!r.ok) throw new Error("API answered " + r.status);
    return (await r.json()) as Overlay;
  } catch (e) {
    // While the site runs, the pages already made stay as they are. A build goes on with the original content.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.error("Content API failed, using the original content:", e);
    return {};
  }
}

export const getSite = async () => siteData(await getOverlay(), { inbox: !!api(), ai: !!process.env.ANTHROPIC_API_KEY });

/** The visitor's address, as the nearest proxy wrote it. */
export const visitor = (req: Request) => req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";

/** Passes a visitor's message to the API, which counts messages by the visitor's address. */
export async function toInbox(path: "leads" | "misses" | "reviews" | "hits", req: Request, more: Record<string, string> = {}) {
  if (!api()) return Response.json({ ok: false }, { status: 404 });
  const body = await req.text();
  if (body.length > 200_000) return Response.json({ ok: false }, { status: 413 });
  try {
    const r = await fetch(`${api()}/api/${path}`, { method: "POST", cache: "no-store", headers: { "content-type": "application/json", "x-visitor-ip": visitor(req), "x-revalidate-secret": process.env.REVALIDATE_SECRET ?? "", ...more }, body });
    if (!r.ok) console.error(`Inbox (${path}) answered ${r.status}`);
    return Response.json({ ok: r.ok }, { status: r.ok ? 200 : r.status < 500 ? r.status : 502 });
  } catch (e) {
    console.error(`Inbox (${path}) failed:`, e);
    return Response.json({ ok: false }, { status: 502 });
  }
}
