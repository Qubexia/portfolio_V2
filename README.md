# BLACKCODE — Portfolio V2

Studio website for **BLACKCODE**, in an "ink on paper" style: brush-painted enso logo, ink-bloom section reveals, and ink page transitions between the home page and each project's case study.

## Pages

- `index.html` — home: hero, services, work (filterable), method, team, stack, testimonials, contact.
- `project.html?p=<slug>` — case study for one project: brief, features, screens, results, client quote, next project.

## Editing content

All text lives in [`assets/data.js`](assets/data.js): brand, founders, services, stats, and the projects with their case-study fields (`challenge`, `solution`, `features`, `results`, `quote`, `links`). Edit that file and both pages update.

Shared visuals live in `assets/ink.js` (brush engine, thumbnails, transitions) and `assets/ink.css`.

## Running locally

It is plain HTML, CSS and JS with no build step. Serve the folder with any static server, for example:

```bash
python -m http.server 5510
```

Then open http://localhost:5510.
