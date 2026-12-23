import { Injectable, Logger } from "@nestjs/common";
import { isEmail } from "class-validator";
import { createTransport } from "nodemailer";
import { letter } from "./letter";

/** Why a reply was not sent. "unsure": the connection was lost after the message was handed over, so it may have arrived. */
export type Why = "off" | "address" | "auth" | "connect" | "refused" | "unsure";
export class MailError extends Error {
  constructor(public why: Why, public tried = true) { super("Not sent: " + why) }
}

/** Sends the replies written in the dashboard from the studio's own mailbox. Off until SMTP_HOST, SMTP_USER and SMTP_PASS are set. */
@Injectable()
export class MailService {
  private log = new Logger("Mail");

  get on() { return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) }

  /** Resolves only when the mail server took the message for this address. Throws a MailError otherwise. */
  async send(m: { to: string; subject: string; text: string; messageId: string; references: string[] }) {
    if (!this.on) throw new MailError("off");
    // Visitors write this address: exactly one, so that nobody else can be added to it.
    if (!isEmail(m.to)) throw new MailError("address", false);
    const host = process.env.SMTP_HOST!, user = process.env.SMTP_USER!, port = Number(process.env.SMTP_PORT) || 465;
    const local = host === "127.0.0.1" || host === "localhost"; // a test server on the same computer has no certificate
    const server = createTransport({ host, port, secure: port === 465, requireTLS: !local, auth: { user, pass: process.env.SMTP_PASS! }, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 });
    // Which of the two addresses was refused. Not compared with the client's: it comes back written another way, such as in small letters.
    const lost = (x: { rejected?: (string | { address: string })[] }) => { const no = (x.rejected ?? []).map((a) => (typeof a === "string" ? a : a.address).toLowerCase()); return no.length > 0 && !no.includes(user.toLowerCase()) };
    try {
      // On its own first: a failure here surely sent nothing.
      await server.verify().catch((e) => { throw this.failed(e, e.code === "EAUTH" ? "auth" : "connect") });
      const info = await server.sendMail({
        from: { name: "BLACKCODE", address: user }, to: { name: "", address: m.to }, bcc: { name: "", address: user }, subject: m.subject, messageId: m.messageId, ...(m.references.length && { inReplyTo: m.references.at(-1), references: m.references }), ...letter(m.text, user, process.env.SITE_URL),
      }).catch((e) => { throw this.failed(e, e.responseCode || e.code === "EAUTH" ? (lost(e) ? "address" : "refused") : "unsure") });
      // The copy for the studio can be taken while the client's address is not.
      if (lost(info)) throw this.failed(new Error(String(info.response)), "address");
    } finally {
      server.close();
    }
  }

  private failed(e: Error, why: Why) {
    this.log.warn(`${why}: ${e.message}`);
    return new MailError(why);
  }
}
