import { Injectable, Logger } from "@nestjs/common";

/** Tells the website its content changed. Fire and forget: a failed ping only delays the update until the site's hourly refresh. */
@Injectable()
export class RevalidateService {
  private log = new Logger("Revalidate");
  ping() {
    const site = process.env.SITE_URL, secret = process.env.REVALIDATE_SECRET;
    if (!site || !secret) return;
    fetch(site.replace(/\/$/, "") + "/api/revalidate", { method: "POST", headers: { "x-revalidate-secret": secret } })
      .then((r) => { if (!r.ok) this.log.warn("Site answered " + r.status); })
      .catch((e) => this.log.warn("Site unreachable: " + e.message));
  }
}
