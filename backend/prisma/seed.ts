import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { checkOverlay } from "../src/overlay";
import { hashPassword } from "../src/password";
import { type Old, overlayFromOld } from "./from-old";

/* Adds the first admin, and carries over what was edited in the previous dashboard. Safe to run again: it skips what exists.
   A new database needs no content: an empty one means the original content of the site. */
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const old = await db.doc.findUnique({ where: { key: "old-content" } }), live = await db.doc.findUnique({ where: { key: "live" } });
  if (old && !live) {
    const data = checkOverlay(overlayFromOld(old.data as unknown as Old)) as object;
    const o = data as { v: object; hide: object; add: { p: object[] } }, n = Object.keys(o.v).length + Object.keys(o.hide).length + o.add.p.length;
    await db.$transaction([
      db.doc.create({ data: { key: "live", data } }),
      db.doc.upsert({ where: { key: "draft" }, create: { key: "draft", data }, update: {} }),
      db.version.create({ data: { n, what: ["المحتوى المنقول من اللوحة السابقة"], data } }),
    ]);
    console.log(`Previous content carried over: ${n} differences from the original`);
  }

  if (!(await db.admin.count())) {
    const email = process.env.ADMIN_EMAIL?.toLowerCase(), password = process.env.ADMIN_PASSWORD;
    if (!email || !password || password.length < 10) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in .env");
    await db.admin.create({ data: { email, password: hashPassword(password) } });
    console.log("Admin " + email + " added");
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1 }).finally(() => db.$disconnect());
