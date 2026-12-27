import { toInbox } from "@/lib/content";

const ROBOT = /bot|crawl|spider|slurp|headless|lighthouse|externalhit|monitor|curl|python/i;

/** A visit, for the dashboard. The address and the browser only make the day's fingerprint in the API, and are not kept. */
export async function POST(req: Request) {
  const ua = (req.headers.get("user-agent") ?? "").slice(0, 400), site = req.headers.get("sec-fetch-site");
  if (!ua || ROBOT.test(ua) || (site && site !== "same-origin")) return new Response(null, { status: 204 });
  return toInbox("hits", req, { "x-visitor-ua": ua.replace(/[^\x20-\x7e]/g, ""), "x-visitor-country": req.headers.get("x-vercel-ip-country") ?? "" });
}
