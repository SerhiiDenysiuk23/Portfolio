# Portfolio & CV

Personal portfolio site and printable CV, built with Next.js (App Router), TypeScript and SCSS.

## Routes

| Route | Description |
| ----- | ----------- |
| `/`   | Portfolio: about, skills, projects, contacts |
| `/cv` | One-page CV, styled for printing / saving as PDF |

The two pages use separate root layouts (`src/app/(portfolio)` and `src/app/(cv)`), so each loads only its own global stylesheet.

## Development

Requires Node.js 20.9+ (an LTS release, 22 or 24, is recommended).

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

## Data

All content is read through `src/lib/data.ts`. For now it comes from the JSON files in `src/data/`; it will move to a database with an admin panel.
