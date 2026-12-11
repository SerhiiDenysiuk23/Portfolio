# Portfolio & CV

Personal portfolio site and printable CV, built with Next.js (App Router), TypeScript and SCSS.

## Routes

| Route | Description |
| ----- | ----------- |
| `/`   | Portfolio: intro, experience, projects (featured first), skills, contact; light/dark follows the OS |
| `/cv` | One-page CV, styled for printing / saving as PDF |
| `/cv/print` | Same CV including the phone number; the portfolio's CV link prints it as PDF (not indexed) |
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
| `projects` | One document per project: dates, links, stack, `published`, `featured` (large card on the portfolio), `kind` (client / study / volunteer / test, labels and groups the cards), `showInCv` / `cvCompact` |
| `experiences` | Jobs for the CV and the portfolio: company, role, dates, description, achievement bullets (`**Lead-in:** text`) |
| `profiles` | A single document: name, intro (`about`), CV summary, contacts, skill groups (shared by the CV and the portfolio), education, languages |
| `stat_events` | Visit statistics: page views, CV downloads, contact and project-link clicks (see below); deleted after 365 days |

Projects are sorted by `startDate` (newest first); undated projects go last. A project without `endDate` is shown as "present".

Pages are static and regenerated from the database at most once an hour.

The initial content lives in `scripts/seed-data/` and `scripts/seed.ts`.

## Admin

`/admin` is protected with Auth.js (GitHub OAuth). Only the GitHub account whose numeric id equals `ADMIN_GITHUB_ID` can sign in; sessions are encrypted JWT cookies, so no user data is stored in the database. See `.env.example` for the required variables.

Every admin page and server action must call `requireAdmin()` from `src/lib/auth-guard.ts`.

From the admin you can create, edit, hide and delete projects (with screenshot upload) and experience entries, and edit the profile (texts, contacts, skills, education, languages). Every save regenerates `/` and `/cv` immediately.

Uploaded screenshots are served from `/uploads/<key>`. They are stored in Netlify Blobs when running on Netlify, and in `.data/uploads/` (gitignored) locally; force either with `UPLOADS_STORAGE=netlify|local`.

### Visit statistics

`/admin/stats` shows page views per day, visitors, where they came from, countries, devices, CV downloads (by button) and clicks on contacts and project links, plus the latest events. The public pages send small beacons to `POST /api/stats` (`src/components/StatsTracker.tsx`, `src/lib/stats/client.ts`).

Privacy: no cookies and no third-party scripts. IP addresses are not stored; the visitor id is a hash of IP + user agent + the current date + `AUTH_SECRET`, so it only tells visitors apart within one day. Bots, requests from other origins and your own visits while signed in to the admin are ignored. A TTL index deletes events after 365 days. Country comes from Netlify's geo headers, so it is "Unknown" locally.

## Deployment (Netlify)

Netlify builds the site with its Next.js adapter (`netlify.toml`, Node version from `.nvmrc`). Set these environment variables in the Netlify UI for all scopes (builds need the database to prerender pages):

| Variable | Value |
| -------- | ----- |
| `MONGODB_URI` | MongoDB Atlas connection string (Atlas network access must allow `0.0.0.0/0`, Netlify has no static IPs) |
| `AUTH_SECRET` | A new random secret, not the local one |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | GitHub OAuth App with redirect URI `https://<site>/api/auth/callback/github` |
| `ADMIN_GITHUB_ID` | Numeric GitHub id of the admin |
| `UPLOADS_STORAGE` | `netlify` |

Seed an empty production database once from your machine (PowerShell):

```powershell
$env:MONGODB_URI = "<atlas connection string>"; npm run seed; Remove-Item Env:MONGODB_URI
```
