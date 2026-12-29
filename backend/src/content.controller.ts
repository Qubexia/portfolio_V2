import { target, replyReady, sendMeta, DeliveryError, savePageToken } from "./meta-reply";
import { BadRequestException, Body, ConflictException, Controller, Delete, ForbiddenException, Get, HttpCode, HttpException, Injectable, NotFoundException, Param, Post, Put, Query, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { timingSafeEqual } from "crypto";
import type { Request } from "express";
import { AdminGuard } from "./auth";
import { ConfDto, CopiedReviewDto, DraftDto, HitDto, LeadDto, MissDto, NewLeadDto, NewReviewDto, PublishDto, ReplyDto, ReviewStateDto, SeenDto, StatsDto } from "./content.dto";
import { type Answer, type Lead, Prisma, type Reply, type Review } from "./generated/prisma/client";
import { subjectFor } from "./letter";
import { MailError, MailService } from "./mail.service";
import { MailboxService } from "./mailbox.service";
import { checkOverlay, type Overlay, publicView } from "./overlay";
import { PrismaService } from "./prisma.service";
import { RevalidateService } from "./revalidate.service";
import { VisitsService } from "./visits.service";

/** The dashboard counts time in milliseconds. */
const lead = ({ at, sent, got, ...l }: Lead & { sent: Reply[]; got: Answer[] }) => ({ ...l, ...(l.id.startsWith("soc_")?{metaReply:{until:target({...l,got})?.until||0,ready:replyReady(l.src)}}:{}), at: at.getTime(), got: got.map((a) => ({ id: a.id, at: a.at.getTime(), from: a.from, t: a.text, files: a.files, seen: a.seen })), sent: sent.map((r) => ({ id: r.id, at: r.at.getTime(), to: r.to, t: r.text, ok: r.ok })) });
const withSent = { sent: { orderBy: { at: "asc" } }, got: { orderBy: { at: "asc" } } } satisfies Prisma.LeadInclude;
const review = ({ at, ...r }: Review) => ({ ...r, at: at.getTime() });
const json = (x: unknown) => x as Prisma.InputJsonValue;
/** Newest questions kept for the dashboard. */
const MISSES = 40;
/** The most reviews the website shows, newest first. */
const REVIEWS = 60;
/** Reviews waiting for the team. Past this the form is closed, so nobody can fill the database with it. */
const WAITING = 300;

const fromSite = (req: Request) => {
  const secret = process.env.REVALIDATE_SECRET, got = req.get("x-revalidate-secret") ?? "";
  return !!secret && got.length === secret.length && timingSafeEqual(Buffer.from(got), Buffer.from(secret));
};

/** Visitors reach the API through the website, so they all come from one address.
    The website passes the visitor's own address, and proves it is the website with the shared secret. */
@Injectable()
export class VisitorGuard extends ThrottlerGuard {
  protected async getTracker(req: Request) {
    const ip = req.get("x-visitor-ip");
    return fromSite(req) && ip ? ip : (req.ip ?? "");
  }
}

@ApiTags("public")
@Controller()
export class PublicController {
  constructor(private db: PrismaService, private visits: VisitsService) {}

  /** What the dashboard published, and the approved reviews. An empty object means the original content. */
  @Get("content")
  async content() {
    const [live, reviews] = await Promise.all([
      this.db.doc.findUnique({ where: { key: "live" } }),
      // Named one by one: how to reach the client is not public.
      this.db.review.findMany({ where: { st: "on" }, orderBy: { at: "desc" }, take: REVIEWS, select: { id: true, at: true, name: true, role: true, work: true, text: true, src: true, url: true } }),
    ]);
    return { ...publicView((live?.data ?? {}) as Overlay), ...(reviews.length && { reviews: reviews.map((r) => ({ ...r, at: r.at.getTime() })) }) };
  }

  /** What a client says about us. It waits for the team, and is not on the website before that. Limited to 10 a minute per visitor. */
  @Post("reviews")
  @UseGuards(VisitorGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async review(@Body() { agree: _, ...r }: NewReviewDto) {
    if ((await this.db.review.count({ where: { st: "new" } })) >= WAITING) throw new HttpException("Too many reviews are waiting", 503);
    await this.db.review.create({ data: { ...r, src: "form" } });
    return { ok: true };
  }

  /** A request from the form or the assistant. Limited to 10 a minute per visitor. */
  @Post("leads")
  @UseGuards(VisitorGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async lead(@Body() body: NewLeadDto) {
    const { talk, ...l } = body;
    await this.db.lead.create({ data: { ...l, talk: json(talk ?? []) } });
    return { ok: true };
  }

  /** A visit, counted without knowing who it is. Only the website may send it. Limited to 60 a minute per visitor. */
  @Post("hits")
  @HttpCode(200)
  @UseGuards(VisitorGuard)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  async hit(@Body() body: HitDto, @Req() req: Request) {
    if (!fromSite(req)) throw new ForbiddenException();
    await this.visits.add(body, { ip: req.get("x-visitor-ip") ?? "", ua: req.get("x-visitor-ua") ?? "", cc: req.get("x-visitor-country") ?? "" });
    return { ok: true };
  }

  /** A question the assistant had no answer for. Limited to 10 a minute per visitor. */
  @Post("misses")
  @UseGuards(VisitorGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async miss(@Body() body: MissDto) {
    const q = body.q.trim().slice(0, 300);
    await this.db.miss.upsert({ where: { q }, create: { q }, update: { at: new Date() } });
    const old = await this.db.miss.findMany({ orderBy: { at: "desc" }, skip: MISSES, select: { q: true } });
    if (old.length) await this.db.miss.deleteMany({ where: { q: { in: old.map((m) => m.q) } } });
    return { ok: true };
  }
}

@ApiTags("dashboard")
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller()
export class DashboardController {
  constructor(private db: PrismaService, private site: RevalidateService, private mail: MailService, private box: MailboxService, private visits: VisitsService) {}

  /** Everything the dashboard needs to open, in one call. Versions come without their content. */
  @Get("state")
  async state() {
    const [docs, versions, inbox] = await Promise.all([
      this.db.doc.findMany({ where: { key: { in: ["draft", "live", "conf"] } } }),
      this.db.version.findMany({ orderBy: { at: "desc" }, select: { id: true, at: true, n: true, what: true } }),
      this.inbox(),
    ]);
    const doc = (key: string) => docs.find((d) => d.key === key)?.data ?? null;
    return { draft: doc("draft") ?? doc("live"), live: doc("live"), conf: doc("conf"), versions: versions.map((v) => ({ ...v, at: v.at.getTime() })), mail: this.mail.on, ...inbox };
  }

  /** Messages, and the questions the assistant could not answer. The dashboard asks for it again and again. */
  @Get("inbox")
  async inbox() {
    const [leads, misses, reviews] = await Promise.all([this.db.lead.findMany({ orderBy: { at: "desc" }, include: withSent }), this.db.miss.findMany({ orderBy: { at: "desc" } }), this.db.review.findMany({ orderBy: { at: "desc" } })]);
    return { leads: leads.map(lead), mailbox: this.box.state, misses: misses.map((m) => m.q), reviews: reviews.map(review) };
  }

  /** Visits to the website over the last 7, 30 or 90 days. */
  @Get("stats")
  stats(@Query() { days }: StatsDto) {
    return this.visits.stats(days);
  }

  /** Saves the draft. The website does not change. */
  @Put("draft")
  async draft(@Body() body: DraftDto) {
    const data = json(checkOverlay(body.data));
    await this.db.doc.upsert({ where: { key: "draft" }, create: { key: "draft", data }, update: { data } });
    return { ok: true };
  }

  /** Puts the draft on the website and keeps it as a version. */
  @Post("publish")
  @HttpCode(200)
  async publish(@Body() body: PublishDto) {
    const data = json(checkOverlay(body.data)), save = (key: string) => this.db.doc.upsert({ where: { key }, create: { key, data }, update: { data } });
    const [version] = await this.db.$transaction([this.db.version.create({ data: { n: body.n, what: body.what, data } }), save("live"), save("draft")]);
    this.site.ping();
    return { id: version.id, at: version.at.getTime(), n: version.n, what: version.what };
  }

  /** The content of an earlier version. */
  @Get("versions/:id")
  async version(@Param("id") id: string) {
    const v = await this.db.version.findUnique({ where: { id } });
    if (!v) throw new NotFoundException();
    return v.data;
  }

  /** Ready replies and other settings of the dashboard itself. */
  @Put("conf")
  async conf(@Body() body: ConfDto) {
    const data = json({ ...body });
    await this.db.doc.upsert({ where: { key: "conf" }, create: { key: "conf", data }, update: { data } });
    return { ok: true };
  }

  /** Adds a message or saves changes to it. */
  @Put("leads/:id")
  async saveLead(@Param("id") id: string, @Body() body: LeadDto) {
    const { talk, notes, at, sent: _, got: __, ...l } = body, data = { ...l, at: new Date(at), talk: json(talk ?? []), notes: json(notes ?? []) };
    return lead(await this.db.lead.upsert({ where: { id }, create: { id, ...data }, update: data, include: withSent }));
  }

  @Post("social/page-credential")
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async pageCredential(@Req() req:Request) {
    if(req.get("origin")!=="https://dashboard.black-code.tech")throw new ForbiddenException();
    if(!await savePageToken(req.body?.value).catch(()=>false))throw new BadRequestException("Page verification failed");
    return {ok:true};
  }

  /** Emails a reply to whoever sent the request, and keeps it. Fails with why: off, address, auth, connect, refused or unsure. Limited to 20 a minute. */
  @Post("leads/:id/reply")
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async reply(@Param("id") id: string, @Body() body: ReplyDto, @Query("channel") confirmed?:string) {
    const to = await this.db.lead.findUniqueOrThrow({ where: { id }, include: withSent }), text = body.text.trim(), address = to.to.trim();
    const social=id.startsWith("soc_"), dest=social?target(to):null;
    if(social&&(!dest||confirmed!==to.src||text.length>1000))throw new BadRequestException({why:"metaInvalid"});
    if(!social&&confirmed)throw new BadRequestException();
    // It goes on in the same conversation in the client's mail app: that needs the ids so far and the same subject.
    const past = [...to.sent.filter((r) => r.ok && r.messageId).map((r) => ({ id: r.messageId, at: r.at, subject: r.subject })), ...to.got.filter((a) => a.id.startsWith("<"))].sort((a, b) => +a.at - +b.at);
    const about = past.filter((p) => p.subject).at(-1)?.subject, subject = about ? (/^\s*(re|رد)\s*:/i.test(about) ? about : "Re: " + about) : subjectFor(text);
    const messageId = `<${body.key}@${process.env.SMTP_USER?.split("@")[1] || "localhost"}>`;
    // The key goes in before sending, so a second click finds it.
    try {
      await this.db.reply.create({ data: { id: body.key, leadId: id, to: address, text, messageId:social?"":messageId, subject:social?"":subject } });
    } catch (e) {
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
      const was = await this.db.reply.findUnique({ where: { id: body.key } });
      if (was?.ok && was.leadId === id) return lead(await this.db.lead.findUniqueOrThrow({ where: { id }, include: withSent }));
      throw new ConflictException("This reply is being sent, or it is not sure that it arrived");
    }
    try {
      if(dest)await sendMeta(to.src,dest,text);
      else await this.mail.send({ to: address, text, subject, messageId, references: past.slice(-20).map((p) => p.id) });
    } catch (e) {
      const why = e instanceof DeliveryError ? e.message : e instanceof MailError ? e.why : "unsure";
      if (why !== "unsure") await this.db.reply.delete({ where: { id: body.key } });
      throw new HttpException({ message: "The reply was not sent", why }, why === "address" && !(e as MailError).tried ? 400 : why === "off" ? 503 : 502);
    }
    await this.db.reply.update({ where: { id: body.key }, data: { ok: true, at: new Date() } });
    await this.db.lead.updateMany({ where: { id, st: "new" }, data: { st: "doing" } });
    return lead(await this.db.lead.update({ where: { id }, data: { reply: "" }, include: withSent }));
  }

  /** The team read these answers. */
  @Put("leads/:id/seen")
  async seen(@Param("id") leadId: string, @Body() body: SeenDto) {
    await this.db.answer.updateMany({ where: { leadId, id: { in: body.ids } }, data: { seen: true } });
    return { ok: true };
  }

  @Delete("leads/:id")
  async removeLead(@Param("id") id: string) {
    await this.db.lead.delete({ where: { id } });
    return { ok: true };
  }

  /** Puts a review on the website, or takes it off. */
  @Put("reviews/:id/state")
  async reviewState(@Param("id") id: string, @Body() { st }: ReviewStateDto) {
    const r = await this.db.review.update({ where: { id }, data: { st } });
    this.site.ping();
    return review(r);
  }

  /** Adds a review copied from another site, or corrects how it was copied. The words of the form are the client's: they are not changed here. */
  @Put("reviews/:id")
  async saveReview(@Param("id") id: string, @Body() { at, ...r }: CopiedReviewDto) {
    if (r.src === "mostaql" && !/(^|\.)mostaql\.com$/.test(new URL(r.url).hostname)) throw new BadRequestException("The address is not on mostaql.com");
    const was = await this.db.review.findUnique({ where: { id } }), data = { ...r, at: new Date(at) };
    if (was?.src === "form") throw new ConflictException("The client wrote this one");
    const x = await this.db.review.upsert({ where: { id }, create: { id, ...data }, update: data });
    if (x.st === "on") this.site.ping();
    return review(x);
  }

  @Delete("reviews/:id")
  async removeReview(@Param("id") id: string) {
    await this.db.review.delete({ where: { id } });
    this.site.ping();
    return { ok: true };
  }

  /** Drops a question from the list: it was answered or is not worth an answer. */
  @Delete("misses")
  async removeMiss(@Body() body: MissDto) {
    await this.db.miss.deleteMany({ where: { q: body.q } });
    return { ok: true };
  }
}
