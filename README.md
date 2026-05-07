# ASI Assignment MVP

Apple-inspired e-commerce MVP built with Next.js 16, Supabase, and Drizzle.

## Stack
- Next.js 16 (App Router, TypeScript)
- Drizzle ORM + Supabase Postgres
- Supabase OAuth (Google)
- Tailwind v4 base + custom CSS design system
- Vitest for shape contract tests

## Product API Contract (strict)
All product responses preserve exact shape:

```json
{
  "itemname": "Honda Civic",
  "category": "Cars",
  "image": "https://...",
  "itemprops": [{ "label": "Hybrid", "value": "Available" }]
}
```

No extra keys are returned inside product objects.

## Setup
1. Install dependencies:
```bash
npm install
```
2. Configure env:
```bash
cp .env.example .env.local
```
3. Add values:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `DATABASE_URL` (Supabase Postgres connection string)

## Database
Generate migration and migrate:
```bash
npm run db:generate
npm run db:migrate
```

Seed from `dataset-example.json`:
```bash
npm run db:seed
```

## Run
```bash
npm run dev
```

## Tests
```bash
npm run test
```

## Notes for submission write-up
Include:
- Time taken
- AI usage details
- Tech stack used
- Deployed link + repo link

## Auth behavior
- Catalog/detail: public
- Persisted cart API: authenticated user only (Bearer token via Supabase session)
- Checkout: simulation-only (no payment)
