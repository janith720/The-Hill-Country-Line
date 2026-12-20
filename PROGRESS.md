# Agents — Progress Log

What has been set up so far, and what comes next. Claude reads this file at the start of a session to pick up where we left off.

## Goal

Use three Claude Code subagents to carry out coding tasks: implement → test → review.

## Done

### 2026-12-19 — Created three subagents

These are user-level agents, so they work in every project. They are stored in `~/.claude/agents/`.

| Agent | File | Tools | Job |
|---|---|---|---|
| `implementer` | `~/.claude/agents/implementer.md` | Read, Grep, Glob, Edit, Write, Bash | Builds one clearly scoped task with the smallest change that meets it, then runs typecheck and lint from CLAUDE.md. Never adds dependencies, commits or pushes. |
| `tester` | `~/.claude/agents/tester.md` | Read, Grep, Glob, Edit, Write, Bash | Writes and runs tests against the requirements: the main path, edge cases and failure cases. Edits only test files. Reports bugs in app code instead of fixing them, and never weakens a test to make it pass. |
| `reviewer` | `~/.claude/agents/reviewer.md` | Read, Grep, Glob | Read-only review of a diff file against the requirements, looking for correctness and security problems. Gives each finding with file:line, severity and how it would fail. Skips style. |

### 2026-12-19 — Repo state

- `/Users/janith_u/Projects/Agents` is a git repo with no app code yet.
- This `PROGRESS.md` is the first file in it.

## How a task flows

1. The user describes the task and its requirements.
2. **implementer** writes the code and runs typecheck and lint.
3. **tester** adds and runs tests. Any bugs it finds go back to the implementer, then the tests run again.
4. The main session saves the diff to a file with `git diff > <file>`, because the reviewer has no Bash.
5. **reviewer** reviews the diff against the requirements.
6. The main session reports what changed, the test results and the review findings, then fixes anything real if the user agrees.

Example request:

> Use the implementer, tester and reviewer agents to add input validation to the signup form: email must be valid, password at least 8 characters, show an error under each field.

## Notes and caveats

- "Edit test files only" for `tester` is an instruction, not a hard limit. A hook or permission rule would be needed to enforce it.
- `implementer` expects the project's CLAUDE.md to list its typecheck, lint and test commands. Add them, or use `/init`, before the first task.
- Commit before each task so the diff shows only the agents' changes.

### 2026-12-19: First task received

- **Task:** build the website **Udarata: The Hill Country Line**, a scroll-driven 3D train ride from Nanu Oya to Badulla.
- **Full brief:** `PROMPT.md` in this repo. This is the source of truth, so re-read it at the start of every session.
- **Status:** the user said **"go, no commits. do not do the review for now"** (2026-12-19). The build is in progress.
- **Rules from the user:** never commit, and use `git add -N` if a diff is needed. Skip the `reviewer` agent until the user asks for it.
- **The user's instruction (2026-12-19):** when stage 4 finishes, start stage 5 without asking, then go straight on to stage 6, then stage 7, then stage 8, then stage 9 (checks and the final report). Run it all the way through.
- **Environment:** Node v24.16.0 and npm 11.13.0. The repo is on branch `master` with no commits.

## Build stages (from PROMPT.md §17)

Tick each stage when it's done and add a dated note under "Stage notes".

- [x] 1. Setup, tokens, fonts, data files and data unit tests
- [x] 2. Ride in grey boxes: curve, train, scroll, cameras and pacing
- [x] 3. Captions, station moments and the instrument strip
- [x] 4. Land, bridge, Demodara, themes and weather
- [x] 5. Station pages, and stepping off and back on
- [x] 6. Map, then How It Was Built
- [x] 7. Plan, Ticket and About
- [x] 8. Night train, light/dark, sound, calm mode, fallbacks, performance and SEO
- [x] 9. Checks (§18) and the final report (§21)

## Status (2026-12-20): ALL 9 STAGES DONE

The final report was given in chat on 2026-12-20, and the main points are below. Final checks were run by the main session: typecheck, lint, 174/174 unit tests and 0 audit findings. 9b reports the build passing and e2e at 135 passed, 3 skipped, 0 failed.

