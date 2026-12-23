import { Injectable, Logger, type OnApplicationBootstrap } from "@nestjs/common";
import { ImapFlow, type FetchMessageObject, type MessageStructureObject } from "imapflow";
import { newPart, plain } from "./answer";
import { Prisma } from "./generated/prisma/client";
import { PrismaService } from "./prisma.service";

const EVERY = 60_000, AFTER_REFUSED = 15 * 60_000, MAX = 300_000;

/** Reads the clients' answers from the studio's mailbox and puts each under its request.
    Only messages from someone in the inbox are opened and kept. The mailbox is opened read-only: nothing in it changes. */
@Injectable()
export class MailboxService implements OnApplicationBootstrap {
  private log = new Logger("Mailbox");
  private client?: ImapFlow;
  private busy = false;
  private again = false;
  private wait = 0;
  /** What the dashboard tells the team: "error" means answers are not coming in. */
  state: "off" | "ok" | "error" = "off";

  constructor(private db: PrismaService) {}

  onApplicationBootstrap() {
    const e = process.env;
    if (!(e.SMTP_HOST && e.SMTP_USER && e.SMTP_PASS) || e.IMAP_HOST === "off") return;
    this.state = "ok";
    void this.check();
    setInterval(() => void this.check(), Number(e.IMAP_EVERY) || EVERY).unref();
  }

  private async check() {
    if (this.busy) { this.again = true; return }
    if (Date.now() < this.wait) return;
    this.busy = true;
    try {
      do { this.again = false; await this.read(await this.open()) } while (this.again);
      if (this.state === "error") this.log.log("Reading again");
      this.state = "ok";
    } catch (e) {
      const refused = !!(e as { authenticationFailed?: boolean }).authenticationFailed;
      if (this.state !== "error") this.log.warn("Cannot read the mailbox: " + (e as Error).message);
      this.state = "error";
      // Asking again and again with a wrong password can lock the mailbox.
      if (refused) this.wait = Date.now() + AFTER_REFUSED;
      this.client?.close(); this.client = undefined;
    } finally {
      this.busy = false;
    }
  }

  /** One connection that stays open: the server tells us when something arrives, and the timer is there for when it does not. */
  private async open() {
    if (this.client?.usable) return this.client;
    const host = process.env.IMAP_HOST || process.env.SMTP_HOST!, local = host === "127.0.0.1" || host === "localhost";
    const c = new ImapFlow({ host, port: Number(process.env.IMAP_PORT) || 993, secure: !local, auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS! }, logger: false });
    c.on("error", () => {}); // the next check opens a new one
    this.client = c;
    await c.connect();
    await c.mailboxOpen("INBOX", { readOnly: true });
    c.on("exists", () => void this.check());
    return c;
  }

  private async read(c: ImapFlow) {
    const box = c.mailbox; if (!box) throw new Error("INBOX is not open");
    const v = String(box.uidValidity), was = (await this.db.doc.findUnique({ where: { key: "mailbox" } }))?.data as { v: string; u: number } | undefined;
    const save = (u: number) => this.db.doc.upsert({ where: { key: "mailbox" }, create: { key: "mailbox", data: { v, u } }, update: { data: { v, u } } });
    let range: string;
    if (was?.v === v) range = `${was.u + 1}:*`;
    else {
      // The first time: from the day before the first reply on, as the mail server can be in another time zone.
      const first = await this.db.reply.findFirst({ orderBy: { at: "asc" } }), uids = first ? await c.search({ since: new Date(first.at.getTime() - 86_400_000) }, { uid: true }) : [];
      if (!uids || !uids.length) { await save(box.uidNext - 1); return }
      range = uids.join(",");
    }
    const from = was?.v === v ? was.u : 0;
    // "5:*" gives the last message even when it is older than 5.
    const L = (await c.fetchAll(range, { uid: true, envelope: true, internalDate: true, headers: ["references"] }, { uid: true })).filter((m) => m.uid > from).sort((a, b) => a.uid - b.uid);
    for (const m of L) {
      const leadId = await this.whose(m);
      if (leadId) await this.keep(c, m, leadId, v);
    }
    if (L.length) await save(L[L.length - 1].uid);
  }

  /** The request an email answers: by the message it replies to, or else by who sent it. */
  private async whose(m: FetchMessageObject) {
    const from = m.envelope?.from?.[0]?.address?.toLowerCase();
    if (!from || from === process.env.SMTP_USER!.toLowerCase()) return null; // our own copies
    const ids = `${m.envelope?.inReplyTo ?? ""} ${m.headers?.toString() ?? ""}`.match(/<[^<>\s]+>/g) ?? [];
    if (ids.length) {
      const r = (await this.db.reply.findFirst({ where: { messageId: { in: ids } } })) ?? (await this.db.answer.findFirst({ where: { id: { in: ids } } }));
      if (r) return r.leadId;
    }
    // The database reads _ and % in an address as wildcards, so the match is made here.
    const same = await this.db.lead.findMany({ where: { to: { contains: from, mode: "insensitive" } }, orderBy: { at: "desc" }, select: { id: true, to: true } });
    return same.find((l) => l.to.trim().toLowerCase() === from)?.id ?? null;
  }

  private async keep(c: ImapFlow, m: FetchMessageObject, leadId: string, v: string) {
    const id = m.envelope?.messageId || `uid:${v}:${m.uid}`;
    if (await this.db.answer.findUnique({ where: { id } })) return;
    const files: string[] = []; let body = "";
    // One message that cannot be read is still shown, without its text, and does not hold back the ones after it.
    try { body = await this.body(c, m.uid, files) } catch (e) { if (!c.usable) throw e; this.log.warn("An answer came without its text: " + (e as Error).message) }
    const clean = (t: string, n: number) => t.replace(/[\0\r\n]+/g, " ").trim().slice(0, n);
    try {
      await this.db.answer.create({ data: { id, leadId, at: new Date(m.internalDate ?? Date.now()), from: clean(m.envelope!.from![0].address!, 320), subject: clean(m.envelope?.subject ?? "", 300), text: body, files: files.slice(0, 20).map((f) => clean(f, 200)) } });
    } catch (e) {
      // Kept a moment ago, or its request was deleted meanwhile
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2003"].includes(e.code))) throw e;
    }
  }

  /** The words of a message, and the names of the files with it. */
  private async body(c: ImapFlow, uid: number, files: string[]) {
    const full = await c.fetchOne(String(uid), { uid: true, bodyStructure: true }, { uid: true });
    let text: MessageStructureObject | undefined, html: MessageStructureObject | undefined;
    const walk = (n: MessageStructureObject) => {
      const name = n.dispositionParameters?.filename ?? n.parameters?.name;
      if (n.type === "message/rfc822") files.push(name || "email.eml");
      else if (n.childNodes?.length) n.childNodes.forEach(walk);
      else if (n.disposition === "attachment" || name) files.push(name || n.type);
      else if (n.type === "text/plain") text ??= n;
      else if (n.type === "text/html") html ??= n;
    };
    if (full && full.bodyStructure) walk(full.bodyStructure);
    const part = text ?? html;
    if (!part) return "";
    const d = await c.download(String(uid), part.part ?? "1", { uid: true, maxBytes: MAX }), got: Buffer[] = [];
    if ("content" in d && d.content) for await (const b of d.content) got.push(b as Buffer);
    const all = Buffer.concat(got).toString();
    return newPart(text ? all : plain(all), process.env.SMTP_USER!);
  }
}
