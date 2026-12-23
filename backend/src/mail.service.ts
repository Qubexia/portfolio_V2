import { Injectable, Logger } from "@nestjs/common";
import { isEmail } from "class-validator";
import { createTransport } from "nodemailer";

/** Why a reply was not sent. "unsure": the connection was lost after the message was handed over, so it may have arrived. */
export type Why = "off" | "address" | "auth" | "connect" | "refused" | "unsure";
export class MailError extends Error {
  constructor(public why: Why, public tried = true) { super("Not sent: " + why) }
}

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** The first letter decides the direction, as in the dashboard's text box. */
const rtl = (t: string) => /[\u0590-\u08ff]/.test(t.match(/\p{L}/u)?.[0] ?? "");
const TAGLINE = "Software studio · Cairo · Riyadh · Remote";

function signature(mail: string) {
  const site = process.env.SITE_URL?.replace(/\/$/, ""), sans = "font-family:Arial,Helvetica,sans-serif;font-size:13px;";
  const logo = site ? `<td style="padding:0 18px 0 0;vertical-align:middle"><a href="${esc(site)}"><img src="${esc(site)}/email-logo.png" width="76" height="76" alt="BLACKCODE" style="display:block;border:0"></a></td>` : "";
  const link = site ? `<br><a href="${esc(site)}" style="color:#c63a22;text-decoration:none">${esc(new URL(site).host)}</a>` : "";
  return `<table dir="ltr" cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;margin-top:28px;text-align:left"><tr>${logo}<td style="padding:2px 0 2px 18px;border-left:2px solid #c63a22;vertical-align:middle"><div style="font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:24px;letter-spacing:4px;color:#0c0b0a">BLACKCODE</div><div style="${sans}line-height:18px;color:#5c564c;padding-bottom:8px">${TAGLINE}</div><div style="${sans}line-height:20px"><a href="mailto:${esc(mail)}" style="color:#0c0b0a;text-decoration:none">${esc(mail)}</a>${link}</div></td></tr></table>`;
}

/** Sends the replies written in the dashboard from the studio's own mailbox. Off until SMTP_HOST, SMTP_USER and SMTP_PASS are set. */
@Injectable()
export class MailService {
  private log = new Logger("Mail");

  get on() { return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) }

  /** Resolves only when the mail server took the message for this address. Throws a MailError otherwise. */
  async send(m: { to: string; subject: string; text: string }) {
    if (!this.on) throw new MailError("off");
    // Visitors write this address: exactly one, so that nobody else can be added to it.
    if (!isEmail(m.to)) throw new MailError("address", false);
    const host = process.env.SMTP_HOST!, user = process.env.SMTP_USER!, port = Number(process.env.SMTP_PORT) || 465;
    const local = host === "127.0.0.1" || host === "localhost"; // a test server on the same computer has no certificate
    const server = createTransport({ host, port, secure: port === 465, requireTLS: !local, auth: { user, pass: process.env.SMTP_PASS! }, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 });
    try {
      // On its own first: a failure here surely sent nothing.
      await server.verify().catch((e) => { throw this.failed(e, e.code === "EAUTH" ? "auth" : "connect") });
      const dir = rtl(m.text) ? "rtl" : "ltr";
      const info = await server.sendMail({
        from: { name: "BLACKCODE", address: user }, to: { name: "", address: m.to }, bcc: { name: "", address: user }, subject: m.subject,
        text: `${m.text}\n\n-- \nBLACKCODE\n${user}${process.env.SITE_URL ? "\n" + process.env.SITE_URL : ""}\n`,
        html: `<div dir="${dir}" style="text-align:${dir === "rtl" ? "right" : "left"};font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.7;color:#0c0b0a">${esc(m.text).replace(/\r?\n/g, "<br>")}${signature(user)}</div>`,
      }).catch((e) => { throw this.failed(e, e.responseCode || e.code === "EAUTH" ? (e.rejected?.includes(m.to) ? "address" : "refused") : "unsure") });
      // The copy for the studio can be taken while the client's address is not.
      if (!info.accepted.some((a: string | { address: string }) => (typeof a === "string" ? a : a.address) === m.to)) throw this.failed(new Error(String(info.response)), "address");
    } finally {
      server.close();
    }
  }

  private failed(e: Error, why: Why) {
    this.log.warn(`${why}: ${e.message}`);
    return new MailError(why);
  }
}
