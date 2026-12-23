/* Reading the clients' answers, against a running API that uses this test's own fake mail servers. Start it on an empty test database with
   SMTP_HOST=127.0.0.1 SMTP_PORT=2525 IMAP_PORT=1430 IMAP_EVERY=1000 SMTP_USER=studio@example.com SMTP_PASS=x npm start, then `npm run test:inbox`.
   No message leaves the computer. It deletes the requests it adds. */
import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "node:net";

const API = (process.env.SMOKE_API || "http://localhost:" + (process.env.PORT || 4000)) + "/api", ME = process.env.SMTP_USER;
const call = async (method, path, body, token) => { const r = await fetch(API + path, { method, headers: { ...(token ? { authorization: "Bearer " + token } : {}), ...(body ? { "content-type": "application/json" } : {}) }, body: body && JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) } };
const until = async (what, fn, ms = 6000) => { const t = Date.now(); for (;;) { const x = await fn(); if (x) return x; if (Date.now() - t > ms) assert.fail("waited for: " + what); await new Promise((r) => setTimeout(r, 100)) } };

// Outgoing mail: only its headers matter here
const out = [];
const smtp = createServer((s) => { let data = false, buf = "", raw = ""; s.on("error", () => {}); s.write("220 fake\r\n"); s.on("data", (d) => { buf += d; for (let i; (i = buf.indexOf("\r\n")) >= 0;) { const l = buf.slice(0, i); buf = buf.slice(i + 2); if (data) { if (l !== ".") { raw += l + "\r\n"; continue } data = false; out.push(raw); raw = ""; s.write("250 ok\r\n") } else if (/^EHLO/i.test(l)) s.write("250-fake\r\n250 AUTH PLAIN\r\n"); else if (/^AUTH/i.test(l)) s.write("235 ok\r\n"); else if (/^DATA/i.test(l)) { data = true; s.write("354 go\r\n") } else if (/^QUIT/i.test(l)) s.end("221 bye\r\n"); else s.write("250 ok\r\n") } }) });

