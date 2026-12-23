import { Body, Controller, Delete, Get, HttpCode, Injectable, NotFoundException, Param, Post, Put, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { timingSafeEqual } from "crypto";
import type { Request } from "express";
import { AdminGuard } from "./auth";
import { ConfDto, DraftDto, LeadDto, MissDto, NewLeadDto, PublishDto } from "./content.dto";
import type { Lead, Prisma } from "./generated/prisma/client";
import { checkOverlay, type Overlay, publicView } from "./overlay";
import { PrismaService } from "./prisma.service";
import { RevalidateService } from "./revalidate.service";

/** The dashboard counts time in milliseconds. */
const lead = ({ at, ...l }: Lead) => ({ ...l, at: at.getTime() });
const json = (x: unknown) => x as Prisma.InputJsonValue;
/** Newest questions kept for the dashboard. */
const MISSES = 40;

/** Visitors reach the API through the website, so they all come from one address.
    The website passes the visitor's own address, and proves it is the website with the shared secret. */
@Injectable()
export class VisitorGuard extends ThrottlerGuard {
  protected async getTracker(req: Request) {
    const secret = process.env.REVALIDATE_SECRET, got = req.get("x-revalidate-secret") ?? "", ip = req.get("x-visitor-ip");
    const site = !!secret && got.length === secret.length && timingSafeEqual(Buffer.from(got), Buffer.from(secret));
    return site && ip ? ip : (req.ip ?? "");
  }
}

@ApiTags("public")
@Controller()
export class PublicController {
  constructor(private db: PrismaService) {}

  /** What the dashboard published. An empty object means the original content. */
  @Get("content")
  async content() {
    return publicView(((await this.db.doc.findUnique({ where: { key: "live" } }))?.data ?? {}) as Overlay);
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
  constructor(private db: PrismaService, private site: RevalidateService) {}

  /** Everything the dashboard needs to open, in one call. Versions come without their content. */
  @Get("state")
  async state() {
    const [docs, versions, inbox] = await Promise.all([
      this.db.doc.findMany({ where: { key: { in: ["draft", "live", "conf"] } } }),
      this.db.version.findMany({ orderBy: { at: "desc" }, select: { id: true, at: true, n: true, what: true } }),
      this.inbox(),
    ]);
    const doc = (key: string) => docs.find((d) => d.key === key)?.data ?? null;
    return { draft: doc("draft") ?? doc("live"), live: doc("live"), conf: doc("conf"), versions: versions.map((v) => ({ ...v, at: v.at.getTime() })), ...inbox };
  }

  /** Messages, and the questions the assistant could not answer. The dashboard asks for it again and again. */
  @Get("inbox")
  async inbox() {
    const [leads, misses] = await Promise.all([this.db.lead.findMany({ orderBy: { at: "desc" } }), this.db.miss.findMany({ orderBy: { at: "desc" } })]);
    return { leads: leads.map(lead), misses: misses.map((m) => m.q) };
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
    const { talk, notes, at, ...l } = body, data = { ...l, at: new Date(at), talk: json(talk ?? []), notes: json(notes ?? []) };
    return lead(await this.db.lead.upsert({ where: { id }, create: { id, ...data }, update: data }));
  }

  @Delete("leads/:id")
  async removeLead(@Param("id") id: string) {
    await this.db.lead.delete({ where: { id } });
    return { ok: true };
  }

  /** Drops a question from the list: it was answered or is not worth an answer. */
  @Delete("misses")
  async removeMiss(@Body() body: MissDto) {
    await this.db.miss.deleteMany({ where: { q: body.q } });
    return { ok: true };
  }
}