**Still open, for the user to do by hand:**
- Fill in `src/data/site.ts`, including `siteUrl` (metadataBase falls back to localhost:3000 until then).
- Add photos.
- Have a native reader check all the Sinhala and Tamil.
- Listen to the sound.
- Test on a real mid-range Android phone.
- Choose a licence.
- Update `lineStatus.ts` before launch.
- Decide whether to keep three scenic ride lines that describe the scene rather than state facts.

**Known visual issues left:**
- At 360 px in Sinhala, the end at Badulla hides the train.
- Sawtooth terrain facets and a small canyon near Demodara's east portal.
- A dark tree under the sign at Badulla on desktop.
- At 360 px in Sinhala, the sign's figures line wraps.
- On phones the bridge model is a thin ribbon in a tall box.

**Server on :3000:** this is now the PRODUCTION server (`npm run build && npm run start -- -p 3000`), started by the main session on 2026-12-20 so the user can share it through ngrok. The earlier dev server broke over ngrok because Next 16 blocks dev resources (`/_next/hmr`, dev chunks) for non-localhost hosts unless they're listed in `allowedDevOrigins`, and the free ngrok subdomain changes each run. After any code change, re-run the build and restart the server.

## GitHub Pages (2026-12-20)

The user chose GitHub Pages over Vercel for https://janith720.github.io/The-Hill-Country-Line/ (repo janith720/The-Hill-Country-Line, branch main).
- **Build:** `npm run build:pages` (scripts/build-pages.mjs) makes a static export into `out/`.
  - Config: `GITHUB_PAGES=true` gives output export, basePath `/The-Hill-Country-Line`, trailingSlash, unoptimized images, and Cache Components and partialPrefetching OFF.
  - It moves `src/proxy.ts` aside and adds `dynamic='force-static'` to the 5 metadata routes, then always restores both.
  - The normal build is unchanged.
- **Deploy:** `.github/workflows/pages.yml` builds and deploys on every push to main.
- **Hand-built URLs:** `src/lib/basePath.ts` provides `withBase()` for URLs not built through next/link.
- **Tested:** a local smoke test under the sub-path passed 10/10 (`e2e/pages-export.spec.ts`, which runs only when `PAGES_URL` is set). Typecheck, lint and 174 unit tests pass.
- **WARNING:** `build:pages` writes `.next` too (Next ignores distDir for the build in export mode), so don't run it locally while `npm run start` is serving.
- **Limits on Pages:**
  - Unknown station URLs get the styled 404.html.
  - robots.txt is under the sub-path, so search engines ignore it.
  - The generated icon and OG images have no file extension, so their content type may be wrong.
- **Not yet done (needs the user):** set Settings → Pages → Source to "GitHub Actions", then commit and push. Nothing has been committed by Claude.

## Stage notes

- **2026-12-19, stage 1a (setup and data logic): done.** Typecheck, lint, 40/40 unit tests and build pass, and `npm audit --omit=dev` finds 0 vulnerabilities. Installed: next 16.5.3, react 19.3.1, typescript 6.0.3 (pinned ~6.0.3), three 0.187.0, fiber 9.8.2, drei 10.7.9, vitest 5.1.2 and playwright 1.66.1. Curve length 1000.62 and Demodara clearance 7.561. Findings from the Next docs are in AGENTS.md.
- **2026-12-19, research: done.** `docs/research.md` is 503 lines, and every fact has a source and a kind. The §4 figures all match Wikipedia. Pattipola's Sinhala name is corrected to පට්ටිපොල, and its Tamil name பட்டிப்பொலை is weakly sourced. Line status on 19 Dec: Colombo–Rambukkana running, Rambukkana–Kandy closed, Kandy–Nanu Oya closed, Nanu Oya–Badulla running. Targets: 15 Jan 2027 (told to the committee on 2 Dec) and "Badulla by mid-2027" (Budget speech, 12 Nov).
- Still unsourced: food at Nanu Oya, Demodara and Badulla; which side to sit on from Ella to Badulla; six Tamil names; who built the Nanu Oya–Badulla extension.
- **2026-12-19, stage 1b (content data): done.**
  - **Checks:** typecheck, lint, 57/57 tests and build pass.
  - **Written:** the 5 station files (stories of 142–163 words), ride.ts (14 captions, none in the tunnel), built.ts (4 chapters and the timeline) and plan.ts. lineStatus is now dated 2026-12-19, with the 15 Jan 2027 and mid-2027 targets.
  - **Sources:** sources.ts was rebuilt from research.md, so the old `wiki-*` ids are gone.
  - **Types:** `food` is now optional and left out for Nanu Oya, Demodara and Badulla.
  - **Fix after:** I removed the agent's own inference that cast doubt on the turban legend (that the 1892 report predates Wimalasurendra). The legend now says only that we found no written record behind either version.
  - **Sinhala for a native check:** දිට්වා, වෙලේකඩේ, ලූල්කඳුර.
