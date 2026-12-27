import { Injectable } from "@nestjs/common";
import { createHash, randomBytes } from "crypto";
import type { HitDto } from "./content.dto";
import { Prisma } from "./generated/prisma/client";
import { PrismaService } from "./prisma.service";

/** Days a visit is kept. The privacy page says 13 months. */
const KEEP = 396;
/** The most rows a day, so nobody can fill the database with them. */
const MOST = 20_000;
const DAY = 86_400_000;

const cairo = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });
export const dayOf = (d: Date) => cairo.format(d);
/** Counts days on the calendar, whatever the clocks do. */
export const daysBefore = (day: string, n: number) => new Date(Date.parse(day + "T00:00:00Z") - n * DAY).toISOString().slice(0, 10);

/** facebook, instagram, google… or the site's own name. Never a whole address: it can carry something personal. */
export function sourceOf(from = "", tag = "") {
  let host = tag.toLowerCase().trim();
  if (!host) try { host = new URL(from).hostname.toLowerCase() } catch { return "" }
  const known: [RegExp, string][] = [[/facebook|^fb$|^fb\./, "facebook"], [/instagram|^ig$/, "instagram"], [/linkedin|lnkd\.in/, "linkedin"], [/whatsapp|^wa\.me$/, "whatsapp"], [/mostaql/, "mostaql"], [/(^|\.)google\.|googlequicksearch|^google$/, "google"], [/(^|\.)bing\.|^bing$/, "bing"], [/chatgpt|openai/, "chatgpt"], [/youtube|youtu\.be/, "youtube"], [/tiktok/, "tiktok"], [/(^|\.)t\.co$|twitter|(^|\.)x\.com$/, "x"], [/telegram|^t\.me$/, "telegram"]];
  return known.find(([r]) => r.test(host))?.[1] ?? host.replace(/^www\./, "").replace(/[^a-z0-9.-]/g, "").slice(0, 60);
}

/** Counts visits without cookies and without keeping an address. A visitor is a fingerprint of the address and the browser mixed with
    a random word that is replaced every day. Once it is replaced, nothing can tell who it was, or that it is the same person tomorrow. */
@Injectable()
export class VisitsService {
  private today?: { day: string; salt: Promise<string>; rows: number };
  constructor(private db: PrismaService) {}

  private async salt(day: string) {
    const old = (await this.db.doc.findUnique({ where: { key: "salt" } }))?.data as { day?: string; salt?: string } | undefined;
    if (old?.day === day && old.salt) return old.salt;
    const data = { day, salt: randomBytes(32).toString("base64") };
    await this.db.doc.upsert({ where: { key: "salt" }, create: { key: "salt", data }, update: { data } });
    await this.db.hit.deleteMany({ where: { day: { lt: daysBefore(day, KEEP) } } });
    return data.salt;
  }

  async add(h: HitDto, v: { ip: string; ua: string; cc: string }) {
    const day = dayOf(new Date());
    if (this.today?.day !== day) this.today = { day, salt: this.salt(day), rows: 0 };
    const t = this.today;
    if (t.rows >= MOST) return;
    t.rows++;
    let salt: string;
    try { salt = await t.salt } catch (e) { if (this.today === t) this.today = undefined; throw e }
    const who = createHash("sha256").update(`${salt}\n${v.ip}\n${v.ua}`).digest("base64url").slice(0, 22);
    await this.db.hit.create({ data: { day, who, k: h.k, p: h.p, a: h.k === "act" ? (h.a ?? "") : "", n: h.k === "stay" ? (h.n ?? 0) : 0, src: h.k === "view" ? sourceOf(h.from, h.tag) : "", cc: /^[A-Z]{2}$/.test(v.cc) ? v.cc : "", dev: /mobi|android|iphone|ipad/i.test(v.ua) ? "phone" : "desk", lang: h.lang } });
  }

  /** What the dashboard shows: the last days, and the same number of days before them to compare.
      A visitor who comes back on another day counts again: the days cannot be told together. */
  async stats(days: number) {
    const to = dayOf(new Date()), from = daysBefore(to, days - 1), was = daysBefore(from, days);
    // One row for each visitor and day.
    const people = Prisma.sql`SELECT day, who, day >= ${from} AS now, count(*) FILTER (WHERE k = 'view')::int AS views,
      (bool_or(k = 'act') OR count(DISTINCT p) FILTER (WHERE k = 'view') > 1) AS busy, bool_or(a = 'lead') AS lead,
      coalesce((array_agg(src ORDER BY id) FILTER (WHERE src <> ''))[1], '') AS src, max(cc) AS cc, max(dev) AS dev, (array_agg(lang ORDER BY id DESC))[1] AS lang
      FROM "Hit" WHERE day >= ${was} AND day <= ${to} GROUP BY day, who HAVING bool_or(k = 'view')`;
    const sums = Prisma.sql`count(*)::int AS people, count(*) FILTER (WHERE busy)::int AS busy, count(*) FILTER (WHERE lead)::int AS leads`;
    const by = (c: "src" | "cc" | "dev" | "lang") => this.db.$queryRaw<{ v: string; people: number; busy: number; leads: number }[]>`SELECT ${Prisma.raw(c)} AS v, ${sums} FROM (${people}) x WHERE now GROUP BY 1 ORDER BY people DESC, v LIMIT 12`;
    const [first, all, line, src, cc, dev, lang, pages, acts] = await Promise.all([
      this.db.hit.findFirst({ orderBy: { day: "asc" }, select: { day: true } }),
      this.db.$queryRaw<{ now: boolean; people: number; busy: number; leads: number; views: number }[]>`SELECT now, ${sums}, sum(views)::int AS views FROM (${people}) x GROUP BY 1`,
      this.db.$queryRaw<{ day: string; people: number; views: number }[]>`SELECT day, count(*)::int AS people, sum(views)::int AS views FROM (${people}) x WHERE now GROUP BY 1`,
      by("src"), by("cc"), by("dev"), by("lang"),
      this.db.$queryRaw<{ p: string; people: number; views: number; secs: number; live: number }[]>`SELECT p, count(DISTINCT (day, who)) FILTER (WHERE k = 'view')::int AS people, count(*) FILTER (WHERE k = 'view')::int AS views,
        round(coalesce(sum(n) FILTER (WHERE k = 'stay'), 0)::numeric / greatest(count(DISTINCT (day, who)) FILTER (WHERE k = 'stay'), 1))::int AS secs, count(DISTINCT (day, who)) FILTER (WHERE a = 'live')::int AS live
        FROM "Hit" WHERE day >= ${from} AND day <= ${to} GROUP BY p HAVING bool_or(k = 'view') ORDER BY people DESC, views DESC, p LIMIT 200`,
      this.db.$queryRaw<{ a: string; people: number }[]>`SELECT a, count(DISTINCT (day, who))::int AS people FROM "Hit" WHERE k = 'act' AND day >= ${from} AND day <= ${to} GROUP BY a ORDER BY people DESC, a`,
    ]);
    const none = { people: 0, busy: 0, leads: 0, views: 0 }, sum = (now: boolean) => { const { now: _, ...s } = all.find((x) => x.now === now) ?? { now, ...none }; return s };
    return {
      since: first?.day ?? null, from, to, now: sum(true),
      // Half a period before would only look like growth.
      before: first && first.day <= was ? sum(false) : null,
      days: Array.from({ length: days }, (_, i) => { const day = daysBefore(to, days - 1 - i); return line.find((x) => x.day === day) ?? { day, people: 0, views: 0 } }),
      src, cc, dev, lang, pages, acts,
    };
  }
}