// A mailbox: enough of IMAP for one client, and it remembers what was asked
const box = [], asked = [], open = new Set(); let refuse = false, valid = 7;
const Q = (t) => t == null ? "NIL" : /^[\x20-\x7e]*$/.test(t) && !/["\\]/.test(t) ? `"${t}"` : `{${Buffer.byteLength(t)}}\r\n${t}`, addr = (a) => { const [u, h] = a.split("@"); return `((NIL NIL ${Q(u)} ${Q(h)}))` };
const mime = (t) => "=?UTF-8?B?" + Buffer.from(t).toString("base64") + "?=";
const leaf = (p) => `(${Q(p.type.split("/")[0])} ${Q(p.type.split("/")[1])} ${p.type.startsWith("text/") ? '("charset" "utf-8")' : p.name ? `("name" ${Q(mime(p.name))})` : "NIL"} NIL NIL "base64" ${p.data.length}${p.type.startsWith("text/") ? " 1" : ""} NIL ${p.name ? `("attachment" ("filename" ${Q(mime(p.name))}))` : "NIL"} NIL NIL)`;
const imap = createServer((s) => {
  let buf = "", idle = ""; const say = (t) => s.write(t + "\r\n"); s.on("error", () => {}); say("* OK [CAPABILITY IMAP4rev1 IDLE] fake");
  const me = { news: () => { if (idle) say(`* ${box.length} EXISTS`) }, cut: () => s.destroy() }; s.on("close", () => open.delete(me));
  s.on("data", (d) => { buf += d; for (let i; (i = buf.indexOf("\r\n")) >= 0;) {
    const l = buf.slice(0, i); buf = buf.slice(i + 2);
    if (/^DONE$/i.test(l)) { say(idle + " OK done"); idle = ""; continue }
    const [, tag, cmd] = l.match(/^(\S+) (.*)$/) ?? []; asked.push(cmd); const ok = () => say(tag + " OK done");
    if (/^CAPABILITY/i.test(cmd)) { say("* CAPABILITY IMAP4rev1 IDLE"); ok() }
    else if (/^LOGIN/i.test(cmd)) refuse ? say(tag + " NO [AUTHENTICATIONFAILED] wrong password") : ok();
    else if (/^LIST/i.test(cmd)) { say('* LIST () "/" INBOX'); ok() }
    else if (/^(EXAMINE|SELECT)/i.test(cmd)) { open.add(me); say(`* ${box.length} EXISTS`); say("* FLAGS (\\Seen)"); say(`* OK [UIDVALIDITY ${valid}] x`); say(`* OK [UIDNEXT ${(box.at(-1)?.uid ?? 0) + 1}] x`); say(tag + " OK [READ-ONLY] done") }
    else if (/^IDLE/i.test(cmd)) { idle = tag; say("+ idling") }
    else if (/^UID SEARCH/i.test(cmd)) { say("* SEARCH " + box.map((m) => m.uid).join(" ")); ok() }
    else if (/^UID FETCH/i.test(cmd)) {
      const [, range, what] = cmd.match(/^UID FETCH (\S+) (.*)$/i), last = box.at(-1)?.uid ?? 0;
      const hit = (u) => range.split(",").some((r) => { let [a, b = a] = r.split(":").map((x) => x === "*" ? last : +x); if (a > b) [a, b] = [b, a]; return u >= a && u <= b });
      if (/BODY\.PEEK\[[^H]/i.test(what) && box.some((m) => m.bad && hit(m.uid))) { say(tag + " NO broken message"); continue }
      box.forEach((m, n) => { if (!hit(m.uid)) return; const A = [`UID ${m.uid}`];
        if (/ENVELOPE/i.test(what)) A.push(`ENVELOPE ("Wed, 23 Dec 2026 19:00:00 +0200" ${Q(m.subject && mime(m.subject))} ${addr(m.from)} NIL NIL ${addr(ME)} NIL NIL ${Q(m.reply)} ${Q(m.id)})`);
        if (/INTERNALDATE/i.test(what)) A.push(`INTERNALDATE "${m.at.toUTCString().slice(5, 16).replace(/ /g, "-")} ${m.at.toUTCString().slice(17, 25)} +0000"`);
        if (/BODYSTRUCTURE/i.test(what)) A.push("BODYSTRUCTURE " + (m.parts.length === 1 ? leaf(m.parts[0]) : `(${m.parts.map(leaf).join("")} "mixed" ("boundary" "x") NIL NIL)`));
        for (const [, k, partial] of what.matchAll(/BODY\.PEEK\[([^\]]*)\](<\d+\.\d+>)?/gi)) {
          const p = m.parts[(parseInt(k) || 1) - 1], head = `Content-Type: ${p?.type}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n`;
          let v = /^HEADER\.FIELDS/i.test(k) ? `References: ${m.refs ?? ""}\r\n\r\n` : /MIME$/i.test(k) || /^HEADER$/i.test(k) ? head : p?.data ?? ""; let at = "";
          if (partial) { const [a, b] = partial.slice(1, -1).split(".").map(Number); v = v.slice(a, a + b); at = `<${a}>` }
          A.push(`BODY[${k}]${at} {${Buffer.byteLength(v)}}\r\n${v}`);
        }
        say(`* ${n + 1} FETCH (${A.join(" ")})`) });
      ok();
    } else if (/^LOGOUT/i.test(cmd)) { say("* BYE"); ok(); s.end() } else if (/^NOOP/i.test(cmd)) { say(`* ${box.length} EXISTS`); ok() } else say(tag + " BAD unknown");
  } });
});
const b64 = (t) => Buffer.from(t).toString("base64").replace(/.{76}/g, "$&\r\n"), txt = (t, type = "text/plain") => ({ type, data: b64(t) });
let uid = 10; const put = (m) => { const x = { uid: ++uid, at: new Date(Date.now() + 1000 * (box.length + 1)), id: `<${randomUUID()}@client.example>`, parts: [txt("hi")], ...m }; box.push(x); for (const o of open) o.news(); return x };
await Promise.all([[smtp, Number(process.env.SMTP_PORT || 2525)], [imap, Number(process.env.IMAP_PORT || 1430)]].map(([s, p]) => new Promise((ok, no) => s.once("error", no).listen(p, "127.0.0.1", ok))));

const T = (await call("POST", "/auth/login", { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })).body.token; assert.ok(T, "signed in");
const inbox = async () => (await call("GET", "/inbox", null, T)).body, find = async (id) => (await inbox()).leads.find((l) => l.id === id), ids = [];
const add = async (to, o = {}) => { const id = "boxtest-" + randomUUID().slice(0, 8); ids.push(id); assert.equal((await call("PUT", "/leads/" + id, { name: "x", to, src: "form", what: [], stage: "", when: "", note: "", lang: "ar", st: "doing", at: Date.now(), ...o }, T)).status, 200); return id };
const reply = async (id, text) => { const r = await call("POST", `/leads/${id}/reply`, { key: randomUUID(), text }, T); assert.equal(r.status, 200, JSON.stringify(r.body)); return out.at(-1) };
const head = (raw, n) => raw.slice(0, raw.indexOf("\r\n\r\n")).replace(/\r\n[ \t]+/g, " ").match(new RegExp(`^${n}: (.*)$`, "im"))?.[1];
const words = (t) => t.replace(/\?=\s+=\?/g, "?==?").replace(/=\?UTF-8\?([BQ])\?(.*?)\?=/gi, (_, e, x) => (e.toUpperCase() === "B" ? Buffer.from(x, "base64") : Buffer.from(x.replace(/_/g, " ").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), "latin1")).toString());

