# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## IMPORTANT: Read `/docs` before writing code

**ALWAYS read the relevant file(s) in the `/docs` directory BEFORE generating or modifying any code.** This applies to every code change, however small.

1. List `/docs` to see which files exist (do not rely on memory; files get added over time).
2. Read every file relevant to the task, e.g. `docs/ui.md` for any UI work.
3. Follow those docs. If they conflict with existing code or general conventions, the docs win; point out the conflict.

This is in addition to the Next.js guides in `node_modules/next/dist/docs/` described below.

Before implementation reffer:

-/docs/ui.md
-/docs/data-fetching.md

## Status

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` / `npm run start` — production build / serve
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, uses `eslint-config-next`)
- No test runner is configured.

## Stack and conventions

- Next.js 16 (App Router, `app/` directory), React 19, TypeScript, Tailwind CSS v4 (via `@tailwindcss/turbopack`; styles are in `app/globals.css` with `@import "tailwindcss"` and an `@theme inline` block, not a `tailwind.config`).
- Path alias: `@/*` maps to `src/`.
- **This Next.js version has breaking changes from older releases.** `AGENTS.md` requires reading the relevant guide in `node_modules/next/dist/docs/` (`app/`, `pages/`, `architecture/`, etc.) before writing Next.js code, and heeding deprecation notices.
- `AGENTS.md` also describes a Next.js feedback-reporting pass (`npx --no-install next internal agent-feedback-instructions`). `next dev` regenerates that file, so keep it rather than deleting it.

## Database

- Drizzle ORM (v1 RC) + Neon Postgres via `drizzle-orm/postgres/neon-http`. Client: `src/db/index.ts`; tables: `src/db/schema.ts`; relations (`defineRelations`): `src/db/relations.ts`; seed: `src/db/seed.ts`. Migrations are generated into `drizzle/`.
- Tables: `muscle_groups` → `exercises` (named catalog; `user_id` NULL = global) ; `workouts` → `workout_exercises` → `sets`. Weights are stored in kg (`sets.weight_kg`); the UI converts to lbs. There are no notes columns.
- Users live in Clerk; `user_id` columns hold the Clerk user id. **Every query on user data must filter by `user_id`.**
- "Last time" lookups for progressive overload are in `src/data/previous-performance.ts`.
- Scripts: `npm run db:generate`, `db:migrate`, `db:seed`, `db:studio`.
