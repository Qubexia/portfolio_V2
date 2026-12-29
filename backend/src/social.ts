import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export type Channel = "facebook" | "instagram" | "linkedin";
export interface Incoming {
  channel: Channel; account: string; actor: string; event: string;
  kind: "message" | "comment"; text: string; at: Date; post?: string;
}
export const digest = (...values: string[]) => createHash("sha256").update(JSON.stringify(values)).digest("hex");
export const mac = (secret: string, data: Buffer | string) => createHmac("sha256", secret).update(data).digest("hex");
export function same(a: string, b: unknown) {
  if (!a || typeof b !== "string" || !b) return false;
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function authenticated(channel: "meta" | "linkedin", secret: string, raw: Buffer, header?: string) {
  if (!secret || !raw?.length || !header) return false;
  return channel === "meta" ? same("sha256=" + mac(secret, raw), header)
    : same(mac(secret, Buffer.concat([Buffer.from("hmacsha256="), raw])), header);
}
const arr = (xs: unknown) => Array.isArray(xs) ? xs : [];
const id = (x: unknown) => typeof x === "string" && x.length <= 300 && !/[\s\0]/.test(x) ? x : "";
const clean = (x: unknown) => typeof x === "string" ? x.replace(/\0/g,"").trim().slice(0,4000) : "";
const when = (x: unknown) => {
  const n = Number(x), ms = n < 1e11 ? n * 1000 : n;
  return new Date(ms > 1e12 && ms < Date.now() + 300000 ? ms : Date.now());
};
export function metaEvents(payload: any, page: string, ig: string): Incoming[] {
  const channel = payload?.object === "page" ? "facebook" : payload?.object === "instagram" ? "instagram" : null;
  if (!channel) return [];
  const events: Incoming[] = [];
  for (const entry of arr(payload.entry)) {
    const account = id(entry?.id);
    if (!account || account !== (channel === "facebook" ? page : ig)) continue;
    const external = (actor: string) => actor && actor !== page && actor !== ig;
    const changes = arr(entry.changes);
    const messages = [...arr(entry.messaging), ...changes.filter(c => c?.field === "messages").map(c => c.value)];
    for (const item of messages) {
      const message = item?.message, actor = id(item?.sender?.id), event = id(message?.mid);
      if (!external(actor) || !event || item.recipient?.id !== account || message.is_echo || message.is_deleted) continue;
      const text = clean(message.text) || (arr(message.attachments).length ? 'مرفق على المنصة الأصلية' : '');
      if (text) events.push({channel, account, actor, event, kind:"message", text, at:when(item.timestamp)});
    }
    for (const change of changes) {
      const v = change?.value, actor = id(v?.from?.id);
      if (!external(actor) || !v) continue;
      if (channel === "facebook" ? !(change.field === "feed" && v.item === "comment" && v.verb === "add") : change.field !== "comments") continue;
      const event = id(v.comment_id || v.id), text = clean(v.message || v.text);
      if (event && text) events.push({channel,account,actor,event,kind:"comment",text,at:when(v.created_time || entry.time),post:id(v.post_id || v.media?.id)});
    }
  }
  return events;
}
// Organization notifications can contain only URNs. Never turn the source post's
// body into a customer's message, or claim the organization inbox is connected.
export function linkedinEvents(payload: any, org: string): Incoming[] {
  const out: Incoming[] = [];
  if (!org || payload?.type !== "ORGANIZATION_SOCIAL_ACTION_NOTIFICATIONS") return out;
  for (const n of arr(payload.notifications)) {
    if (n?.action !== "COMMENT" || n.organizationalEntity !== "urn:li:organization:" + org) continue;
    const event = id(n.generatedActivity), post = id(n.sourcePost);
    const comment = n.decoratedGeneratedActivity?.comment;
    if (!event.startsWith("urn:li:comment:") || comment?.owner === n.organizationalEntity) continue;
    const actor = id(comment?.owner) || event;
    out.push({channel:"linkedin",account:org,actor,event,post,kind:"comment",
      text:clean(comment?.message?.text) || "تعليق جديد على صفحة الشركة. افتح لينكدإن لمراجعة النص.",at:when(n.lastModifiedAt)});
  }
  return out;
}
