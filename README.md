# Udarata: The Hill Country Line

**උඩරට දුම්රිය මග.** An interactive, scroll-driven 3D train ride through Sri Lanka's hill country, from Nanu Oya to
Badulla. It has a page for each of the five stops, a route map, the engineering story, trip planning with the line's
status, a souvenir ticket and an about page. Every fact on the site has a source.

An independent project, not affiliated with Sri Lanka Railways. No licence has been chosen yet.

Built with Next.js 16.5 (App Router, Cache Components, Turbopack), React 19.3, TypeScript 6.0, Tailwind CSS 4 and
three.js with React Three Fiber. The brief is `PROMPT.md`, the progress log is `PROGRESS.md`, and the writing rules are
in `docs/content-style.md`.

## Quick start

```bash
nvm use      # Node 22 (.nvmrc); Node 20.9 or later works
npm ci
npm run dev  # http://localhost:3000
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run build:pages` | Static export for GitHub Pages, into `out/` (see below) |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm run lint` | ESLint (`eslint .`) |
| `npm run test` | Unit tests (Vitest, `src/**/*.test.ts`) |
| `npm run test:e2e` | Playwright at 1440 × 900 and 390 × 844; builds and starts the app |

For end-to-end tests against a server that is already running, set `PW_BASE_URL` (for example
`PW_BASE_URL=http://localhost:3100`). If Playwright's own Chromium is not installed, add `PW_CHANNEL=chrome` to use
the installed Google Chrome. `npm audit --omit=dev` should report no vulnerabilities.

## Folders

```text
src/
  app/            routes: / (the ride), /station/[slug], /map, /how-it-was-built, /plan, /ticket, /about
  components/     page parts (ride/, station/, map/, built/, plan/, ticket/) and the header and footer
  data/           all content: line.ts, stations/, ride.ts, built.ts, plan.ts, lineStatus.ts, about.ts,
                  sources.ts, site.ts, ui.ts (interface strings)
  lib/            logic: track lookup, pacing, stamps, time, i18n, the ticket drawing (ticketDraw.ts)
  three/          the 3D scenes: ride world, cameras.ts, the map and the How It Was Built models
e2e/              Playwright tests
docs/             research.md (facts and sources), content-style.md
```

## How to

### Update the line status

Edit `src/data/lineStatus.ts`:

1. Set `checkedOn` to the day you checked (`YYYY-MM-DD`). The page shows "Last checked" with this date, and visitors
   see a warning to call 1971 when it is more than 14 days old.
2. Update `sections`: each `{ from, to, state }` with `state` set to `'running'`, `'closed'` or `'limited'`. Station
   names must match `src/data/line.ts`.
3. Rewrite `note` in English and Sinhala. Say plainly when a date is only a target.
4. List the sources by id in `statusSources`. Add any new source to `src/data/sources.ts` first (title and URL), and
   to a group in `sourceGroups` in `src/data/about.ts` and to `CREDITS.md`.

Never call the status "live". Prefer official notices and national newspapers.

### Add a photo

1. Put the file in `public/photos/` (create the folder the first time).
2. Add an entry to that station's `photos: []` in `src/data/stations/<slug>.ts`:

   ```ts
   {
     src: '/photos/ella-bridge.jpg',
     alt: { en: 'What the photo shows', si: '...' },
     caption: { en: 'A short caption', si: '...' },
     date: '2026-12',
     credit: 'Photographer name',
   }
   ```

3. The station page shows the Photos section automatically when the list is not empty. Only use photos you have the
   right to publish.

### Correct a fact

1. Find it in `src/data/` (stations, `ride.ts`, `built.ts`, `plan.ts`; figures live only in `line.ts`).
2. Change the English and the Sinhala together, and update its `sources` (ids from `sources.ts`).
3. Keep the claim's `kind` honest: `fact`, `disputed` (give both versions) or `legend` (label it). Attribute opinions
   and popular sayings with `attribution`.
