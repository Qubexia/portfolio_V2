/* End-to-end check against a running API with a seeded database: `npm run build && npm start`, then `npm run smoke`.
   Leaves the data as it found it: what it publishes is what was live, and it deletes the messages, questions and version it adds
   only where the API lets it (one version row and one uploaded image stay). */
import "dotenv/config";
import assert from "node:assert/strict";

const API = (process.env.SMOKE_API || "http://localhost:" + (process.env.PORT || 4000)) + "/api";
const call = async (method, path, body, token, headers = {}) => {
  const isForm = body instanceof FormData;
  const r = await fetch(API + path, { method, headers: { ...headers, ...(token ? { authorization: "Bearer " + token } : {}), ...(body && !isForm ? { "content-type": "application/json" } : {}) }, body: isForm ? body : body && JSON.stringify(body) });
  return { status: r.status, body: r.headers.get("content-type")?.includes("json") ? await r.json() : await r.text() };
};
const status = async (want, ...args) => { const r = await call(...args); assert.equal(r.status, want, `${args[0]} ${args[1]}: ${JSON.stringify(r.body)}`); return r.body };

// Auth
for (const [m, p] of [["GET", "/state"], ["GET", "/inbox"], ["PUT", "/draft"], ["POST", "/publish"], ["PUT", "/conf"], ["GET", "/versions/x"], ["PUT", "/leads/x"], ["DELETE", "/leads/x"], ["DELETE", "/misses"], ["POST", "/uploads"]]) await status(401, m, p);
await status(401, "POST", "/auth/login", { email: process.env.ADMIN_EMAIL, password: "wrong-password" });
const T = (await status(200, "POST", "/auth/login", { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })).token;
assert.equal((await status(200, "GET", "/auth/me", null, T)).email, process.env.ADMIN_EMAIL.toLowerCase());
await status(401, "GET", "/state", null, "bad.token.here");

// Draft: saved without touching the website
const before = await status(200, "GET", "/state", null, T), live = before.live ?? {}, draft = before.draft ?? {}, open = await status(200, "GET", "/content");
const edited = { ...draft, v: { ...draft.v, "t.top.1": ["Smoke", "تجربة"], "x.molnz.y": 2025, "s.web.p": ["molnz"], "p.evo.n": ["Hidden", "مخفي"] }, hide: { ...draft.hide, "sec.why": 1, "p.evo": 1 } };
await status(200, "PUT", "/draft", { data: edited }, T);
assert.deepEqual((await status(200, "GET", "/state", null, T)).draft, edited);
assert.deepEqual(await status(200, "GET", "/content"), open, "a draft stays off the website");
for (const [name, bad] of Object.entries({
  "unknown part": { nope: 1 }, "one language": { v: { "t.top.1": ["only"] } }, "markup in a key": { v: { 'a"><script>': ["a", "b"] } }, "outside picture": { img: { a: "https://evil.example/x.png" } }, "path tricks": { img: { a: "/uploads/../../x" } },
  "half a project": { add: { p: [{ s: "x", n: "X" }] } }, "text as size": { theme: { size: "1;}" } }, "not an object": { v: [] },
})) assert.equal((await call("PUT", "/draft", { data: bad }, T)).status, 400, name + " refused");

// Publish: the website reads it, and the version can be opened again
const v1 = await status(200, "POST", "/publish", { data: edited, n: 2, what: ["a", "b"] }, T);
const seen = await status(200, "GET", "/content");
assert.deepEqual([seen.v["t.top.1"], seen.hide["sec.why"]], [["Smoke", "تجربة"], 1]);
assert.ok(!("p.evo.n" in seen.v), "texts of a hidden project are not public");
assert.deepEqual(await status(200, "GET", "/versions/" + v1.id, null, T), edited);
await status(404, "GET", "/versions/none", null, T);
assert.equal((await status(200, "GET", "/state", null, T)).versions[0].id, v1.id);
await status(200, "POST", "/publish", { data: live, n: 2, what: ["smoke test undone"] }, T);
await status(200, "PUT", "/draft", { data: draft }, T);
assert.deepEqual(await status(200, "GET", "/content"), open);

// Settings
const conf = before.conf ?? {};
await status(200, "PUT", "/conf", { tpl: [["name", "text"]], noSample: true }, T);
assert.deepEqual((await status(200, "GET", "/state", null, T)).conf, { tpl: [["name", "text"]], noSample: true });
await status(400, "PUT", "/conf", { tpl: ["x"] }, T);
await status(200, "PUT", "/conf", conf, T);

