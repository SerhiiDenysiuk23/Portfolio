# Portfolio & CV

Personal portfolio site and printable CV, built with Next.js (App Router), TypeScript and SCSS.

## Routes

| Route | Description |
| ----- | ----------- |
| `/`   | Portfolio: about, skills, projects, contacts |
| `/cv` | One-page CV, styled for printing / saving as PDF |
| `/admin` | Content management (GitHub sign-in, single admin) |

Each area has its own root layout (`src/app/(portfolio)`, `(cv)`, `(admin)`), so each loads only its own global stylesheet.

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

## Admin

`/admin` is protected with Auth.js (GitHub OAuth). Only the GitHub account whose numeric id equals `ADMIN_GITHUB_ID` can sign in; sessions are encrypted JWT cookies, so no user data is stored in the database. See `.env.example` for the required variables.

Every admin page and server action must call `requireAdmin()` from `src/lib/auth-guard.ts`.

From the admin you can create, edit, hide and delete projects (with screenshot upload) and edit the profile (texts, contacts, skills, education, languages). Every save regenerates `/` and `/cv` immediately.

Uploaded screenshots are served from `/uploads/<key>`. They are stored in Netlify Blobs when running on Netlify, and in `.data/uploads/` (gitignored) locally; force either with `UPLOADS_STORAGE=netlify|local`.
