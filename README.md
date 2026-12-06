# BLACKCODE — Portfolio

Studio website for **BLACKCODE**, in an ink-on-paper style: a brush-painted enso, ink-bloom section reveals, and ink transitions between the home page and each case study.

The site is a [Next.js](https://nextjs.org) app (App Router).

## Pages

- `/` — home: hero, services, work (filterable), method, team, stack, testimonials, contact.
- `/work/[slug]` — case study: brief, features, screens, results, client quote, next project.

## Editing content

All text lives in [`lib/content.ts`](lib/content.ts): brand, founders, services, stats, and the projects with their case-study fields (`challenge`, `solution`, `features`, `results`, `quote`, `links`). Edit that file and both pages update.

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
