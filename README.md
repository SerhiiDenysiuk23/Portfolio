# Portfolio & CV

Personal portfolio site and printable CV, built with Next.js (App Router), TypeScript and SCSS.

## Routes

| Route | Description |
| ----- | ----------- |
| `/`   | Portfolio: about, skills, projects, contacts |
| `/cv` | One-page CV, styled for printing / saving as PDF |

The two pages use separate root layouts (`src/app/(portfolio)` and `src/app/(cv)`), so each loads only its own global stylesheet.

## Development

Requires Node.js 20.9+ (an LTS release, 22 or 24, is recommended) and MongoDB.

```bash
npm install
cp .env.example .env.local   # set MONGODB_URI
npm run seed                 # fill an empty database with the initial content
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm run lint`, `npm run seed -- --reset` (wipes projects and profile, then re-seeds).

`next build` prerenders the pages from the database, so `MONGODB_URI` must be reachable at build time.

## Data

MongoDB via Mongoose, all reads go through `src/lib/data.ts`.

| Collection | Contents |
| ---------- | -------- |
| `projects` | One document per project: dates, links, stack, `showInCv`, `published` |
| `profiles` | A single document: name, summary, contacts, skill lists, education, languages |

Projects are sorted by `startDate` (newest first); undated projects go last. A project without `endDate` is shown as "present".

Pages are static and regenerated from the database at most once an hour.

The initial content lives in `scripts/seed-data/` and `scripts/seed.ts`.
