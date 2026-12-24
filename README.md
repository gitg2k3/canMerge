# CanMerge website

Marketing site, eligibility check and calculators for CanMerge Immigration. Next.js 16 (App Router), Tailwind v4, Payload CMS and Postgres.

## Run it locally

Needs Node 24 and Docker.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:up                # Postgres on port 5433
npm run seed                 # loads lib/data/fixtures into the CMS
npm run dev                  # http://localhost:3000, CMS at /admin
```

Without a database the public pages still work from the fixtures, but the forms and the CMS don't.

## Checks

| Command | What it does |
|---|---|
| `npm run typecheck`, `npm run lint` | Types and lint |
| `npm test` | Unit tests |
| `npm run check:content` | Banned phrases, and pages waiting for RCIC review |
| `npm run e2e` | Builds for production and runs the browser tests (needs the seeded database) |
| `npm run test:integration` | Lead API tests (needs the seeded database and a running app) |

## Before launch

Sample content is marked "Sample" on the site and `TODO(CanMerge)` in the code. Replace it before going live.

- [CanMerge-Website-Dev-Spec.md](CanMerge-Website-Dev-Spec.md): the spec
- [FRONTEND-TASKS.md](FRONTEND-TASKS.md) and [BACKEND-TASKS.md](BACKEND-TASKS.md): what's done and what's open
