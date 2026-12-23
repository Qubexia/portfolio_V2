/* Sending replies, against a running API whose SMTP_HOST is 127.0.0.1 and SMTP_PORT is this test's own fake mail server (2525):
   SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_USER=studio@example.com SMTP_PASS=x npm start, then `npm run test:mail`.
   No message leaves the computer. It deletes the requests it adds. Run it alone, once a minute: it uses up the limit on replies. */
import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "node:net";

const API = (process.env.SMOKE_API || "http://localhost:" + (process.env.PORT || 4000)) + "/api", PORT = Number(process.env.SMTP_PORT || 2525);
const call = async (method, path, body, token) => {
  const r = await fetch(API + path, { method, headers: { ...(token ? { authorization: "Bearer " + token } : {}), ...(body ? { "content-type": "application/json" } : {}) }, body: body && JSON.stringify(body) });
  return { status: r.status, body: await r.json().catch(() => null) };
};

// A mail server that keeps what it gets, and fails on demand: "auth", "address", "drop" (cut after the message), "slow"
let mode = "", got = [];
const smtp = createServer((s) => {
  let data = false, buf = "", m = { to: [], raw: "" };
  const say = (t) => s.write(t + "\r\n");
  s.on("error", () => {}); say("220 fake");
  s.on("data", async (d) => {
    buf += d;
    for (let i; (i = buf.indexOf("\r\n")) >= 0;) {
      const l = buf.slice(0, i); buf = buf.slice(i + 2);
      if (data) {
        if (l !== ".") { m.raw += l + "\r\n"; continue }
        data = false; got.push(m); m = { to: [], raw: "" };
        if (mode === "drop") return s.destroy();
        if (mode === "slow") await new Promise((r) => setTimeout(r, 700));
        say("250 ok");
      } else if (/^EHLO/i.test(l)) s.write("250-fake\r\n250 AUTH PLAIN\r\n");
      else if (/^AUTH/i.test(l)) say(mode === "auth" ? "535 wrong password" : "235 ok");
      else if (/^RCPT/i.test(l)) { const a = l.match(/<(.*)>/)[1]; if (mode === "address" && !a.startsWith("studio@")) say("550 no such user"); else { m.to.push(a); say("250 ok") } }
      else if (/^DATA/i.test(l)) { data = true; say("354 go") }
      else if (/^QUIT/i.test(l)) { say("221 bye"); s.end() }
      else say("250 ok");
    }
  });
});
await new Promise((ok, no) => smtp.once("error", no).listen(PORT, "127.0.0.1", ok));

const T = (await call("POST", "/auth/login", { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })).body.token;
assert.ok(T, "signed in");
const ids = [], find = async (id) => (await call("GET", "/inbox", null, T)).body.leads.find((l) => l.id === id);
const add = async (o = {}) => {
  const id = "mailtest-" + randomUUID().slice(0, 8); ids.push(id);
  const r = await call("PUT", "/leads/" + id, { name: "منى", to: "mona@example.com", src: "form", what: [], stage: "", when: "", note: "", lang: "ar", st: "new", at: Date.now(), ...o }, T);
  assert.equal(r.status, 200); return id;
};
const reply = (id, text, key = randomUUID(), token = T) => call("POST", `/leads/${id}/reply`, { key, text }, token);
const decode = (raw) => [...raw.matchAll(/Content-Transfer-Encoding: (base64|quoted-printable|7bit)\r\n(?:[\w-]+: .*\r\n)*\r\n([\s\S]*?)(?=\r\n--|$)/g)].map(([, e, b]) => e === "base64" ? Buffer.from(b, "base64").toString() : e === "7bit" ? b : Buffer.from(b.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), "latin1").toString());

