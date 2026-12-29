import { BadRequestException, Controller, ForbiddenException, Get, Header, HttpCode, Post, Query, RawBodyRequest, Req, UseGuards } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";
import type { Request } from "express";
import { AdminGuard } from "./auth";
import { PrismaService } from "./prisma.service";
import { authenticated, digest, Incoming, linkedinEvents, mac, metaEvents, same } from "./social";

const env = (key: string) => process.env[key]?.trim() || "";
const linkedinOrg = "147152738";
const key = (channel: string) => "social:last:" + channel;

function sampleChannel(body: any) {
  for (const e of Array.isArray(body?.entry) ? body.entry : []) {
    const candidates = [...(Array.isArray(e?.messaging) ? e.messaging : []),
      ...(Array.isArray(e?.changes) ? e.changes.filter((c:any)=>c?.field==="messages").map((c:any)=>c.value) : [])];
    for (const item of candidates) {
      if (String(item?.sender?.id)!=="12334" || String(item?.recipient?.id)!=="23245") continue;
      const m=item.message;
      if (body.object==="page" && m?.mid==="test_message_id" && m.text==="test_message") return "facebook";
      if (body.object==="instagram" && m?.mid==="random_mid" && m.text==="random_text") return "instagram";
    }
  }
  return null;
}

@ApiExcludeController()
@Controller("social")
export class SocialController {
  constructor(private readonly db: PrismaService) {}

  @UseGuards(AdminGuard)
  @Get("status")
  @Header("Cache-Control", "no-store")
  async status() {
    const config = {
      facebook: !!(env("META_APP_SECRET") && env("META_VERIFY_TOKEN") && env("META_PAGE_ID")),
      instagram: !!(env("META_APP_SECRET") && env("META_VERIFY_TOKEN") && env("META_IG_ID")),
      linkedin: !!env("LINKEDIN_CLIENT_SECRET"),
      tiktok: false
    };
    const receipts = await this.db.doc.findMany({where:{key:{in:Object.keys(config).flatMap(c=>[key(c),"social:sample:"+c])}},select:{key:true,updatedAt:true}});
    return Object.entries(config).map(([channel,configured])=>({channel,configured,
      sample:receipts.find(r=>r.key==="social:sample:"+channel)?.updatedAt || null,
      last:receipts.find(r=>r.key===key(channel))?.updatedAt || null}));
  }

  @Get("meta")
  @Header("Content-Type","text/plain")
  @Header("Cache-Control", "no-store")
  challenge(@Query() q: Record<string,unknown>) {
    if (!env("META_APP_SECRET") || q["hub.mode"] !== "subscribe" || !same(env("META_VERIFY_TOKEN"),q["hub.verify_token"])) throw new ForbiddenException();
    const challenge = q["hub.challenge"];
    if (typeof challenge !== "string" || !/^[0-9]{1,64}$/.test(challenge)) throw new BadRequestException();
    return challenge;
  }

  @Get("linkedin")
  @Header("Cache-Control", "no-store")
  linkedinChallenge(@Query("challengeCode") code: string) {
    const secret = env("LINKEDIN_CLIENT_SECRET");
    if (!secret || typeof code !== "string" || !/^[a-f0-9-]{36}$/i.test(code)) throw new ForbiddenException();
    return {challengeCode:code,challengeResponse:mac(secret,code)};
  }

  @Post("meta")
  @HttpCode(200)
  async meta(@Req() req: RawBodyRequest<Request>) {
    if (!req.rawBody || !authenticated("meta",env("META_APP_SECRET"),req.rawBody,req.get("X-Hub-Signature-256"))) throw new ForbiddenException();
    const incoming = metaEvents(req.body,env("META_PAGE_ID"),env("META_IG_ID"));
    await this.accept(incoming);
    // The Meta developer console uses fictitious account IDs. Store only
    // a timestamp for its known, signed fixtures, never an unscoped lead.
    if (!incoming.length) {
      const channel = sampleChannel(req.body);
      if (channel) {
        const k = "social:sample:" + channel;
        const data = { receivedAt:Date.now() };
        await this.db.doc.upsert({where:{key:k},create:{key:k,data},update:{data}});
      }
    }
    return "EVENT_RECEIVED";
  }

  @Post("linkedin")
  @HttpCode(200)
  async linkedin(@Req() req: RawBodyRequest<Request>) {
    if (!req.rawBody || !authenticated("linkedin",env("LINKEDIN_CLIENT_SECRET"),req.rawBody,req.get("X-LI-Signature"))) throw new ForbiddenException();
    await this.accept(linkedinEvents(req.body,linkedinOrg));
    return {ok:true};
  }

  async accept(events: Incoming[]) {
    for (const e of events) {
      const group = e.kind === "comment" ? e.post || e.event : "inbox";
      const leadId = "soc_" + digest(e.channel,e.account,e.actor,e.kind,group).slice(0,40);
      const answerId = "evt_" + digest(e.channel,e.account,e.kind,e.event);
      const ref = e.channel + ":" + e.actor;
      // Both writes commit before acknowledgement. A retry cannot reopen an
      // already-read conversation or overwrite the team's follow-up details.
      await this.db.$transaction(async tx => {
        await tx.lead.createMany({data:[{id:leadId,src:e.channel,at:e.at,
          name:(e.kind === "comment" ? "تعليق " : "رسالة ") + e.channel + " · " + leadId.slice(-7),
          to:ref.slice(0,200),what:[],notes:e.post?[{t:"مرجع المنشور • "+e.post,at:e.at.getTime()}]:[],
          lang:/[ء-ي]/.test(e.text)?"ar":"en"}],skipDuplicates:true});
        const result=await tx.answer.createMany({data:[{id:answerId,leadId,at:e.at,from:ref,text:e.text,files:[]}],skipDuplicates:true});
        if (result.count) {
          const k=key(e.channel), data={receivedAt:Date.now()};
          await tx.doc.upsert({where:{key:k},create:{key:k,data},update:{data}});
        }
      });
    }
  }
}
