# Inkmori

Dark editorial manga reader built with Next.js 16, TypeScript, Stitch-derived UI work, and live source adapters for WeebCentral and MangaDex.

## Development

Install dependencies and start the app:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env.local` and update the values you need:

```bash
cp .env.example .env.local
```

Key variables:
- `DATABASE_URL` - PostgreSQL connection string for persistence
- `DATABASE_SSL` - set to `true` when your database requires SSL
- `NEXT_PUBLIC_SITE_URL` - canonical site origin for metadata

If `DATABASE_URL` is missing, Inkmori falls back to live scrape/fetch mode and skips persistence.

## Database

This repo uses Drizzle ORM with PostgreSQL.

```bash
npm run db:generate
npm run db:migrate
npm run db:studio
```

Schema lives in `src/db/schema.ts` and migrations are written to `drizzle/migrations`.

## Verification

```bash
npm run lint
npm run build
```
