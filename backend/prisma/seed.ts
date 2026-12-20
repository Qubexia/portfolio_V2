import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { readFileSync } from "fs";
import { join } from "path";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/password";

/* Fills an empty database with the site's current content and the first admin. Safe to run again: it skips what exists. */
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const { site, projects } = JSON.parse(readFileSync(join(__dirname, "seed.json"), "utf8"));

  if (!(await db.site.findUnique({ where: { id: 1 } }))) {
    await db.site.create({ data: { id: 1, data: site } });
    console.log("Site content added");
  }

  if (!(await db.project.count())) {
    for (const [position, p] of projects.entries()) {
      await db.project.create({ data: { ...p, position, cover: p.cover ?? [], shots: p.shots ?? [], quote: p.quote ?? undefined, links: p.links ?? undefined } });
    }
    console.log(projects.length + " projects added");
  }

  if (!(await db.admin.count())) {
    const email = process.env.ADMIN_EMAIL?.toLowerCase(), password = process.env.ADMIN_PASSWORD;
    if (!email || !password || password.length < 10) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in .env");
    await db.admin.create({ data: { email, password: hashPassword(password) } });
    console.log("Admin " + email + " added");
  }
}

main().finally(() => db.$disconnect());
