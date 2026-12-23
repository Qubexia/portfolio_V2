import { toInbox } from "@/lib/content";

/** What a client wrote about us, from /review. */
export const POST = (req: Request) => toInbox("reviews", req);