4. Run `npm run test`: it fails on unknown source ids, missing Sinhala and brochure words.

### Add a station

1. `src/data/line.ts`: add or update the station with its elevation, km, names, `stop: true`, `slug`, and its `u` on the
   ride curve; add the slug to `stopSlugs`.
2. A content file `src/data/stations/<slug>.ts` (copy an existing one), listed in `src/data/stations/index.ts`.
3. `src/data/ride.ts`: its station moment (`stationMoments`) and any ride captions.
4. `src/lib/pacing.ts`: the dwell in the pacing table, and the expected ranges in `src/data/content.test.ts`.
5. `src/three/cameras.ts`: the camera keyframes at the stop and its `parkedShots` entry for the station page.
6. Optionally `src/data/geo.ts` (map position) and a stamp drawing in `src/lib/stampArt.ts`.

## Deploy to GitHub Pages

The workflow `.github/workflows/pages.yml` builds a static export (`npm run build:pages`) and publishes it.

1. On GitHub, in the repo: **Settings → Pages → Build and deployment → Source: "GitHub Actions"** (once).
2. Push to `main`, or run **Deploy to GitHub Pages** by hand from the **Actions** tab.
3. The site appears at <https://janith720.github.io/The-Hill-Country-Line/> when the run finishes.

What is different on Pages (GitHub Pages only serves files, so there is no Next.js server):

- **No proxy.** An unknown station address such as `/station/kandy` gets GitHub's 404 page, which is the site's own
  "This train doesn't stop here" page (`out/404.html`), so it looks the same.
- **Cache Components and Partial Prefetching are off** in that build only, because Next does not support them with a
  static export. Every page is still prerendered at build time.
- `next.config.ts` switches on `GITHUB_PAGES=true`: `output: 'export'`, the `/The-Hill-Country-Line` base path,
  trailing slashes (`/map/`) and unoptimized images. `scripts/build-pages.mjs` moves `src/proxy.ts` aside and marks
  the metadata routes (sitemap, robots, icons, Open Graph images) `force-static` for the build, then puts both back.
- `robots.txt` is served at `/The-Hill-Country-Line/robots.txt`. Search engines only read it at a domain's root, so it
  only takes effect on a custom domain. The generated icons and Open Graph images have no file extension, and GitHub
  Pages serves such files without an image content type.

**A custom domain or a different repo name:** in the repo, set **Settings → Secrets and variables → Actions →
Variables**: `PAGES_BASE_PATH` (the sub-path, e.g. `/my-repo`, or `/` for none, as on a custom domain) and
`PAGES_SITE_URL` (the full public URL, e.g. `https://example.com` or `https://you.github.io/my-repo`). If you set
`siteUrl` in `src/data/site.ts`, it is used instead of `PAGES_SITE_URL`, so include the sub-path there too.

To try the export locally: `PAGES_SITE_URL=https://janith720.github.io/The-Hill-Country-Line npm run build:pages`,
then serve a folder that contains `out/` under the name `The-Hill-Country-Line` (for example
`python3 -m http.server 3801` from that folder) and open <http://localhost:3801/The-Hill-Country-Line/>. The smoke
test runs with `PAGES_URL=http://localhost:3801/The-Hill-Country-Line/ npx playwright test pages-export` (it is
skipped without `PAGES_URL`). The export build always writes its build files to `.next`, so don't run it while
`npm run start` is serving from the same folder.

## Personal details

`src/data/site.ts` holds `authorName`, `contactUrl`, `contactLabel`, `repoUrl`, `instagramUrl`, `tiktokUrl` and
`siteUrl`. All are empty, and every empty one is hidden on the site. Without `siteUrl`, canonical and Open Graph URLs
fall back to `http://localhost:3000`. Never put an email address there.

## Credits

Sources, fonts and software are listed in `CREDITS.md` and on the About page.