// What a client writes waits for the team: it is not public before that, and how to reach them never is
const said = { name: "Smoke client", role: "Shop owner", work: "Store", text: "They <b>kept</b> their word.\nTwice.", contact: "client@example.com", agree: true };
await status(201, "POST", "/reviews", said);
for (const [name, bad] of Object.entries({ "no consent": { agree: false }, "consent left out": { agree: undefined }, "no words": { text: "short" }, "no name": { name: "  " }, "its own approval": { st: "on" }, "a source of its own": { src: "mostaql" } })) assert.equal((await call("POST", "/reviews", { ...said, ...bad })).status, 400, name + " refused");
const fromForm = (await status(200, "GET", "/inbox", null, T)).reviews.find((r) => r.contact === said.contact);
assert.deepEqual([fromForm.st, fromForm.src, fromForm.text], ["new", "form", said.text]);
assert.deepEqual(await status(200, "GET", "/content"), open, "a review waits for approval");
await status(401, "PUT", `/reviews/${fromForm.id}/state`, { st: "on" });
await status(400, "PUT", `/reviews/${fromForm.id}/state`, { st: "new" }, T);
await status(200, "PUT", `/reviews/${fromForm.id}/state`, { st: "on" }, T);
const shown = (await status(200, "GET", "/content")).reviews.find((r) => r.id === fromForm.id);
assert.deepEqual(Object.keys(shown).sort(), ["at", "id", "name", "role", "src", "text", "url", "work"], "nothing private is public");
assert.equal(shown.text, said.text);
// A copied one needs its address. The client's own words are not changed here
const copied = { name: "Smoke copy", role: "", work: "App", text: "عمل ممتاز", src: "mostaql", url: "https://mostaql.com/u/smoke/reviews", at: Date.UTC(2024, 4, 3) }, cid = "smoke-review";
await status(401, "PUT", "/reviews/" + cid, copied);
for (const url of ["", "http://mostaql.com/x", "javascript:alert(1)", "https://evil.example/mostaql.com", "https://mostaql.com.evil.example/", 'https://mostaql.com/"onclick="x']) assert.equal((await call("PUT", "/reviews/" + cid, { ...copied, url }, T)).status, 400, url + " refused");
assert.deepEqual([(await status(200, "PUT", "/reviews/" + cid, copied, T)).st, (await status(200, "GET", "/content")).reviews.length], ["new", (open.reviews?.length ?? 0) + 1]);
assert.equal((await status(200, "PUT", "/reviews/" + cid, { ...copied, text: "عمل ممتاز!" }, T)).text, "عمل ممتاز!");
await status(409, "PUT", "/reviews/" + fromForm.id, copied, T);
await status(200, "PUT", `/reviews/${fromForm.id}/state`, { st: "off" }, T);
assert.deepEqual(await status(200, "GET", "/content"), open, "a hidden review leaves the website");
for (const r of [fromForm.id, cid]) await status(200, "DELETE", "/reviews/" + r, null, T);
await status(404, "DELETE", "/reviews/" + cid, null, T);

// A visitor's request reaches the inbox
const lead = { name: "Smoke", to: "smoke@example.com", what: ["web", "shop"], stage: "idea", when: "soon", note: "note", lang: "en", src: "chat", talk: [{ r: "user", t: "hi" }, { r: "bot", t: "hello" }] };
await status(201, "POST", "/leads", lead);
await status(400, "POST", "/leads", { ...lead, to: "  " });
await status(400, "POST", "/leads", { ...lead, st: "won" });
await status(400, "POST", "/leads", { ...lead, note: "x".repeat(5000) });
const got = (await status(200, "GET", "/inbox", null, T)).leads.find((l) => l.to === lead.to);
assert.ok(got && got.st === "new" && got.talk.length === 2 && Math.abs(Date.now() - got.at) < 60_000);
const { id, ...rest } = got;
const saved = await status(200, "PUT", "/leads/" + id, { ...rest, st: "doing", notes: [{ t: "called", at: 1 }], due: "2027-01-02", who: "A", reply: "r" }, T);
assert.ok(saved.st === "doing" && saved.notes[0].t === "called" && saved.at === got.at);
await status(400, "PUT", "/leads/" + id, { ...rest, st: "nope" }, T);
await status(200, "PUT", "/leads/smoke-manual", { ...rest, src: "phone" }, T);
for (const x of [id, "smoke-manual"]) await status(200, "DELETE", "/leads/" + x, null, T);
await status(404, "DELETE", "/leads/" + id, null, T);

// A question with no answer
await status(201, "POST", "/misses", { q: "  smoke question?  " });
await status(201, "POST", "/misses", { q: "smoke question?" });
assert.equal((await status(200, "GET", "/inbox", null, T)).misses.filter((q) => q === "smoke question?").length, 1);
await status(200, "DELETE", "/misses", { q: "smoke question?" }, T);
assert.ok(!(await status(200, "GET", "/inbox", null, T)).misses.includes("smoke question?"));

// Visitors are limited one by one when the website vouches for their address, and a made-up address changes nothing
const secret = process.env.REVALIDATE_SECRET, from = (ip, s = secret) => call("POST", "/leads", { bad: 1 }, null, { "x-visitor-ip": ip, "x-revalidate-secret": s });
if (secret) {
  const a = []; for (let i = 0; i < 12; i++) a.push((await from("198.51.100.1")).status);
  assert.deepEqual([a[0], a[11]], [400, 429], "one visitor is limited");
  assert.equal((await from("198.51.100.2")).status, 400, "another is not");
  const f = []; for (let i = 0; i < 12; i++) f.push((await from("198.51.100." + (10 + i), "wrong-secret")).status);
  assert.equal(f[11], 429, "the address needs the secret");
}

// Uploads: images only
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const file = (data, type, name) => { const f = new FormData(); f.append("file", new Blob([data], { type }), name); return f };
const up = await status(201, "POST", "/uploads", file(png, "image/png", "dot.png"), T);
const img = await fetch(new URL(up.url, API));
assert.equal(img.status, 200);
assert.equal(img.headers.get("access-control-allow-origin"), "*", "images readable by canvas");
await status(400, "POST", "/uploads", file("<svg/>", "image/svg+xml", "x.svg"), T);

console.log("smoke: all checks passed. Uploaded test image left at " + up.url);
