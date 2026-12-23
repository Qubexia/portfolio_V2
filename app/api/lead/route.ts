import { toInbox } from "@/lib/content";

/** A request from the form or the assistant. */
export const POST = (req: Request) => toInbox("leads", req);