try {
  assert.equal((await call("GET", "/state", null, T)).body.mail, true, "the dashboard knows that it can send");
  assert.equal((await reply("x", "hi", randomUUID(), null)).status, 401, "only the team sends");
  assert.equal((await reply("none", "hi")).status, 404);

  // It arrives, and is kept
  const a = await add(), key = randomUUID(), text = "أهلًا منى،\n<b>سعر</b> المشروع & المدة";
  const r = await reply(a, "  " + text + "\n", key);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.deepEqual([got.length, got[0].to.sort()], [1, ["mona@example.com", "studio@example.com"]], "the client, and a copy for the studio");
  assert.ok(!/^bcc:/im.test(got[0].raw), "the client does not see the copy");
  assert.match(got[0].raw, /^From: "?BLACKCODE"? <studio@example.com>/m);
  const [plain, html] = decode(got[0].raw);
  assert.ok(plain.replace(/\r/g, "").startsWith(text), plain);
  assert.ok(html.includes('dir="rtl"') && html.includes("&lt;b&gt;سعر&lt;/b&gt; المشروع &amp; المدة") && !html.includes("<b>سعر"), html);
  let l = await find(a);
  assert.deepEqual([l.st, l.reply, l.sent.length, l.sent[0].t, l.sent[0].to, l.sent[0].ok], ["doing", "", 1, text, "mona@example.com", true]);
  assert.deepEqual(r.body, l);

  // The same click again sends nothing
  assert.equal((await reply(a, text, key)).status, 200);
  assert.equal(got.length, 1);
  mode = "slow"; const k2 = randomUUID(), two = await Promise.all([reply(a, "مرة واحدة", k2), reply(a, "مرة واحدة", k2)]); mode = "";
  assert.deepEqual([two.map((x) => x.status).sort(), got.length], [[200, 409], 2]);

  // Saving the request keeps its replies, whatever the page sends back
  const { id: _, ...rest } = await find(a);
  assert.equal((await call("PUT", "/leads/" + a, { ...rest, st: "won", sent: [] }, T)).status, 200);
  l = await find(a); assert.deepEqual([l.st, l.sent.length], ["won", 2]);
  await reply(a, "شكرًا"); assert.equal((await find(a)).st, "won", "only a new request moves on");

  // What cannot be sent says so, is not kept as sent, and can be tried again with the same key
  const b = await add({ lang: "en" }), k3 = randomUUID(); let n = got.length;
  for (const [m, why] of [["auth", "auth"], ["address", "address"]]) {
    mode = m; const x = await reply(b, "Hello", k3); assert.deepEqual([x.status, x.body.why], [502, why]);
    l = await find(b); assert.deepEqual([l.st, l.sent], ["new", []]);
  }
  mode = ""; n = got.length; assert.equal((await reply(b, "Hello", k3)).status, 200); assert.equal(got.length, n + 1);
  // The letter speaks the language of the reply, not the one the client saw the site in
  const subject = (m) => m.raw.match(/^Subject: (.*(?:\r\n[ \t].*)*)/m)[1].replace(/\?=\s+=\?/g, "?==?").replace(/=\?UTF-8\?([BQ])\?(.*?)\?=/gi, (_, e, t) => (e.toUpperCase() === "B" ? Buffer.from(t, "base64") : Buffer.from(t.replace(/_/g, " ").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), "latin1")).toString());
  assert.ok(decode(got.at(-1).raw)[1].includes('<html lang="en" dir="ltr">')); assert.equal(subject(got.at(-1)), "Your request to BLACKCODE");
  await reply(b, "أهلًا سارة"); assert.ok(decode(got.at(-1).raw)[1].includes('<html lang="ar" dir="rtl">')); assert.equal(subject(got.at(-1)), "Re: Your request to BLACKCODE", "the same conversation keeps its subject");

  // Cut after the message was handed over: it may have arrived, so it is neither "sent" nor "not sent"
  const c = await add(), k4 = randomUUID(); mode = "drop"; const d = await reply(c, "ربما", k4); mode = "";
  assert.deepEqual([d.status, d.body.why], [502, "unsure"]);
  l = await find(c); assert.deepEqual([l.sent.length, l.sent[0].ok], [1, false]);
  assert.equal((await reply(c, "ربما", k4)).status, 409, "not sent twice by itself");

  // Addresses: one, and a real one. A visitor writes this field
  n = got.length;
  for (const to of ["01001234567", "a@example.com, b@example.com", "a@example.com\r\nBcc: b@example.com", "x <a@example.com>", "a@"]) { const x = await reply(await add({ to }), "hi"); assert.deepEqual([x.status, x.body.why], [400, "address"], to) }
  assert.equal((await reply(await add({ to: " Mona@Example.COM ", lang: "en" }), "أهلًا منى")).status, 200, "spaces around and capital letters are fine"); n++; assert.equal(subject(got.at(-1)), "طلبك من BLACKCODE");
  for (const t of ["   ", "x".repeat(8001)]) assert.equal((await reply(a, t)).status, 400);
  assert.equal(got.length, n);

  // Limited
  const s = []; for (let i = 0; i < 12; i++) s.push((await reply("none", "hi")).status);
  assert.ok(s.includes(429));
} finally {
  for (const id of ids) await call("DELETE", "/leads/" + id, null, T);
  smtp.close();
}
console.log("mail: all checks passed");
process.exit(0);
