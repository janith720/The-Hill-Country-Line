# CLAUDE.md

**Udarata: The Hill Country Line** (උඩරට දුම්රිය මග) is an interactive, scroll-driven 3D train ride through Sri
Lanka's hill country, Nanu Oya to Badulla, with station pages, a map, the engineering story, trip planning, a souvenir
ticket and an about page. Next.js 16.5 (App Router, Cache Components, Turbopack), React 19.3, TypeScript 6.0,
Tailwind CSS 4, three.js with React Three Fiber.

- **Brief:** `PROMPT.md` is the source of truth. Re-read the relevant sections before each stage.
- **Log:** `PROGRESS.md` records what is done, decisions and next steps. Update it after each stage.
- **Next.js:** read `AGENTS.md` first. The docs in `node_modules/next/dist/docs/` beat memory.

## Commands

```bash
npm run typecheck   # next typegen && tsc --noEmit
npm run lint        # eslint .
npm run test        # vitest run (unit tests, src/**/*.test.ts)
npm run build       # next build
npm run test:e2e    # playwright test (1440x900 and 390x844; builds and starts the app)
```

All of typecheck, lint, test and build must pass before a stage is done. `npm audit --omit=dev` must be clean.

## Rules

- **No commits, pushes or deploys.** Do not create files outside this folder.
- **No extra dependencies** beyond the stack in `PROMPT.md` §2. Never use `--force` or `--legacy-peer-deps`.
- **Facts must be sourced.** Every claim has a `kind` (`fact`, `disputed`, `legend`) and source ids from
  `src/data/sources.ts`. Never invent people, quotes, dates, timetables, fares or temperatures. Use the §4 figures as
  written; altitude and distance on screen come from `src/data/line.ts`, never from scene coordinates.
- Stations are data (`src/data/`), never hard-coded in components.
- **§19 pitfalls:**
  - No opaque `<body>` background; the base colour is on `<html>` (the canvas sits at a negative z-index).
  - No React state updates per scroll frame; keep progress in refs or motion values and write to the DOM.
  - Never call `getPointAt` in a loop; use the lookup table in `src/lib/track.ts`.
  - Track frames use a fixed up vector, never Frenet frames.
  - The first rendered frame must already be correct (hidden tabs barely run rAF).
  - `localStorage`, `Date` and language belong after mount; the only exception is the theme script in `<head>`.
  - In GLSL, `#include <...>` must be alone on its line.
  - Use `svh`/`dvh`, never `100vh`.
  - No allocation inside frame loops; dispose everything on unmount.
