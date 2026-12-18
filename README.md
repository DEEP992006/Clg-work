# Clg-work

# PlacePath

Campus placement platform — Turborepo monorepo.

## Stack

- **apps/web** — Next.js (App Router) frontend
- **apps/express** — Express + TypeScript modular monolith API
- **packages/shared** — Zod schemas + types shared by web and api
- **Data** — PostgreSQL (Neon in prod, Docker locally) + Drizzle ORM
- **Jobs** — Inngest · **Storage** — ImageKit · **Email** — Resend

Full build spec: `placepath-build-spec.md` (goals workspace).

## Run locally

```bash
pnpm install
cp .env.example .env        # fill in values
docker compose up -d        # local Postgres on :5432
pnpm dev                    # web on :3000, api on :8080
```

## Useful commands

```bash
pnpm build        # turbo build (shared -> api + web)
pnpm typecheck    # all packages
pnpm test         # api tests (Vitest)
pnpm lint         # ESLint
curl localhost:8080/health
```
