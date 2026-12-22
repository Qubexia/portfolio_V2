/* End-to-end check against a running API with a seeded database: `npm run build && npm start`, then `npm run smoke`.
   Leaves the data as it found it (it adds one project and deletes it, and saves the site content unchanged). */
import "dotenv/config";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const API = (process.env.SMOKE_API || "http://localhost:" + (process.env.PORT || 4000)) + "/api";
const call = async (method, path, body, token) => {
  const isForm = body instanceof FormData;
  const r = await fetch(API + path, { method, headers: { ...(token ? { authorization: "Bearer " + token } : {}), ...(body && !isForm ? { "content-type": "application/json" } : {}) }, body: isForm ? body : body && JSON.stringify(body) });
  return { status: r.status, body: r.headers.get("content-type")?.includes("json") ? await r.json() : await r.text() };
};

const seed = JSON.parse(readFileSync(new URL("../prisma/seed.json", import.meta.url)));

// Public content has the website's shape
const content = await call("GET", "/content");
assert.equal(content.status, 200);
assert.equal(content.body.brand, seed.site.brand);
assert.ok(content.body.projects.length > 0 && !("id" in content.body.projects[0]), "public projects hide ids");

// Auth
assert.equal((await call("GET", "/site")).status, 401, "site needs a token");
assert.equal((await call("POST", "/auth/login", { email: process.env.ADMIN_EMAIL, password: "wrong-password" })).status, 401);
const login = await call("POST", "/auth/login", { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
assert.equal(login.status, 200, JSON.stringify(login.body));
const T = login.body.token;
assert.equal((await call("GET", "/auth/me", null, T)).body.email, process.env.ADMIN_EMAIL.toLowerCase());
assert.equal((await call("GET", "/site", null, "bad.token.here")).status, 401);

// Site: save unchanged, bad input refused
const site = (await call("GET", "/site", null, T)).body;
assert.equal((await call("PUT", "/site", site, T)).status, 200);
assert.equal((await call("PUT", "/site", { ...site, email: "nope" }, T)).status, 400);
assert.equal((await call("PUT", "/site", { ...site, extra: 1 }, T)).status, 400, "unknown fields refused");

// Projects
const draft = { slug: "smoke-test", published: false, title: "Smoke", category: "Test", kind: "web", year: 2026, color: "#123456", tags: ["a"], desc: "d", client: "c", role: "r", duration: "1w", platforms: "Web", challenge: "x", solution: "y", features: [{ title: "f", desc: "g" }], results: [{ value: 1, suffix: "", label: "l" }], quote: { text: "q", name: "n" }, links: null, shots: [], cover: [] };
const made = await call("POST", "/projects", draft, T);
assert.equal(made.status, 201, JSON.stringify(made.body));
const id = made.body.id;
assert.equal((await call("POST", "/projects", draft, T)).status, 409, "duplicate slug");
assert.equal((await call("POST", "/projects", { ...draft, slug: "Bad Slug" }, T)).status, 400);
assert.ok(!(await call("GET", "/content")).body.projects.some((p) => p.slug === "smoke-test"), "drafts stay off the site");
const upd = await call("PUT", "/projects/" + id, { ...draft, published: true, quote: null }, T);
assert.equal(upd.status, 200);
assert.equal(upd.body.quote, null, "null clears the quote");
const pub = (await call("GET", "/content")).body.projects.find((p) => p.slug === "smoke-test");
assert.ok(pub && !("quote" in pub) && !("cover" in pub) && !("links" in pub), "empty optional parts left out");

const ids = (await call("GET", "/projects", null, T)).body.map((p) => p.id);
const flipped = [id, ...ids.filter((x) => x !== id)];
assert.equal((await call("PUT", "/projects/order", { ids: flipped }, T)).status, 200);
assert.equal((await call("GET", "/content")).body.projects[0].slug, "smoke-test", "order applies");
assert.equal((await call("PUT", "/projects/order", { ids }, T)).status, 200);

assert.equal((await call("DELETE", "/projects/" + id, null, T)).status, 200);
assert.equal((await call("GET", "/projects/" + id, null, T)).status, 404);
assert.equal((await call("DELETE", "/projects/" + id, null, T)).status, 404);

// Uploads: images only
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const fd = new FormData(); fd.append("file", new Blob([png], { type: "image/png" }), "dot.png");
const up = await call("POST", "/uploads", fd, T);
assert.equal(up.status, 201, JSON.stringify(up.body));
const img = await fetch(new URL(up.body.url, API));
assert.equal(img.status, 200);
assert.equal(img.headers.get("access-control-allow-origin"), "*", "images readable by canvas");
const bad = new FormData(); bad.append("file", new Blob(["<svg/>"], { type: "image/svg+xml" }), "x.svg");
assert.equal((await call("POST", "/uploads", bad, T)).status, 400);
const anon = new FormData(); anon.append("file", new Blob([png], { type: "image/png" }), "dot.png");
assert.equal((await call("POST", "/uploads", anon)).status, 401);

console.log("smoke: all checks passed. Uploaded test image left at " + up.body.url);