try {
  await until("the mailbox to be read once the server is there", async () => (await inbox()).mailbox === "ok" && open.size);
  const mona = await add(" Mona@Example.com "), sent = await reply(mona, "أهلًا منى"), first = head(sent, "Message-ID");
  assert.match(first, /^<[\w-]+@example\.com>$/); assert.equal(head(sent, "In-Reply-To"), undefined);

  // An answer to our message: under its request, new, without what it repeats, with the names of its files
  const a = put({ from: "mona@example.com", reply: first, refs: first, subject: "Re: طلبك من BLACKCODE", parts: [txt("تمام، نبدأ 👍\r\n\r\nOn Wed, 23 Dec 2026 at 18:52, BLACKCODE <studio@example.com> wrote:\r\n\r\n> أهلًا منى\r\n"), txt("<p>no</p>", "text/html"), { type: "application/pdf", name: "عرض.pdf", data: b64("x") }] });
  let l = await until("the answer", async () => { const x = await find(mona); return x.got.length && x });
  assert.deepEqual([l.got[0].id, l.got[0].t, l.got[0].from, l.got[0].files, l.got[0].seen], [a.id, "تمام، نبدأ 👍", "mona@example.com", ["عرض.pdf"], false]);
  assert.equal(l.st, "doing");

  // The next reply goes on in the same conversation
  const next = await reply(mona, "ممتاز");
  assert.equal(head(next, "In-Reply-To"), a.id); assert.equal(head(next, "References"), `${first} ${a.id}`); assert.equal(words(head(next, "Subject")), "Re: طلبك من BLACKCODE");

  // Matching: by the message it answers from another address, by address alone, and never by something that only looks alike
  put({ from: "mona.work@example.org", refs: `<other@x> ${head(next, "Message-ID")}`, parts: [txt("من إيميل الشغل")] });
  put({ from: "MONA@example.com", parts: [txt("<p>رسالة <b>جديدة</b></p><blockquote>old</blockquote>", "text/html")] });
  const under = await add("a_b@example.com"), other = await add("other@example.com");
  put({ from: "aXb@example.com", parts: [txt("not for them")] }); put({ from: "%@example.com", parts: [txt("no")] }); put({ from: "b@example.com", parts: [txt("no")] });
  put({ from: ME, refs: first, parts: [txt("our own copy")] }); put({ from: "bank@example.net", parts: [txt("private")] });
  put({ from: "a_b@example.com", parts: [{ type: "image/jpeg", name: "photo.jpg", data: b64("x") }] });
  l = await until("the last one", async () => { const x = await find(under); return x.got.length && x });
  assert.deepEqual([l.got.length, l.got[0].t, l.got[0].files], [1, "", ["photo.jpg"]]);
  l = await find(mona); assert.deepEqual(l.got.map((x) => [x.from, x.t]), [["mona@example.com", "تمام، نبدأ 👍"], ["mona.work@example.org", "من إيميل الشغل"], ["MONA@example.com", "رسالة جديدة"]]);
  assert.deepEqual((await find(other)).got, []); assert.ok(!JSON.stringify(await inbox()).includes("private"));

  // A message that cannot be read is shown without its text and holds nothing back
  put({ from: "a_b@example.com", bad: true, parts: [txt("lost")] }); put({ from: "a_b@example.com", parts: [txt("the next one")] });
  l = await until("the one after a broken one", async () => { const x = await find(under); return x.got.length === 3 && x }); assert.deepEqual(l.got.map((x) => x.t), ["", "", "the next one"]);

  // Read: only what was on the screen, and saving the request changes nothing in it
  assert.equal((await call("PUT", `/leads/${mona}/seen`, { ids: [a.id] })).status, 401);
  assert.equal((await call("PUT", `/leads/${mona}/seen`, { ids: [a.id] }, T)).status, 200);
  const { id: _, ...rest } = await find(mona); assert.equal((await call("PUT", "/leads/" + mona, { ...rest, got: [], st: "won" }, T)).status, 200);
  l = await find(mona); assert.deepEqual([l.st, l.got.map((x) => x.seen)], ["won", [true, false, false]]);

  // The line drops: it comes back and misses nothing, once each
  for (const o of [...open]) o.cut(); put({ from: "other@example.com", parts: [txt("while away")] });
  await until("the answer sent while the line was down", async () => (await find(other)).got.length === 1);
  // The server numbers its messages anew: everything is read again and nothing doubles
  valid++; for (const o of [...open]) o.cut(); put({ from: "other@example.com", parts: [txt("after")] });
  l = await until("the one after", async () => { const x = await find(other); return x.got.length > 1 && x }); assert.equal(l.got.length, 2); assert.equal((await find(mona)).got.length, 3);

  // Nothing in the mailbox was touched
  assert.ok(asked.some((c) => /^EXAMINE/i.test(c)) && !asked.some((c) => /^SELECT|STORE|EXPUNGE|MOVE|COPY|APPEND|DELETE/i.test(c) || /BODY\[/i.test(c)), "read-only");
  // A refused password is said, and not tried again and again
  refuse = true; for (const o of [...open]) o.cut(); await until("the error", async () => (await inbox()).mailbox === "error");
  const tries = () => asked.filter((c) => /^LOGIN/i.test(c)).length, was = tries(); await new Promise((r) => setTimeout(r, 2500)); assert.equal(tries(), was);
} finally {
  for (const id of ids) await call("DELETE", "/leads/" + id, null, T);
}
console.log("inbox: all checks passed");
process.exit(0);
