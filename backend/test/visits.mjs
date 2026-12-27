/* Counting visits, against a running API and its own empty database: DATABASE_URL, REVALIDATE_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD as the API has them.
   It adds rows and leaves them, so never point it at the real one. */
import "dotenv/config";
import assert from "node:assert/strict";
import pg from "pg";

const API = (process.env.SMOKE_API || "http://localhost:" + (process.env.PORT || 4000)) + "/api", secret = process.env.REVALIDATE_SECRET;
const db = new pg.Client(process.env.DATABASE_URL);
await db.connect();
assert.equal((await db.query('SELECT count(*)::int n FROM "Hit"')).rows[0].n, 0, "the database has visits in it");
const PC = "Mozilla/5.0 (Windows NT 10.0) Chrome/140", PHONE = "Mozilla/5.0 (iPhone) Mobile Safari";
const hit = async (body, { ip = "1.1.1.1", ua = PC, cc = "EG", key = secret } = {}) => (await fetch(API + "/hits", { method: "POST", headers: { "content-type": "application/json", "x-revalidate-secret": key, "x-visitor-ip": ip, "x-visitor-ua": ua, "x-visitor-country": cc }, body: JSON.stringify({ lang: "ar", ...body }) })).status;
const token = (await (await fetch(API + "/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })).json()).token;
const stats = async (q = "?days=7") => { const r = await fetch(API + "/stats" + q, { headers: { authorization: "Bearer " + token } }); return r.ok ? r.json() : r.status };

assert.equal((await fetch(API + "/stats")).status, 401);
assert.equal((await stats()).since, null);
assert.equal(await stats("?days=8"), 400);
assert.equal(await hit({ k: "view", p: "/" }, { key: "x" }), 403, "only the website sends visits");
for (const bad of [{ k: "view", p: "/admin" }, { k: "view", p: "/work/a/b" }, { k: "x", p: "/" }, { k: "act", p: "/", a: "none" }, { k: "stay", p: "/", n: 5000 }, { k: "view", p: "/", name: "x" }]) assert.equal(await hit(bad), 400, JSON.stringify(bad));

// One from Facebook reads a project and opens its site, one looks and leaves, one from Google sends a request
await hit({ k: "view", p: "/", from: "https://l.facebook.com/l.php?u=secret" }, { ip: "2.2.2.2", ua: PHONE, cc: "SA" });
await hit({ k: "view", p: "/work/evo" }, { ip: "2.2.2.2", ua: PHONE, cc: "SA" });
await hit({ k: "stay", p: "/work/evo", n: 40 }, { ip: "2.2.2.2", ua: PHONE, cc: "SA" });
await hit({ k: "stay", p: "/work/evo", n: 20 }, { ip: "2.2.2.2", ua: PHONE, cc: "SA" });
await hit({ k: "act", p: "/work/evo", a: "live" }, { ip: "2.2.2.2", ua: PHONE, cc: "SA" });
await hit({ k: "view", p: "/" });
await hit({ k: "view", p: "/", from: "https://www.google.com.sa/" }, { ip: "3.3.3.3", cc: "<b>" });
await hit({ k: "act", p: "/", a: "lead" }, { ip: "3.3.3.3" });
let s = await stats();
assert.deepEqual(s.now, { people: 3, busy: 2, leads: 1, views: 4 });
assert.equal(s.before, null);
assert.deepEqual(s.pages, [{ p: "/", people: 3, views: 3, secs: 0, live: 0 }, { p: "/work/evo", people: 1, views: 1, secs: 60, live: 1 }]);
assert.deepEqual(s.src.map((x) => [x.v, x.people, x.busy, x.leads]), [["", 1, 0, 0], ["facebook", 1, 1, 0], ["google", 1, 1, 1]]);
assert.deepEqual(s.dev.map((x) => [x.v, x.people]), [["desk", 2], ["phone", 1]]);
assert.deepEqual(s.acts, [{ a: "lead", people: 1 }, { a: "live", people: 1 }]);
assert.equal(s.days.length, 7);
assert.deepEqual([s.days.at(-1).people, s.days.at(-1).views], [3, 4]);
const raw = JSON.stringify((await db.query('SELECT * FROM "Hit"')).rows);
for (const x of ["2.2.2.2", "Mozilla", "l.php", "secret", "<b>"]) assert.ok(!raw.includes(x), x + " was kept");

// The days before: a full period to compare with, and a day outside both
const back = async (n, who) => db.query(`INSERT INTO "Hit" (day, who, k, p, dev, lang) VALUES ($1, $2, 'view', '/projects', 'desk', 'en')`, [new Date(Date.parse(s.to + "T00:00:00Z") - n * 864e5).toISOString().slice(0, 10), who]);
await back(6, "a"); await back(7, "a"); await back(13, "b"); await back(14, "c");
s = await stats();
assert.deepEqual([s.now.people, s.before.people, s.days[0].people], [4, 2, 1]);
assert.equal((await stats("?days=30")).before, null, "no comparison with days before the count began");
assert.equal((await stats("?days=30")).now.people, 7);

// One visitor cannot flood it
const many = await Promise.all(Array.from({ length: 70 }, () => hit({ k: "view", p: "/" }, { ip: "9.9.9.9" })));
assert.equal(many.filter((x) => x === 429).length, 10);
await db.end();
console.log("visits: ok");
