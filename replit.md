# Aevox OS

A browser-based desktop operating system that replicates a premium macOS experience: translucent menu bar, floating dock, draggable windows with traffic-light controls, and a suite of genuinely working apps (no mock data).

## Apps

- **Finder** / **Terminal** — share one real, backend-persisted virtual filesystem (create/rename/delete folders & files, edit text, shell commands like `ls`/`cd`/`mkdir`/`cat`/`echo >`).
- **Notes** — backend-persisted notes with autosave.
- **Calendar** — backend-persisted events with a month-grid view.
- **Settings** — wallpaper/theme/accent color, persisted and applied live.
- **Calculator** — pure client-side logic.
- **Web Browser** — real iframe browser; DuckDuckGo HTML-lite search by default, direct URL navigation, "open in new tab" fallback for sites that block framing (e.g. Google, most bank sites).
- **YouTube** — plays any real YouTube video via the official embed; a curated shelf resolves live titles/thumbnails via the YouTube oEmbed API (proxied server-side).
- **Weather** — live current conditions + forecast from Open-Meteo (proxied server-side).
- **Music** — live internet radio search & streaming via Radio Browser API (proxied server-side).
- **Photos** — user's own photos, stored client-side in IndexedDB (no backend/auth needed).

Not included yet: **Mail** (needs the user's own account + OAuth — deliberately excluded to avoid faking it) and free-text YouTube search (needs a YouTube Data API key — the current YouTube app works fully via URL/ID + oEmbed, just not full-text search).

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/aevox-os run dev` — run the desktop OS frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Frontend: React + Vite, TanStack Query, Radix UI, Tailwind, framer-motion, lucide-react

## User preferences

- No emojis in the UI — use `lucide-react` icons for all iconography.
- Never ship mock/placeholder data — every app must be genuinely functional end to end.
