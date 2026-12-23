/* What is kept of a client's email. `npm run test:answer` */
import assert from "node:assert/strict";
import { newPart, plain } from "../src/answer";

const me = "info@black-code.tech", keeps = (name: string, text: string, want: string) => assert.equal(newPart(text, me), want, name);

keeps("gmail, english", "Sounds good.\n\nThursday at 5?\n\nOn Wed, 23 Dec 2026 at 18:52, BLACKCODE <info@black-code.tech> wrote:\n\n> Hi Sara,\n> Could we talk?\n>\n> The BLACKCODE team\n", "Sounds good.\n\nThursday at 5?");
keeps("gmail, wrapped", "Yes\r\n\r\nOn Wed, 23 Dec 2026 at 18:52, BLACKCODE <\r\ninfo@black-code.tech> wrote:\r\n\r\n> Hi\r\n", "Yes");
keeps("gmail, arabic", "تمام، موافق\n\nفي الأربعاء، 23 ديسمبر 2026 في 6:52 م تمت كتابة ما يلي بواسطة ‪BLACKCODE‬‏ <‪info@black-code.tech‬‏>:\n\n> أهلًا أحمد\n\u200f> سنرد عليك\n", "تمام، موافق");
keeps("outlook", "Fine by me.\n\n________________________________\nFrom: BLACKCODE <info@black-code.tech>\nSent: Wednesday\nSubject: Your request\n\nHi Sara", "Fine by me.");
keeps("outlook without the line", "موافق\n\nمن: BLACKCODE <info@black-code.tech>\nتاريخ الإرسال: الأربعاء\n\nأهلًا", "موافق");
keeps("signature stays", "ok\n\n-- \nSara, Pulse Clinic", "ok\n\n-- \nSara, Pulse Clinic");
keeps("answers between the quotes", "> When?\nThursday\n> Where?\nCairo", "> When?\nThursday\n> Where?\nCairo");
keeps("only a quote", "> Hi", "> Hi");
keeps("their own words that look like a header", "We need three things:\n1. a site\n2. an app\n\nFrom: Cairo to Riyadh\n", "We need three things:\n1. a site\n2. an app\n\nFrom: Cairo to Riyadh");
keeps("a line ending in a colon above a quote", "My budget is this:\n\n> 5000", "My budget is this:");
keeps("no zero bytes: the database refuses them", "a\0b", "ab");
assert.equal(newPart("x".repeat(50_000), me).length, 20_000);
assert.equal(plain('<html><head><style>p{color:red}</style></head><body><p>Hi &amp; hello&nbsp;&#1571;</p><div>two<br>three</div><script>alert(1)</script><div class="gmail_quote">On ... wrote<blockquote>old</blockquote></div></body></html>'), "Hi & hello أ\ntwo\nthree");
{ const t = Date.now(); newPart(("a".repeat(70) + "\n").repeat(20_000), me); plain("<".repeat(200_000)); plain("<!--".repeat(50_000)); plain("<style>".repeat(40_000)); plain("<b> ".repeat(75_000)); plain("&a".repeat(150_000)); newPart("-".repeat(300_000), me); newPart(">".repeat(300_000), me); newPart(" ".repeat(300_000) + "x", me); newPart("\n".repeat(300_000) + ">", me); assert.ok(Date.now() - t < 1000, "a strange email does not hold the server: " + (Date.now() - t)) }
console.log("answer: all checks passed");
