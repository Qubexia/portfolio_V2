# BLACKCODE — Portfolio

Studio website for **BLACKCODE**, in an ink-on-paper style: a brush-painted enso, dry-brush section edges, and a sheet of ink that slides between the home page and each case study.

The site is a [Next.js](https://nextjs.org) app (App Router).

## Pages

- `/` — home: hero, services, work (six plates, then an index), method, team, stack, testimonials, contact.
- `/work/[slug]` — case study: brief, features, screens, results, client quote, next project.

## Repository layout

| Folder | What | Deploys as |
|---|---|---|
| `/` | The website (Next.js) | Node server (`npm run build && npm start`) |
| `backend/` | Content API (NestJS, Prisma, PostgreSQL), Swagger at `/docs` | Node server + PostgreSQL + a persistent `uploads/` folder |
| `dashboard/` | Admin dashboard (React, Vite) | Static files from `dashboard/dist` |

## Editing content

Content lives in the database and is edited in the dashboard: brand, contact, stats, founders, services, method, stack, testimonials, socials, and every project (draft or published, order, screenshots).
After each save the API calls the website's `/api/revalidate`, so the next visit shows the change.

[`lib/content.ts`](lib/content.ts) is the bundled fallback the site uses when `API_URL` is empty or the API cannot be reached, and [`backend/prisma/seed.json`](backend/prisma/seed.json) is the same content used to fill a new database.
Headings and labels written in the page components stay in code.

Shared visuals live in `lib/ink.js` (brush engine, thumbnails, transitions), `lib/home.js`, and `lib/case.js`.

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
npm run db:seed             # current site content + the first admin (skips what exists)
npm run build && npm start  # http://localhost:4000/api, Swagger on http://localhost:4000/docs
npm run smoke               # optional: end-to-end check of every endpoint against the running API
```

```bash
cd dashboard
cp .env.example .env        # VITE_API_URL, VITE_SITE_URL
npm install
npm run dev                 # http://localhost:5173
```

Then point the website at the API: copy `.env.example` to `.env.local` in the root and set `API_URL` and the same `REVALIDATE_SECRET` as the backend.

## Deploying

- **API**: run `npm ci && npm run build && npx prisma migrate deploy && npm start` behind nginx with HTTPS. Set `HOST=127.0.0.1`, `CORS_ORIGINS` to the dashboard and website origins, `SITE_URL` to the website. Keep `UPLOAD_DIR` on a disk that survives redeploys, and back it up with the database.
- **Dashboard**: build with `VITE_API_URL` and `VITE_SITE_URL` set, then serve `dashboard/dist` as static files. Its routes are hash-based, so no rewrite rules are needed.
- **Website**: set `API_URL` and `REVALIDATE_SECRET` before `npm run build`. Uploaded images are served through the website's own `/uploads`, so the API may be plain HTTP. If the API is down during a build or refresh, the site keeps its last good content (or the bundled fallback).

