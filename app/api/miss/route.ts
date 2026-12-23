import { toInbox } from "@/lib/content";

/** A question the assistant had no answer for. */
export const POST = (req: Request) => toInbox("misses", req);
