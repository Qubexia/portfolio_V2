# BLACKCODE — Portfolio

Studio website for **BLACKCODE**, in English and Arabic: calm grounds, large type, and scenes that move with the scroll.

The site is a [Next.js](https://nextjs.org) app (App Router).

## Pages

- `/` — home: the opening scene with real screens, why us, every project on a timeline, services, how we work, where to start, reviews, questions, and the project request.
- `/projects` — every project, filtered by field.
- `/work/[slug]` — one project.
- `/services/[slug]` — one service.

The language switch keeps the same address. A first visit opens in the browser's language.

## Repository layout

| Folder | What | Deploys as |
|---|---|---|
| `/` | The website (Next.js) | Node server (`npm run build && npm start`) |
| `backend/` | API for the content and the inbox (NestJS, Prisma, PostgreSQL), Swagger at `/docs` | Node server + PostgreSQL + a persistent `uploads/` folder |
| `dashboard/` | Arabic admin dashboard (plain JavaScript, Vite) | Static files from `dashboard/dist` |

## Editing content

The original content, in English and Arabic, is in [`lib/site/data`](lib/site/data) and in the templates. The dashboard never copies it: it keeps an **overlay**, only what was changed.

- Every text has a key, written in the templates as `data-k="t.top.1"`. The dashboard knows them from [`dashboard/src/base.json`](dashboard/src/base.json); a text added to the design needs its key in both places.
- Besides texts, the overlay moves and hides sections, adds and hides projects and questions, replaces pictures, and sets colours, links, the search title and the assistant. [`lib/site/overlay.ts`](lib/site/overlay.ts) describes it and [`lib/site/data.ts`](lib/site/data.ts) applies it.
- Changes are saved to a draft as you type. **Publish** makes the draft live, keeps a version to go back to, and asks the website to refresh.
- The page beside the forms is the website itself (`/preview`) with the draft over it. The two talk with `postMessage`, each to the other's exact address.

## Requests

With `API_URL` set, the form and the assistant send requests to the dashboard's inbox, and the questions the assistant could not answer go to its page. They pass through the website's server (`/api/lead`, `/api/miss`), which adds the visitor's address so the API can limit each visitor. Without `API_URL` the form opens an email.

### Visits

The site counts its own visits (`lib/site/engine/count.js` → `/api/count` → `backend/src/visits.service.ts`) and the dashboard shows them under "الزيارات": visitors, pages, projects, where they came from and what they did. There are no cookies and no outside service. A visitor is a hash made with a random word that changes every day, so the same person on another day counts again. Rows are deleted after 13 months.

- A browser that opened the dashboard is not counted, nor are known robots.
- Whatever is added to the count goes on the privacy page first (`components/privacy.tsx`).
- `npm run test:visits` in `backend/` checks it, on an empty database only.

### Client reviews

Send past clients the link `/review` (it stays out of search). What they write waits in the dashboard under "آراء العملاء" and is on the website only after someone approves it there. The section is not on the page while there is no approved review.

- What a client wrote in the form cannot be edited, only published, hidden or deleted. Their email or phone never leaves the dashboard.
- Reviews copied from Mostaql are added by hand in the same place, word for word, and need the address of the original. The website links to it.
- The website shows the newest 12.

Replies written in the inbox go out by email from the studio's own mailbox (`SMTP_*` in `backend/.env`), with a copy to it, and each one stays under its request. A reply counts as sent only when the mail server takes it. When the connection drops at the very end it is marked as unsure, and nothing is sent twice by itself. Without `SMTP_HOST` the button opens the mail app, and phone numbers always open WhatsApp.

The client's answers are read from the same mailbox over IMAP and appear in the conversation. An answer belongs to a request when it replies to one of our messages or comes from the client's address; nothing else in the mailbox is kept or shown. The mailbox is opened read-only, so nothing in it is moved, deleted or marked as read. Attachments appear by name and stay in the mailbox, and what lands in its spam folder is not read. `IMAP_HOST=off` switches this off.

The assistant answers from the site's content with its own rules. With `ANTHROPIC_API_KEY` it also answers free questions through Claude (`app/api/assistant`, model `claude-opus-5-6`), using only what the site says. It is limited to 8 questions a minute for a visitor and `ASSISTANT_DAILY` a day for each server process, it falls back to the rules on any failure, and the dashboard can switch it off. The model needs 30-day data retention on the Anthropic account.

## Code

- `lib/site/*.ts` — the markup of each page, used on the server for the first page and in the browser for the rest.
- `lib/site/engine` — what runs in the browser: `pages.js` (moving between pages), `scroll.js` and `reveal.js` (motion), `skyline.js` (the timeline), `wall.js` (the projects page), `form.js`, `reviews.js`, `nav.js`, `lang.js`, `bot.js` (assistant), `preview.js` (the page inside the dashboard).
- Both languages are in the page, as `.e` and `.a` spans written by `bilingual()` in `overlay.ts`; the style sheet shows one of them.
- A scene is a tall `.sc` section with a `.pin` that stays on screen. Its parts are `.m` elements with a keyframe name and the stretch of the scroll it plays over: `--k`, `--s` and `--e`. Browsers with scroll timelines run them in CSS (`html.tl`); in the others `scroll.js` drives the same keyframes (`html.nt`). With reduced motion, or the motion switch in the dashboard, everything stands still and readable.
- Languages and search: English is at `/…` (`app/(en)`), Arabic at `/ar/…` (`app/(ar)/ar`), and each page's HTML holds one language. `lib/pages.tsx` makes both, `lib/site/titles.ts` the titles, `lib/seo.ts` the descriptions and language links, `lib/ld.ts` the structured data. `/llms.txt` and `/sitemap.xml` are made from the same content.
- `app/site.css` — all styles. `public/img` — the logo and the original projects' pictures. Pictures are resized by `/_next/image`, uploads included.

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm run build
npm start
```

### API and dashboard

Needs PostgreSQL 14+.

```bash
cd backend
cp .env.example .env        # fill DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, REVALIDATE_SECRET
npm install
npx prisma migrate deploy   # create the tables
npm run db:seed             # the first admin, and the content of the old dashboard when there is some
npm run build && npm start  # http://localhost:4000/api, Swagger on http://localhost:4000/docs
npm run smoke               # optional: end-to-end check of every endpoint against the running API. Not on a live database
npm run test:mail           # optional: sending replies, against a fake mail server. How to run it is at the top of the file
npm run test:answer         # optional: what is kept of a client's email
npm run test:inbox          # optional: reading the answers, against fake mail servers. How to run it is at the top of the file
```

```bash
cd dashboard
cp .env.example .env        # VITE_API_URL, VITE_SITE_URL
npm install
npm run dev                 # http://localhost:5173
```

Then point the website at the API: copy `.env.example` to `.env.local` in the root and set `API_URL`, the same `REVALIDATE_SECRET` as the backend, and `DASHBOARD_URL`. For Claude in the assistant: set `ANTHROPIC_API_KEY`.

## Deploying

**From the version before this one:** back up the database first. `npx prisma migrate deploy` moves the old content into one row and drops its tables, and `npm run db:seed` turns what had been edited there into an overlay and publishes it. Fields the design has no place for (founders, testimonials, stack, tagline) stay in that row, `old-content` in the table `Doc`. The old dashboard was English only, so an edited sentence keeps its original Arabic until you change it.

- **API**: run `npm ci && npm run build && npx prisma migrate deploy && npm run db:seed && npm start` behind nginx with HTTPS: requests carry the contact details of visitors. Set `HOST=127.0.0.1`, `CORS_ORIGINS` to the dashboard and website origins, `SITE_URL` to the website. Keep `UPLOAD_DIR` on a disk that survives redeploys, and back it up with the database.
- **Dashboard**: build with `VITE_API_URL` and `VITE_SITE_URL` set, then serve `dashboard/dist` as static files. Its routes are hash-based, so no rewrite rules are needed.
- **Website**: set `API_URL`, `REVALIDATE_SECRET` and `DASHBOARD_URL` before `npm run build`, and build again after changing them or the Claude key. Uploaded images are served through the website's own `/uploads`. If the API is down during a refresh the pages stay as they are; during a build the site starts with the original content and picks the published one within an hour, or at the next publish. Behind a proxy, let it write the visitor's address at the end of `X-Forwarded-For`.

## Social inbox

The Nest API hosts inbound callbacks. Its process must be running independently of browser sessions. No local scheduler is required for channels with a live subscription. Build with npm run build and run node test/social.mjs for synthetic, offline delivery tests. No database migration is required. Run tests without production credentials.

- Private admin status is GET /api/social/status. A configured channel has local keys only. Check the last receipt after a real, consented test message before disabling fallback collection. No API credentials are returned by this endpoint.
- Meta uses GET and POST /api/social/meta. Provision META_APP_SECRET and a random META_VERIFY_TOKEN in the service environment. Keep callback query strings out of proxy/access logs. Set META_PAGE_ID to the actual Graph Page ID and META_IG_ID to the professional account ID returned by the authorized app. Never substitute a business portfolio or ad account ID. Subscribe the app and the authorized assets to messages and page feed or Instagram comments. Verify both channel receipts separately. Ignore echoes and non-matching assets.
- LinkedIn uses GET and POST /api/social/linkedin. Provision LINKEDIN_CLIENT_SECRET for the verified BLACKCODE Inbox application and subscribe organization 147152738 after obtaining the appropriate Community Management tier and member authorization. This receives public comment notifications only. A notification containing only identifiers links to a post reference in the team notes. It is not access to private messages. Maintain the member authorization and monitor subscription expiry.
- TikTok remains unavailable until an authorized Business Messaging integration is provisioned and its delivery contract is confirmed. Do not use advertising or publishing permissions as a substitute.

Keep values outside source control, restrict service environment files to the service user and administrators and restart the API upon rotation. Never paste secrets into chat or screenshots. Confirm data retention and provide privacy disclosures for customer support before accepting real traffic. The service does not send messages. Event IDs are deduplicated while the conversation exists. Deleting a lead also deletes its event history.
