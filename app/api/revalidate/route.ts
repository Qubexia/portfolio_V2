import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

/** Called by the API after the dashboard saves something. */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET, got = req.headers.get("x-revalidate-secret") ?? "";
  if (!secret || got.length !== secret.length || !timingSafeEqual(Buffer.from(got), Buffer.from(secret))) {
    return Response.json({ revalidated: false }, { status: 401 });
  }
  revalidateTag("content", { expire: 0 });
  return Response.json({ revalidated: true });
}