- **2026-12-19, stage 3 (captions, signs, strip, header/footer, language, stamps): done.**
  - **Checks:** typecheck, lint, unit tests, build and 20/20 e2e tests pass.
  - **No-JS layout:** under `@media (scripting: none)` the captions become a plain column.
  - **Placeholder pages:** /map, /how-it-was-built, /plan, /ticket and /about exist as placeholders.
  - **Not finished:** ThemeSwitch is a stub; the Night, Sound and Calm buttons are hidden slots for stage 8.
  - **Known issues:**
    - The sign covers the rear cars at Ella and Badulla on desktop.
    - At 360 px in Sinhala, the sign covers the train.
    - At 390 px, the train is missing from the Ella shot (a stage 4 camera issue).
    - At Badulla on desktop, dark blocks sit near the camera.
  - **Fixed after:** I removed the duplicate "Scroll to ride" from the title caption.
- **2026-12-19, stage 5 (station pages, stepping off and back on): done.**
  - **Checks:** typecheck, lint, 82 unit tests, build, `npm audit --omit=dev` (0) and 36/36 e2e (run with `PW_CHANNEL=chrome PW_BASE_URL=...`).
  - **Route:** `/station/[slug]`, the five stops prerendered, `params` read inside `<Suspense>`. Under Cache Components the shell is sent before `notFound()` runs (status stuck at 200), so `src/proxy.ts` rewrites unknown slugs to an unmatched path: the styled root `not-found.tsx` with a real 404.
  - **Metadata:** title "{Name} · Udarata", tagline description, canonical, Open Graph, Twitter; `metadataBase` falls back to http://localhost:3000. JSON-LD TrainStation with si/ta names, OSM geo (`src/data/geo.ts`, from research.md §2b) and elevation/distance as additionalProperty.
  - **Parked scene:** `parkedShots[slug]` in cameras.ts, centred high framing; the canvas element and its one WebGL context survive / -> /station/ella -> / (tested).
  - **Back on:** RideScroll runs its arrival logic in a layout effect on every return (routes stay alive in `<Activity>`), re-holds the spot after Next's own scroll, and listens for `hashchange`. Back/Forward are recognised by Navigation API entry key (Next renders the restored route inside its own history listener, before any popstate listener of ours).
  - **Claims:** non-fact story claims carry `paragraph` for their inline badge.
  - **Carry-over:** on phones up to 420 px the ride's sign sits compact at the top; Ella and Badulla keys set per-shot framing (`wideX`, `tallY`) so the train clears the sign on desktop and phone.
  - **Note:** Playwright empties `test-results/` on every run; run the full suite to regenerate all stage screenshots.
- **2026-12-19, stage 4 (world, bridge, Demodara, themes, weather, night blend): done.**
  - **Checks:** typecheck, lint, 81 unit tests, build and 20/20 e2e tests pass.
  - **At the bridge:** 68 draw calls and 141k triangles on high, 41 and 104k on low. The heaviest shot is the tunnel exit, at 169k triangles.
  - **How the world is built:** the height field is built once at load (about 270 ms). Detailed tiles stream in over a coarse base mesh.
  - **Night:** fades in over about 2 s, or over 0.8 s in calm mode.
  - **Tier monitor:** checks 2-second windows, and drops to low when two in a row average over 28 ms.
  - **Debug hook:** `__ride` gains drawCalls, triangles, setNight and setQuality.
  - **Left to fix:**
    - Sawtooth facets on steep downhill slopes, and a small canyon near the Demodara east portal.
    - On phones, the DOM cards cover the scene at Haputale, Ella and Badulla.
    - The loop caption's "you hardly notice it turning" needs a source check in stage 9.
