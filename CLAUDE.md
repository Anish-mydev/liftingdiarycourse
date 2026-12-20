# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Freshly scaffolded `create-next-app` project (a lifting diary course project). It has no database, API routes, or tests yet. The only source files are `app/layout.tsx`, `app/page.tsx` and `app/globals.css`.

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` / `npm run start` — production build / serve
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, uses `eslint-config-next`)
- No test runner is configured.

## Stack and conventions

- Next.js 16 (App Router, `app/` directory), React 19, TypeScript, Tailwind CSS v4 (via `@tailwindcss/turbopack`; styles are in `app/globals.css` with `@import "tailwindcss"` and an `@theme inline` block, not a `tailwind.config`).
- Path alias: `@/*` maps to the repository root (not `src/`).
- **This Next.js version has breaking changes from older releases.** `AGENTS.md` requires reading the relevant guide in `node_modules/next/dist/docs/` (`app/`, `pages/`, `architecture/`, etc.) before writing Next.js code, and heeding deprecation notices.
- `AGENTS.md` also describes a Next.js feedback-reporting pass (`npx --no-install next internal agent-feedback-instructions`). `next dev` regenerates that file, so keep it rather than deleting it.