- **2026-12-19, stage 2 (grey-box ride): done.**
  - Checks pass: typecheck, lint, 57/57 unit tests, build, and 6/6 e2e tests (run with `PW_CHANNEL=chrome`).
  - The spring uses omega 2.8, and a flick from Ella to Demodara settles in about 2.1 s.
  - The camera is damped in the train's frame, and `setViewOffset` keeps the lower-left area clear for captions.
  - three.js is not in the first-load JS.
  - The debug hook is `window.__ride`.
  - Screenshots are in `test-results/stage2/`. I checked the bridge and loop shots myself and they look good.
  - Known gaps: no terrain yet, so the Window and Doorway views show little. On phone the loco nose touches the frame edge at Badulla.
- **Stage 4 (land, bridge, themes, weather and the night blend)** started early, in parallel with 1b, because it only touches `src/three`.
- **2026-12-20, stage 6 (map, then How It Was Built): done.** Paused by the user on 2026-12-19 and resumed on 2026-12-20, building on the files already written.
  - **Checks:** typecheck, lint, 94 unit tests, build and 60/60 e2e (run with `PW_CHANNEL=chrome PW_BASE_URL=...` against `next start`).
  - **One canvas:** SceneHostLoader already unmounts the ride off `/` and `/station/*`. R3F keeps its renderer through `<Activity>` hiding, so `src/three/kit/PageCanvas.tsx` releases the WebGL context in a layout cleanup (the same commit as the route change) and rebuilds the canvas when the route shows again. A new e2e test checks there are never two live contexts across / → /map → /how-it-was-built (loop, then bridge) → /station/ella → /.
  - **/map:** relief built from OSM coordinates of all 25 stations (geo.ts, research.md §2b; none left out), projected equirectangular in km, heights interpolated along the line plus ridged noise, exaggerated 3× (stated on the page). Brass tube for v1, dashed "Coming later" line with the Kandy spur. The profile's distance axis has two linear parts (Colombo–Nanu Oya 34% of the width, then the ride), marked "scale widens". Profile, panel and pin share `src/lib/mapStore.ts`. On touch the map only turns while "Turn the map" is on. Labels are DOM, moved per frame (drei Html nested roots logged errors).
  - **/how-it-was-built:** one model mounted at a time, whichever figure is most in view (`src/lib/activeModel.ts`). The loop uses the real track nodes 20–31, the kit's track, station, tunnel tube and portals. The hill fades to 0.16 while any of the train is in the tunnel. The bridge uses `bridgeParts()` (bridge.ts split into piers, arches and deck) on a gentle arc; progress comes from the figure's position, and is 1 with calm or reduced motion. People and repair chapters have footnote links into their own source lists. Debug hooks: `window.__map`, `window.__built`.
  - **Kit changes:** bridge.ts split into reusable parts (the ride merges them as before); exported `buildTrackGeometry`, `addTunnelTube`, `addPortal`, `buildStationGeometry` and the train geometries. Station pages use the new shared `Sources` component.
  - **Known issues:**
    - On phones the Ella and Demodara map labels overlap.
    - The bridge block's earth wall takes up a lot of the frame; on phones the bridge sits high in its box.
    - A station page opened with no WebGL crashes the parked ride scene (the ride's fallback is stage 8). The map tests open station pages with WebGL on.
    - "Is the train running now?" links to `/plan#status`, which stage 7 must provide.
  - **Screenshots:** `test-results/stage6/`, regenerated by the full e2e run.
- **2026-12-20, stage 7 (Plan, Ticket and About): done.**
  - **Checks:** typecheck, lint, 123 unit tests, build, `npm audit --omit=dev` (0) and the full e2e suite (run with `PW_CHANNEL=chrome PW_BASE_URL=...` against `next start`).
  - **/plan:** status first at `#status` (from lineStatus.ts): a vertical brass line with a node per station; each section has its state as a word plus an icon (tick / bar / half circle), and closed sections are dashed. "Last checked: 19 December 2026" (en/si, `src/lib/status.ts`). The stale warning uses `useSyncExternalStore` with a server snapshot of "not stale", so it only appears after hydration (tested with `page.clock` at 5 and 20 days). Then the plan.ts sections, each with its own Sources list, safety set apart on a raised panel, and the next step "Ride the line first" (with "Get your ticket" second). The plan.ts safety line "places where people live and work" became "people's homes and places of work", so the word "live" appears nowhere on the page.
  - **/ticket:** an HTML card (buff #f1e3c2, ink, brass rules, a row of diamonds as the not-a-number ornament, rounded corners, the route in Sinhala, Tamil and English, the name, "Made on" with today's date after mount, five postmarks, and "Souvenir · not valid for travel" in en and si). The stamp drawings are path data in `src/lib/stampArt.ts`, shared by the SVG and the canvas (Path2D). `src/lib/ticketDraw.ts` holds the pure layout and drawing (unit tested with a fake context); `src/lib/ticketPng.ts` loads each face with the real strings, reading the generated family names from the next/font CSS variables, then `document.fonts.ready`, and draws on an offscreen 2D canvas. Sinhala and Tamil get no letter-spacing. The name is sanitised (`sanitizeTicketName` in stamps.ts: control and bidi characters removed, whitespace folded, trimmed, at most 24 graphemes). "Start again" uses an inline confirm and clears the stamps and the name. Share shows only where `navigator.canShare({ files })` is true.
  - **/about:** content in `src/data/about.ts`; all 79 sources in six groups (a unit test checks each source appears exactly once); real badge examples taken from built.ts; font and software credits plus OpenStreetMap (ODbL); `#corrections`. Every empty site.ts field is hidden, and a mailto link or an email address is never rendered.
  - **Files:** README.md (with the how-tos; no licence chosen) and CREDITS.md (sources generated from sources.ts and about.ts). ComingSoon.tsx and `ui.comingSoon` are removed.
  - **Screenshots:** `test-results/stage7/`, including the downloaded PNGs (story, square, and a Sinhala story). Sinhala and Tamil are shaped correctly in the PNGs.
- **2026-12-20, stage 8 (night train, sound, calm, fallbacks, loading, performance, SEO): done.**
  - **Checks:** typecheck, lint, 166 unit tests, build, `npm audit --omit=dev` (0) and the full e2e suite (run with `PW_CHANNEL=chrome PW_BASE_URL=...` against `next start`).
  - **Settings:** `src/lib/rideSettings.ts`. Night (`udarata:night`) and Calm (`udarata:calm`) are stored as on/off and applied once after mount by SceneHostLoader, on any page. Reduced motion starts calm when no choice is stored. `pickNote()` shows one note at most: the calm note first, then the night invitation (18:30 to 05:30 Colombo, night off, not dismissed). Dismissals last for the session. Nothing switches by itself.
  - **Controls:** Night train, Sound and Calm ride (aria-pressed; "on" also shown by a brass bar, not colour alone). On phones up to 420 px they become a column of icon buttons on the right (names kept for screen readers), and the ride sign moves left to make room. The corner boxes are click-through.
  - **Calm:** in the outside view the camera holds the resolved view of the nearest keyframe, or every 0.03 u where no key is near (never inside the tunnel shot). The look point follows the train, except for world-look keys (the loop). On a section change a night-coloured veil fades to 80% and back over 600 ms, and the camera snaps at the peak. "Sit back" moves in 30 still steps, and `[`/`]` scroll instantly. The night blend is 2 s eased (a 0.8 s linear fade in calm).
  - **Sound:** `src/lib/sound/` (Web Audio, no files). The AudioContext is made inside the Sound click, and the engine chunk loads then. Layers: rumble, wheel clicks in pairs by speed, wind, rain, crickets, tunnel muffle and reverb, and one horn at u 0.565 going forward, once per visit. Each layer has a flag in `SOUND_LAYERS`. Master 0.25, 100 ms update loop, suspended when hidden or off the ride, not stored. **Nobody has listened to it yet: it needs a human listen before launch.**
  - **Fallbacks:** `SvgFallback.tsx` (no three.js): sky gradient, four hazed ridges plus a bank, stars at night, a train on a brass line. Colours follow the theme by s and the night blend; parallax is off in calm. It replaces the canvas when `hasWebGL()` is false, on `webglcontextlost`, or on a scene error (boundary). Station pages show it in the hero. /map and /how-it-was-built keep their stage 6 static notes.
  - **Loading overlay:** ride only, once per session. It hides after the first frame, when the fallback takes over, or 6 s after navigation start. It is `role="status"`, click-through and hidden without JS.
  - **SEO:** `sitemap.ts` (11 URLs) and `robots.ts` via `src/lib/seo.ts`. New favicon (a brass arch on #0f1a1c), `apple-icon.tsx`, and `opengraph-image.tsx` for the site and each stop (prerendered with generateStaticParams; the proxy lets `/station/<stop>/opengraph-image` through). The images are **English only** in ImageResponse's default font: a test render showed Sinhala as tofu. "/" now has its own canonical, OG and Twitter metadata. Reading pages name the site OG image explicitly, because a child `openGraph` without images drops the inherited one.
  - **Performance:** three.js is in none of the first-load chunks on any route. At the bridge: high 69 draw calls and 141k triangles, low 41 and 104k. Renderer: ANGLE Metal, Apple M3 (hardware). Frame time is 16.6 ms on both tiers, capped by vsync. The phone hint now also starts low on a coarse pointer with a small screen.
  - **Contrast:** a unit test reads the tokens from globals.css. Every text token passes AA on surface and surface-raised in both modes; the lowest is light `--running` at 5.29:1. No token changed.
  - **Test change:** station.spec's context counter now counts only canvases in the page, because the one-off detached WebGL probe would otherwise count as a second context.
  - **Screenshots:** `test-results/stage8/`, including the OG PNGs.
- **The automatic chain (6 → 7 → 8 → 9) is on hold** until the user says to continue.
- **2026-12-20:** the user said to fix the tunnel model, then start stage 7. Stage 8 does not start by itself after stage 7.
- **2026-12-20:** the user said "start stage 8". Stage 9 does not start by itself after stage 8.
- **2026-12-20:** the user said "start stage 9". It runs as two agents in parallel: (a) the fact check, which edits only `src/data/**`; (b) the fixes and the §18 checks, which edit everything else. Then the main session writes the final report.
- **Stage 9 was PAUSED by the user at about 06:18 on 2026-12-20.** Both agents were stopped.
  - **State when stopped:** typecheck, lint and 166/166 unit tests pass. Build and e2e were not run.
  - **9a (fact check), part-done:**
    - It edited `src/data/` (stations ×5, ride.ts, built.ts, plan.ts, about.ts, sources.ts, lineStatus.ts) and `docs/research.md`. Its last message said the checks passed and it was about to write the log.
    - **`docs/fact-check.md` was NOT written**, so there is no record of exactly what changed. There's no git baseline either, so on resume the agent must re-read the data files and write the log from what it finds.
  - **9b (fixes and checks), part-done:**
    - Done: hid the Window/Doorway buttons in fallback (RideControls), tightened the context test (station.spec), and edited cameras.ts, RideOverlay.tsx and globals.css (probably the Ella framing and sign placement).
    - Wrote `e2e/final-look.spec.ts`; its first run made about 105 screenshots in `test-results/final/`, which were not fully reviewed.
    - I deleted its temporary `e2e/zz-scratch.spec.ts` and `.scratch-shots/`.
  - **To resume:** restart both agents with their original stage 9 briefs, telling each to build on what's there. 9a must write `docs/fact-check.md`. 9b must re-run final-look and finish reviewing.
- **2026-12-20, stage 9a (fact check): done.**
  - **Changes:** 26 of them, all logged in `docs/fact-check.md`. Typecheck and 166/166 tests pass.
  - **Fact-check list items fixed:**
    - the loop caption (now attributed to eLanka);
    - the Demodara date (now "opened 21 March 1921" in three places);
    - "getaya" (sourced to Lankapradeepa; the gloss is dropped);
    - "only one" (an attributed fact, no badge);
    - the 1885 "eight years" (reworded);
    - Ohiya "third highest" (new source `wp-ohiya`).
  - **Other changes:** removed the unsourced "farmer" legend version and added `st-horton`.
  - **Line status re-verified 2026-12-20:** no change, and checkedOn is now 2026-12-20.
  - **Open decision for the user:** three scenic ride lines ("long blue layers", estate lamps, "as the lamps come on") describe the ride's look, not facts.
  - **Handed to 9b:** derive plan.spec's date from the data, and add the new sources to CREDITS.md.
- **2026-12-20:** the user said "resume stage 9". Both agents were resumed with their earlier context. The user has `npm run dev` running on port 3000 (started by the main session), and the agents are told not to touch it.
- **2026-12-20, stage 9b (fixes and the §18 checks): done.**
  - **Checks (final run, after 9a finished; `src/data` checksum unchanged during the run):** typecheck, lint, 174/174 unit tests (21 files), build, `npm audit --omit=dev` (0) and the full e2e suite: 135 passed, 3 skipped (desktop-only tests on the phone project), 0 failed. Run with `PW_CHANNEL=chrome PW_BASE_URL=http://localhost:3471` against `next start`; the user's dev server on :3000 was not touched.
  - **Ride:** at Ella the camera sits further back, so the whole train is in frame on desktop. On tall screens, Nanu Oya, Pattipola and Demodara frame the train lower, clear of the phone sign. On phones up to 420 px, "Sit back" joins the icon column, so the view switch has a row to itself and nothing covers the sign (this was broken at 360 px in Sinhala). The compact sign plate clears its inset frame. The end caption measures the footer (`--ride-footer-h`, set by RideOverlay), so its buttons no longer sit under the footer. At the end, on small phones, the sign drops its short figures line (the strip right below shows the same figures) and Sit back hides (nothing is left to play); Sinhala end text is slightly smaller.
  - **Fallback:** the view switch is gone in the SVG fallback. The haze follows the theme's fog density, so Ella's thin fog keeps the hills green. The band below the art has tea rows, not a flat fill.
  - **Map:** larger relief; overlapping labels hang outward and stay inside the canvas; phones use a steeper view. **How It Was Built:** the bridge's land is a thin draped slab seen from higher, aimed higher on phones; the loop is about 10% closer.
  - **Ticket:** the empty status line takes no space; the square PNG's ornament is drawn at the story size, clear of the double rule.
  - **Tests:** station.spec's context counter now records every WebGL context (attached or not) and checks live contexts with `isContextLost()`, both after each creation and at the end. New `src/lib/nightTz.test.ts` switches `process.env.TZ` across six zones (checked with `getTimezoneOffset`) and also passed under `TZ=UTC`, `America/Los_Angeles` and `Asia/Tokyo` runs. New `e2e/checks.spec.ts`: collect all five stamps by riding, then download; Night train with dark pages across a reload (night on the first 3D frames, dark before first paint); all 12 pages free of console errors and sideways scroll at both sizes. New `e2e/final-look.spec.ts` writes 117 screenshots to `test-results/final/`. plan.spec dates come from `lineStatus.checkedOn`. The perf test runs at both sizes. CREDITS.md was regenerated from sources.ts and about.ts (81 sources, adding wp-ohiya and st-horton).
  - **Performance at the bridge (ANGLE Metal, Apple M3, hardware; headless frame times capped by vsync, not device numbers):** 1440×900: high 68 draw calls / 140,489 triangles, low 41 / 103,514. 390×844: high 59 / 115,849, low 32 / 90,244. Frame time 16.6 ms avg in all four cases.
  - **Still wrong, not fixed:** at 360×760 in Sinhala at Badulla, the sign and the tall end caption leave no room for the train. The terrain's sawtooth facets on steep downhill slopes, and the small canyon near the Demodara east portal, were not attempted (a terrain change needs a full re-look of the ride). At Badulla on desktop, a dark tree silhouette sits under the sign. At 360 px in Sinhala, the ride sign's short figures line wraps to three lines beside the button. The sound still needs a human listen.

## For the stage 9 fact check (main session notes)

- **Loop caption:** "From inside the train you hardly notice it turning" needs a source, or remove it.
- **Demodara opening:** the story says "The first train reached Demodara on 21 March 1921", but the brief only says the station *opened* that day. Reword it.
- **"Demodara getaya":** check that the name has a source.
- **Demodara badges:** in the last paragraph the "only one" claim shows Legend and Disputed stacked. It should be an *attributed* claim.
- ~~**Ella framing:** on the desktop ride at Ella, the loco nose is cut by the right edge.~~ **FIXED 2026-12-20** (9b): the Ella key camera moved back and up; the whole train is in frame.
- **Stage 7 must add** a `/plan#status` anchor, because built.ts links to it.
- ~~**Stage 8 must fix** a station page with no WebGL crashing the ride scene (the ride's fallback is still missing).~~ **FIXED 2026-12-20** (stage 8): without WebGL the station hero shows the SVG fallback.
- **Stage 6 visual issues I saw (2026-12-20):**
  - ~~In the loop model at "in the tunnel", the opaque brick tube hides the train.~~ **FIXED 2026-12-20** (main session): the tube is now its own mesh and fades with the hill to 30% opacity, so the train shows beneath the station. Typecheck and lint pass, and built.spec passes 12/12.
  - ~~The top-right corner of the map shows the edge of the relief, with a cream gap.~~ **FIXED 2026-12-20** (9b): the relief reaches further north and east (bounds x1 100, z0 −90), and phones look down more steeply.
  - ~~On phones the Ella and Demodara labels overlap on the map.~~ **FIXED 2026-12-20** (9b): overlapping labels hang outward from their points, and labels stay inside the canvas.
  - ~~The bridge's earth block fills a lot of the frame, and the loop model is small on desktop.~~ **FIXED 2026-12-20** (9b): the bridge's land is a thin slab, seen from higher, centred on phones; the loop is about 10% closer.
- **Ohiya caption:** the ridge caption says Ohiya is "the third highest station". Check this has a source.
- ~~**Fallback controls:** in the SVG fallback the Window and Doorway view buttons still show, but they do nothing there. Hide them in fallback.~~ **FIXED 2026-12-20** (9b): the view switch is not rendered in fallback (tested in stage8.spec).
- ~~**The stage 8 test change to review:** station.spec's WebGL context counter now counts only canvases attached to the page, so the detached WebGL probe isn't counted. The reason is sound, but confirm it can't hide a real second context.~~ **FIXED 2026-12-20** (9b): the counter now records every WebGL context on any canvas and checks that none but the ride's is live (`isContextLost()`), both at each creation and at the end.
- **Sound:** none of the layers has been listened to. The user must listen before launch, especially to the horn and the crickets.
- **Timeline:** 1921 says "The first train reaches Demodara on 21 March", the same wording problem as the station page. 1885 says Nanu Oya "stays the end of the line for about eight years", which is my own working-out from 1885 → 1893/94, so check it.

## Decisions log

- Tailwind uses `@tailwindcss/turbopack`, so there is no postcss config (per the Next 16.5 docs).
- Vitest config is `vitest.config.mts`. Playwright tests go in `./e2e`.
- `cacheComponents: true` and `partialPrefetching: true`. Routes stay mounted in React `<Activity>`.
- Kandy is a separate `kandySpur` with no km. Pass-through stations get u by km interpolation.
- Theme fog and light words are mapped to numbers. Weather flags run 0..1. `nightOf` keeps 10% of each area's colour.
- `isStale` counts calendar days in Colombo and is stale after more than 14 days.
- The titles of the two lineStatus sources were taken from the URLs, so they need checking.

## Next steps

- [ ] Get "go" from the user on the build plan.
- [ ] Optional: add a hook so `tester` can only edit test files.
