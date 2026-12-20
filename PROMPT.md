# PROMPT.md

One self-contained prompt for building **Udarata: The Hill Country Line** from an empty folder.

**How to use it:** open a new Claude Code session in an empty directory and paste everything below the line
(from "You are building…" to the end).

**What a prompt cannot carry:** your own photos and clips, a native reader's check of the Sinhala and Tamil, and
tomorrow's train status. The site is built to work without photos and to make the other two easy to update.

---

You are building a complete, polished website from an empty directory.

**How we work:** first read this whole brief, then reply with a short build plan (stages, open decisions and the
choice you would make for each). Wait for my "go". After that, work autonomously to the end: where the brief leaves a
detail open, choose the most sensible option, note it for the final report, and keep going. Build in the order of
section 17, run the checks in section 18, and fix whatever fails.

## 0. Before you write any code

Next.js has breaking changes from what you may remember. After installing dependencies, read the relevant guides in
`node_modules/next/dist/docs/` (routing, Cache Components, `generateStaticParams`, metadata, fonts, typed routes,
`next typegen`) and follow them over your memory. Heed deprecation notices. Create an `AGENTS.md` that says so.

## 1. The product

**උඩරට දුම්රිය මග · Udarata: The Hill Country Line** is an interactive 3D train ride through Sri Lanka's hill country.
The visitor scrolls to drive a small low-poly train. Each station tells part of the story: the place, its people, and
how the railway was built.

Version 1 covers the line's highest and most scenic part: **Nanu Oya → Pattipola → Ella → Demodara → Badulla**. The
Colombo side comes later, so stations must be data, never hard-coded into components.

For: tourists planning the trip, Sri Lankans who love this journey, and students.

Goals, in priority order:
1. **The ride feels wonderful.** Scrolling moves the train smoothly, the weather and light change, and the visitor wants
   to see what is around the next bend.
2. **People learn something true.** Short, specific, sourced stories. Legends are labelled as legends.
3. **People want to take the real trip**, and can find out whether trains are running.
4. **It runs well on a mid-range Android phone.** Most visitors will arrive from Instagram, TikTok or WhatsApp.

Feel: calm, misty, cinematic. Little text on screen at once. Restraint beats spectacle.

Voice: warm, plain and specific, like a well-read local friend in the next seat. No travel-brochure words ("hidden
gem", "breathtaking", "paradise", "must-see").

**What it is not:** a booking site, or an official railway site. State in the footer and on `/about` that it is
independent and not affiliated with Sri Lanka Railways. Never use the railway's logo or crest.

## 2. Stack

This set was installed together in December 2026 with no peer conflicts and no audit findings:

- Next.js **16.5** (App Router, Cache Components, TypeScript, Turbopack), React **19.3**
- TypeScript **^6.0**. **Do not install 7.x**: `eslint-config-next` 16.5 requires `<6.1`.
- ESLint **^9** with `eslint-config-next` (npm prints a deprecation warning for 9; that is expected)
- Tailwind CSS **4** (`@tailwindcss/turbopack`)
- `three` ^0.187, `@react-three/fiber` ^9, `@react-three/drei` ^10, `@react-three/postprocessing` ^3,
  `postprocessing` ^6, `motion` ^15
- Dev: `vitest`, `@playwright/test`, `@types/three`, `@types/node` ^22
- Node >= 20.9; `.nvmrc` says 22
- Fonts through `next/font/google`:
  - **Yaldevi** for display and station signs (Latin + Sinhala; it shares its name with a famous Sri Lankan train)
  - **Geist** for UI and English text
  - **Noto Sans Sinhala** for Sinhala text
  - **Noto Sans Tamil** for Tamil text
  - Load them as variable fonts, without weight arrays. Preload only Yaldevi and Geist.
- Scripts: `dev`, `build`, `start`, `lint`, `typecheck` (`next typegen && tsc --noEmit`), `test`, `test:e2e`

**No 3D model files, no textures, no audio files.** Everything in the 3D world and every sound is generated in code.
No accounts, no database, no analytics, no cookies, no API keys, no `.env`.

## 3. Pages

Seven page types, eleven pages.

| # | Route | Page | Job |
| --- | --- | --- | --- |
| 1 | `/` | **The Ride** | The scroll-driven 3D journey |
| 2 | `/station/[slug]` (×5) | **Station** | Step off and go deeper into one place |
| 3 | `/map` | **Route Map** | The whole line in 3D, with the elevation profile |
| 4 | `/how-it-was-built` | **How It Was Built** | The Demodara loop, the Nine Arch Bridge, the workers, the cyclone |
| 5 | `/plan` | **Plan Your Trip** | Is it running, how to go, how to stay safe |
| 6 | `/ticket` | **My Ticket** | A souvenir ticket with collected stamps |
| 7 | `/about` | **About** | Why it exists, sources, credits, corrections |

Plus a styled `not-found` ("This train doesn't stop here", with a link back to the ride).

- Slugs: `nanu-oya`, `pattipola`, `ella`, `demodara`, `badulla`. Use `generateStaticParams`; unknown slugs return 404.
- Read `params` inside a `<Suspense>` boundary (Cache Components requires it).
- Every page has its own title, description, canonical URL and Open Graph data.

**Header:** a slim translucent bar with the name, then **Ride · Map · How It Was Built · Plan Your Trip**, a ticket
icon showing stamps collected (`3/5`), the language switch, and on reading pages the light/dark switch. On phones the four
links and the light/dark switch go into a menu; the ticket and language stay visible. On `/` it hides while scrolling down and returns on scroll up or keyboard focus.

**Footer:** About, independence statement, corrections link. On `/` it appears only after Badulla.

**The main path:** Ride → step off at a station → return to the train at the same spot → reach Badulla → get the ticket
→ plan the real trip. Every page offers one obvious next step along this path.

## 4. The facts

Use these figures as written. Source: the Wikipedia station list for the Main Line, checked December 2026. Put them in
`src/data/line.ts`.

| Station | Elevation (m) | Distance from Colombo Fort (km) | In v1 |
| --- | --- | --- | --- |
| Nanu Oya | 1613.10 | 206.90 | **stop** |
| Perakumpura | 1729.81 | 211.00 | pass |
| Ambewela | 1827.77 | 222.96 | pass |
| Pattipola | 1897.56 | 226.78 | **stop** |
| Ohiya | 1791.77 | 231.40 | pass |
| Idalgashinna | 1665.85 | 240.28 | pass |
| Haputale | 1479.57 | 247.66 | pass |
| Diyatalawa | 1331.40 | 252.68 | pass |
| Bandarawela | 1225.50 | 258.72 | pass |
| Kinigama | 1190.55 | 261.00 | pass |
| Heeloya | 1118.90 | 264.84 | pass |
| Kitalella | 1091.43 | 269.83 | pass |
| Ella | 1041.46 | 271.03 | **stop** |
| Demodara | 912.50 | 278.14 | **stop** |
| Uduwara | 876.95 | 282.98 | pass |
| Hali-Ela | 732.71 | 285.92 | pass |
| Badulla | 652.43 | 291.60 | **stop** |

For the map's faint "coming later" line: Colombo Fort 4.87 m / 0 km; Rambukkana 88.42 / 85.14; Kadugannawa 515.24 /
106.10; Peradeniya Junction 473.47 / 115.34; Nawalapitiya 583.23 / 141.64; Hatton 1262.50 / 175.98; Talawakelle
1199.69 / 187.44. Kandy (488.41 m) sits on the Matale branch: draw it as a short spur, not as a point on the main line.

Show elevations rounded to the metre and distances to the kilometre. Sources differ slightly on some distances
(Badulla is also given as 292.3 km); say so on `/about`.

**History**
- The first train ran on 27 December 1864, on the Colombo-Ambepussa section.
- Opened to: Kandy 1867, Nawalapitiya 1874, Nanu Oya 1885, Bandarawela 1894, Badulla 1924.
- The line was built mainly to carry coffee and tea from the hills to Colombo.
- The gauge is 5 ft 6 in (1,676 mm).

**Pattipola:** Sri Lanka's highest railway station. The nearby Summit Tunnel (Tunnel No. 18) is the highest railway
tunnel in the country and the third longest. It lies between Pattipola and Ohiya.

**Nine Arch Bridge** (between Ella and Demodara)
- 91 m long, 24 m high, 7.6 m wide, nine spans, one track, on a nine-degree curve.
- **Completion date is disputed:** 1919 in some sources, 1921 in others. Show both.
- Design is credited to Harold Cuthbert Marwood of the railway's construction department. A 1923 Engineering
  Association of Ceylon report, "Construction of a Concrete Railway Viaduct in Ceylon", holds plans and records.
- **Legend:** folklore credits the local builder P. K. Appuhami. There is no documented evidence. Tell the story, and
  label it a legend.
- Popular accounts say it has no steel. Attribute that claim if you use it.

**Demodara**
- The line circles, then passes through a tunnel directly beneath its own station.
- The loop is about 900 m long and the tunnel 320 m. The steepest gradient allowed was 1 in 44, which is why the line
  could not simply go straight down.
- The station opened on 21 March 1921.
- **Legend:** the engineer D. J. Wimalasurendra got the idea from watching an estate supervisor re-tie his turban.
  Label it a legend.
- "The only one of its kind in the world" is a claim to attribute, not to state as fact.

**The cyclone:** Cyclone Ditwah badly damaged the line in November 2025. The Nanu Oya-Badulla section has been
running again since 20 June 2026. It was briefly blocked by a landslide on 8 December 2026.

### Rules for facts
- Everything above may be used. Research anything else with web search, and give each fact at least one real source in
  the data (`sources: { title, url }[]`). If you cannot source a claim, leave it out.
- Every claim has a `kind`: `fact`, `disputed` or `legend`. The page shows a small badge for the last two.
- **Never invent** people, quotes, interviews, reviews, dates, timetables, fares or temperatures.
- Write in your own words. Do not copy or closely follow a source's text.

## 5. Content model

```
src/data/
  types.ts        Localized = { en: string; si: string; ta?: string }; Station, Claim, Source, ThemeId, LineStatus
  line.ts         all stations, elevations and distances; interpolation helpers
  stations/*.ts   one file for each of the five stops
  ride.ts         captions and scroll segments (section 6)
  built.ts        the engineering stories and timeline
  plan.ts         travel advice
  lineStatus.ts   the train status (section 11)
  sources.ts      every source, reused by id
  site.ts         name, contact and repo settings
```

Each stop has: `slug`, `name` (en/si/ta), `elevation`, `km`, `tagline`, `story` (120-180 words, as 2-4 short
paragraphs), `surprise` (one `Claim`), `windowView` (3 things to look for, with side of the train if a source confirms
it), `food` (one local thing to eat, sourced), `nearby` (up to 3 places), `themeId`, `photos[]`, `sources[]`.

| Slug | Sinhala | Tamil | Story angle |
| --- | --- | --- | --- |
| nanu-oya | නානුඔය | நானுஓயா | The stop for Nuwara Eliya; where this ride begins; tea on every slope |
| pattipola | පට්ටිපොළ | பட்டிப்பொல | The top of the line; cloud forest; the tunnel that opens on a different landscape |
| ella | ඇල්ල | எல்ல | A small village the world discovered; the walk to the bridge; what tourism changed |
| demodara | දෙමෝදර | தெமோதரை | The station above its own tunnel |
| badulla | බදුල්ල | பதுளை | The end of the line; an old town most visitors miss |

Check every Sinhala and Tamil place name against a reliable source, such as that language's Wikipedia or a photo of the
station sign, and fix mine where they are wrong.

**Languages:** full English and Sinhala in v1. Tamil covers station names only for now, with the types ready for the
rest. Sinhala must be natural, spoken-style modern Sinhala, not word-for-word translation. The language switch
(English / සිංහල) is remembered in `localStorage` and applied after mount, so server and client markup match. Set
`lang` correctly on every block of Sinhala and Tamil, and update `<html lang>` when the language changes.

**Photos:** `photos[]` starts empty. I will add my own later. When it is empty, the page must look finished without
them: no grey boxes and no "photo coming soon". Document in the README how to add one. Do not download photos from the
web, and do not generate fake ones.

## 6. The Ride (`/`)

This is the heart of the site. Build it first and spend the most time here.

### Structure
A tall scroll track (about 1200vh on desktop, 900vh on phones) with a fixed full-screen canvas behind it. Scroll
progress `s` (0-1) drives everything. The train's position eases toward the scroll target with a critically damped
spring, so a hard flick still looks like a heavy train. Scrolling back reverses the train.

Use native scrolling. **Do not hijack the wheel**, snap the page or lock the scroll.

Captions are real, server-rendered HTML in the page flow, so the story can be read without WebGL or JavaScript and
by search engines.

### The track
One centripetal `CatmullRomCurve3` through these nodes (`x, y, z`; y is up, north is -z). I have tested this curve: it is
about 1000 units long, the tightest bend has a radius of about 16, and at Demodara the line crosses beneath itself with
7.6 units of clearance. Keep the nodes as they are.

```
 0 nanu-oya      0, 38.5, 0        18 bridge-mid   432, 13.2, 77
 1               45, 42, 16        19 bridge-out   443, 12.7, 66
 2 ambewela      82, 47.1, 48      20              450, 11.7, 44
 3 pattipola     100, 49.9, 94     21 demodara     452, 10.5, 16
 4 tunnel-in     104, 49.9, 118    22 loop start   452, 9.8, -8
 5 tunnel-out    110, 49.2, 142    23              459, 8.8, -25
 6 ohiya         124, 45.7, 166    24              476, 7.7, -32
 7               152, 43, 186      25              493, 6.7, -25
 8 idalgashinna  184, 40.6, 200    26              500, 5.6, -8
 9               214, 37, 206      27              493, 4.6, 9
10 haputale      244, 33.2, 196    28              476, 3.5, 16
11               268, 29.5, 172    29 under        452, 2.9, 16
12 diyatalawa    284, 27.3, 146    30 tunnel exit  432, 2.6, 15
13 bandarawela   306, 23, 118      31              412, 2.2, 4
14               332, 19.5, 100    32              404, 1.8, -22
15 ella          362, 15.7, 92     33 hali-ela     410, 1.2, -56
16               392, 14.6, 90     34              424, 0.6, -90
17 bridge-in     418, 13.7, 84     35 badulla      428, 0.1, -126
```

Arc-length positions `u` (0-1) for the train's midpoint: nanu-oya 0, ambewela 0.0975, pattipola 0.1472, tunnel-in
0.1715, tunnel-out 0.1963, ohiya 0.2245, idalgashinna 0.2942, haputale 0.3572, diyatalawa 0.4222, bandarawela 0.4580,
ella 0.5213, bridge-in 0.5782, bridge-mid 0.5938, bridge-out 0.6095, demodara 0.6608, under 0.8215, tunnel-exit 0.8415,
hali-ela 0.9270, badulla 1. Set `arcLengthDivisions` to at least 4000.

Extend straight track about 40 units beyond each end, so the train never hangs off the rails at a terminus.

The world is a **stylised compression** of the real route: say so on `/about`. The height, distance and place shown on
screen must come from the real table in section 4, interpolated between stations by `u`. Never derive them from scene
coordinates.

### Scroll pacing
Map `s` to `u` with a monotone curve through these points, so that the train slows and stops where the story is:

| s | u | What happens | Theme |
| --- | --- | --- | --- |
| 0 - 0.06 | 0 | Title. Train waiting at Nanu Oya | mist |
| 0.06 - 0.16 | 0 → 0.1472 | The climb through tea and pine | mist → cloud |
| 0.16 - 0.20 | 0.1472 | **Pattipola**, the top of the line | cloud |
| 0.20 - 0.26 | → 0.2000 | Into the Summit Tunnel: darkness, then light | tunnel → ridge |
| 0.26 - 0.42 | → 0.5213 | Ohiya, Idalgashinna, Haputale: ridges and long views | ridge → gold |
| 0.42 - 0.47 | 0.5213 | **Ella** | gold |
| 0.47 - 0.60 | → 0.6300 | The Nine Arch Bridge, the widest shot of the ride | jungle |
| 0.60 - 0.63 | → 0.6608 | Arriving at Demodara | jungle |
| 0.63 - 0.67 | 0.6608 | **Demodara** | jungle |
| 0.67 - 0.84 | → 0.8600 | Around the loop and beneath the station | jungle → sunset |
| 0.84 - 0.95 | → 1 | Down the valley as lamps come on | sunset |
| 0.95 - 1 | 1 | **Badulla**. "End of the line." Get your ticket | dusk |

The Summit Tunnel is the first big moment. Inside it: near-black, the headlamp on brick, a slightly louder rumble and no
text. At the exit the light blooms briefly, and the valley has changed. Keep the transition gentle; no white flash.

### On screen
- **Captions:** one at a time, at most 35 words in English, in the lower left (desktop) or lower third (phone). They sit
  on a soft dark gradient so they stay readable over any weather.
- **Station moment:** the trilingual station sign rises, with height and distance, one line of story and a
  **"Step off here"** button to the station page. Reaching it collects that stamp.
- **Instrument strip** along the bottom: the elevation profile drawn from the real figures as a thin line, a small train
  marker moving along it, and live figures for altitude, distance from Colombo and the next station. Clicking a station
  scrolls there. It is a labelled `<nav>` with real links.
- **"About 12°C cooler than sea level":** calculated as 6.5°C per 1000 m, labelled "estimate". Never present it as live
  weather.
- **View switch:** *Outside* (cinematic chase camera, default), *Window* (inside the carriage, looking out past the
  frame) and *Doorway* (the open door, scenery only). Do not show anyone leaning or hanging out.
- **Autoplay:** "Sit back" drives the page for about 2.5 minutes. It stops on any scroll, key or touch.
- **Sound:** off by default (section 10).
- **Keyboard:** Down/Up/Space/Page keys scroll as normal; `[` and `]` jump between stations.
- **Deep links:** `/#ella` opens the ride parked at Ella. "Return to the train" on a station page uses this.

### Cameras
The outside camera has authored keyframes by `u`: low and close at Nanu Oya, high and wide on the Haputale ridge, a
long side view of the whole train on the Nine Arch Bridge, and an overhead three-quarter view for the loop so the shape
is obvious. Blend between keyframes; never cut, except inside the tunnel. Keep the train clear of the captions on both
wide and tall screens. Check that terrain never blocks the train or swallows the camera.

## 7. The 3D world

### Style
**Low-poly, faceted and flat-shaded**, with soft fog doing most of the work. Muted, natural colours. One consistent
style across the ride, map and engineering models, all from one kit in `src/three/kit/`. No photorealism.

### The train
A diesel locomotive and five carriages in the spirit of the hill country trains, generated in code. Use an original
livery: deep blue with a cream band. No logos, numbers or wording.
- Scale: about 3 m to a unit, so a carriage is 6 units and the bridge is about 31 units long.
- Each carriage has two bogies placed on the curve separately, so it follows bends properly and never slides sideways.
- Warm windows and a headlamp that strengthen at dusk and in the tunnel. Gentle sway. A light exhaust haze.

### The land
- A terrain height field that follows the track: a levelled bed beside the rails, hills on one side and a drop on the
  other. Cut it where the line is in a tunnel, and open a ravine beneath the bridge.
- At Demodara, shape the hill so that the station sits on top and the tunnel passes below it.
- Sleepers, rails, ballast, tea bushes in contour rows, trees, signal posts, estate houses and small station buildings.
- Use `InstancedMesh` for everything repeated. Build the world in chunks along the track, and show only those near the
  train.
- **By area:** tea and pines (Nanu Oya), mossy cloud forest (Pattipola), open ridges with layered distant hills
  (Haputale), village and tea (Ella), dense jungle (bridge and Demodara), paddy and town lamps (Badulla).
- **Life, used sparingly:** a tea plucker or two on a distant slope, a dog on a platform, birds crossing the bridge, washing
  on a line. Figures are simple and respectful, never props for comedy.

### Nine Arch Bridge
Nine semicircular arches on tapered piers, following the track's curve between `bridge-in` and `bridge-out`. Blocky
stone-and-brick tones, with jungle pressing in from both sides and low mist drifting through the arches.

### Themes
`src/lib/themes.ts`. Every value eases toward the current theme. The first rendered frame must snap to the right theme.

| id | sky top / mid / horizon | fog | light | accent | weather |
| --- | --- | --- | --- | --- | --- |
| mist | #5f7f8c / #9db4b4 / #dfe3d2 | #c3cfc8, medium | #fff3d8, low sun | #e6c16a | light mist |
| cloud | #6b7c80 / #93a3a1 / #c4ccc5 | #aab6b1, dense | #dfe9e6, soft | #b9d3c2 | drizzle |
| tunnel | #050607 / #050607 / #0a0908 | #050505, dense | #ffcf8a, headlamp only | #ffcf8a | none |
| ridge | #2f6f9f / #84b3c4 / #f0e6c4 | #b7cfd0, thin | #fff6df, high sun | #f0d48a | clear, broken cloud |
| gold | #3f6c86 / #d9a866 / #ffd99a | #e3c08c, thin | #ffc878, late sun | #ffc35c | clear |
| jungle | #2c5a55 / #7fa07c / #e0cf92 | #8fae93, medium | #ffe0a0, shafts | #d9c25e | drifting mist |
| sunset | #2b2a55 / #b2566a / #ff9d5c | #a8687a, medium | #ff9a5a, very low | #ffa860 | clear |
| dusk | #0d1430 / #2b3567 / #c06a5a | #27305a, medium | #8fa6ff + lamps | #ffcb7d | clear, a few stars |

- The sky is one smooth gradient with a little dither, with no visible bands or stripes.
- Rain is thin, short and slightly slanted. Distant cloud is soft fog and a few faint billboards.
- Post-processing on capable devices only: light bloom, vignette and dither.

### Night train
The ride follows **journey time** by default: morning at Nanu Oya, dusk at Badulla, whatever the visitor's clock says. A
**Night train** switch replays the same ride at night.
- Sky `#050a1c` / `#101c3d` / `#2a3a63`, fog `#1a2747`, soft moonlight `#a9bfe8`, small stars. Stars are hidden in the
  cloud section, where the moon is only a glow.
- Warm carriage windows, a strong headlamp, and lamps in estate houses and stations are the main light.
- Hills, the loop and the bridge must stay readable as silhouettes. Never let the scene go plain black outside the tunnel.
- Implement it as `nightOf(theme)`, so each area keeps its own weather and character. The tunnel theme does not change.
- The same captions, pacing and stamps apply. Reword or swap any caption that mentions daylight or a distant view.
- Between 18:30 and 05:30 in `Asia/Colombo`, show one small dismissible invitation: "It's night in the hills. Take the
  night train?" **Never switch automatically.** Do not show it together with the calm mode note; calm mode goes first.
- Ease between the two over about 2 seconds (a simple fade in calm mode). The choice is remembered.
- The switch sits with the view and sound controls on the ride. The parked scene on station pages follows it.

### One canvas
The root layout holds a persistent `SceneHost`, loaded with `next/dynamic({ ssr: false })` after first paint. It shows
the ride on `/` and stays alive on `/station/*` with the camera parked at that stop, so stepping off and returning never
reloads the world. It unmounts elsewhere. **Never run two WebGL contexts at once.** `/map` and `/how-it-was-built`
mount their own canvas.

Do not give `<body>` an opaque background: the canvas sits at a negative z-index. Put the base colour on `<html>`.

### Performance budget
- Two quality tiers (high, low), chosen from device hints, then adjusted from measured frame time. Low: no
  post-processing, pixel ratio 1, half the plants, shorter view distance.
- Pixel ratio is capped at 1.5. Under 150 draw calls; under 300k triangles on high and 120k on low.
- Aim for 60 fps on a laptop and at least 30 on a mid-range Android phone.
- Render on demand: when nothing is moving, drop to a slow idle rate. Pause when the tab is hidden.
- Create no objects inside frame loops. Dispose of everything on unmount.
- The page's text must be readable before any three.js code arrives. Keep three.js out of the initial bundle.

### Loading and fallback
- Show a small overlay with the name, a train crossing a hill in SVG and a thin progress line. It shows on first load
  only, hides after the first rendered frame, and gives up after 6 seconds.
- If WebGL is missing or the context is lost, show illustrated SVG hill layers that still move gently with scroll. All
  captions, stamps and links must keep working.

## 8. Station pages (`/station/[slug]`)

The parked 3D scene fills the top of the page under a light veil. Below it, on a solid surface for comfortable reading:

1. **The station sign:** a large sign in Sinhala, Tamil and English, with height and distance, inspired by the real ones.
2. **Story**, with fact, disputed or legend badges where they apply.
3. **One surprising thing**, set large.
4. **From the window:** three things to look for.
5. **Photos**, only if there are any: the first one large, then a strip. Each has a caption, date, credit and alt text.
6. **Something to eat**, and **Nearby**.
7. **Sources**, collapsed.
8. **Return to the train** (primary), then previous and next stations.

Visiting the page also collects the stamp. Use one layout, but let the theme colours, light and scene change with the place.

## 9. Map and How It Was Built

### `/map`
- A low-poly relief of the hill country with the line drawn over it. Build it from approximate real coordinates of the
  stations (look them up), with vertical exaggeration of about 3x, stated on the page. It is an illustration, not a survey.
- The v1 section is bright and clickable. The Colombo-Nanu Oya part is a faint dashed line labelled "Coming later".
- Below it, a large **elevation profile** in SVG, distance against height, with every station in section 4. Hovering,
  focusing or dragging along it moves a marker on the 3D map, and the reverse.
- Selecting a station shows its name, height, distance, one line of text and "Ride from here" / "Step off here".
- Also provide the stations as an accessible HTML table.

### `/how-it-was-built`
Four chapters and a timeline:
1. **The loop that passes under itself.** The page's showpiece: an isolated, rotatable model of Demodara on a cut-away
   hill. A slider runs a train around the loop and the hill turns transparent as it enters the tunnel. Three short labelled
   steps explain the problem, the idea and the result. Then the turban legend, marked as one.
2. **Nine arches.** A model that assembles itself with scroll: piers, arches, deck, train. Beside it, two columns:
   *What the records show* and *What people tell*. Show the disputed date here.
3. **The people who built it and the people it carried.** An honest account of the labourers who cut the line and the
   Malaiyaha Tamil estate workers whose tea filled its wagons, including the hardship. Research this with care, from
   good sources such as academic work and museums. No decoration, no 3D, just good typography.
4. **Cut and repaired.** Cyclone Ditwah and the repair, with dates and sources, linking to the current status.

**Timeline:** 1864, 1867, 1874, 1885, 1894, 1921, 1924, 2025, 2026.

## 10. Sound and calm mode

**Sound** is off by default and is never started without a click. Generate it with the Web Audio API: a low rolling
rumble, wheel clicks tied to the train's real speed, wind, rain in the cloud section, crickets at dusk, muffled
reverb in the tunnel, and one soft horn before the bridge. It should be quiet and mixed low. Stop it when the tab is
hidden. If any of these sounds cheap, leave it out: silence is better than a bad horn.

**Calm mode** removes sway, camera swoops, rain and parallax, and replaces moving camera shots with gentle fades between
fixed views. If the system asks for reduced motion, start in calm mode and show one small dismissible note: "Calm
ride is on. Switch to the full ride?" Otherwise it starts off. The choice is remembered.

## 11. Plan Your Trip (`/plan`)

**Line status comes first.** It lives in `src/data/lineStatus.ts` and is edited by hand:

```ts
{ checkedOn: "2026-12-18",
  sections: [
    { from: "Colombo Fort", to: "Rambukkana", state: "running" },
    { from: "Rambukkana",   to: "Kandy",      state: "closed"  },
    { from: "Kandy",        to: "Nanu Oya",   state: "closed"  },
    { from: "Nanu Oya",     to: "Badulla",    state: "running" } ],
  note: "Officials told a parliamentary committee on 2 December 2026 that Badulla services should return to normal by 15 January 2027. This is a target, not a confirmed date.",
  sources: [
    "https://www.slrailwayforum.com/guides/train-status",
    "https://www.ft.lk/news/Badulla-rail-services-to-resume-by-15-January/56-801075" ] }
```

- **Search the web for the current status on the day you build, and update this file.** Prefer official notices and
  national newspapers.
- Always show "Last checked" with the date. If it is more than 14 days old in the visitor's browser, show: "This may be
  out of date. Call Sri Lanka Railways on 1971 before you travel." Work out the age on the client after mount.
- Never say "live".

Then, briefly: how to reach Nanu Oya while the line below is closed; classes and what they are like; which side to sit
on, with sources; best months; where to see the bridge; and links to the official booking site
(`https://seatreservation.railway.gov.lk`) and the hotline, 1971. Do not publish timetables or fares, which change;
link to them.

**Safety**, in plain words: do not hang from the doors, walk on the track or stand on the bridge for a photo. Respect
stations and estates as places where people live and work, and ask before photographing anyone.

## 12. My Ticket (`/ticket`)

- A beautiful souvenir ticket inspired by old card railway tickets: the visitor's name (optional, up to 24 characters),
  the route, the date and five stamps. Each stamp is a small original drawing: tea leaf, cloud, arch, loop, lamp.
- Uncollected stamps show as faint outlines, linking to that station.
- **Download as PNG** in story (1080 × 1920) and square (1080 × 1080) sizes, plus Web Share with files where supported.
- Draw it on a 2D canvas in the browser. Wait for `document.fonts.load` with the actual Sinhala and Tamil text first, or
  those scripts will render in the wrong font.
- Print "Souvenir · not valid for travel" clearly on it. It must not look like a current official ticket: no logo,
  barcode, QR code or fare.
- Stamps and name live in `localStorage` only, wrapped in try/catch, with a "Start again" button. Say on the page that
  nothing leaves the device.

## 13. About (`/about`)

Why this exists; what is real and what is stylised; how facts, disputes and legends are marked; all sources; font and
software credits; the independence statement; and how to send a correction. Personal details come from `src/data/site.ts`:
`{ authorName, contactUrl, contactLabel, repoUrl, instagramUrl, tiktokUrl, siteUrl }`. **Leave them all empty and hide
any empty part.** Never publish an email address.

## 14. Visual design

The idea is **railway signage in the mist**: cream enamel signs, ink lettering, a thin brass line. Avoid the usual look of
generated sites: no purple gradients, no glass cards everywhere, no rows of identical icon cards, no emoji, and no pill
badge above every heading.

| Token | Value | Use |
| --- | --- | --- |
| `--night` | `#0f1a1c` | Base colour on `<html>`, dark surfaces |
| `--pine` | `#1d3331` | Raised dark surfaces |
| `--cream` | `#f3ead6` | Signs, reading surfaces, text on dark |
| `--ink` | `#1b2422` | Text on cream |
| `--brass` | `#d9a441` | Lines, focus rings, the current station |
| `--tea` | `#5f8a4c` | "Running" |
| `--signal` | `#b5402f` | "Closed", used only for real warnings |

- **The route line is the signature:** one thin brass line runs through every page. It is the elevation profile on the
  ride, the timeline on the history page, the divider on station pages and the route on the ticket.
- The ride is dark and atmospheric. Reading pages are cream and calm, with a dark version (below).
- Yaldevi for signs and headings, at confident sizes. Body text 17-18 px, 60-70 characters per line. Give Sinhala and
  Tamil more line height (about 1.8).
- Motion is slow and has weight, like a train. Nothing bounces.
- Works from 360 px up with no sideways scroll. Use `svh`/`dvh` so phone browser bars do not cover the instrument strip,
  and respect safe-area insets. Tap targets are at least 44 px.

### Light and dark reading pages
Station, map, history, plan, ticket and about pages have a **light / dark / system** switch, defaulting to system. It
is separate from Night train: one is for comfortable reading, the other changes the 3D world. The ride's own interface
always uses the dark surfaces.

Components use semantic tokens, never the raw colours:

| Token | Light | Dark |
| --- | --- | --- |
| `--surface` | `#f3ead6` | `#0f1a1c` |
| `--surface-raised` | `#fbf5e7` | `#1d3331` |
| `--text` | `#1b2422` | `#f3ead6` |
| `--text-soft` | `#4d5a55` | `#b9c2b6` |
| `--line` | `#d9a441` | `#d9a441` |
| `--accent-text` | `#7a5410` | `#e6b95c` |
| `--running` | `#3f6a30` | `#8bb873` |
| `--closed` | `#a03524` | `#ee8d7a` |

- Plain brass is too pale for text on cream: use it for lines and shapes, and `--accent-text` for words.
- Station signs stay cream in both modes, like real enamel signs. The downloaded ticket also looks the same in both.
- Set the mode with a tiny inline script in `<head>` before first paint, so the page never flashes the wrong colour. Put
  `suppressHydrationWarning` on `<html>` only. Set `color-scheme` to match.

## 15. Accessibility and SEO

- Meet WCAG 2.2 AA: contrast, visible focus, full keyboard use, landmarks, one `h1` per page and a skip link.
- Canvases are `aria-hidden`; everything they convey also exists as text. State is never shown by colour alone.
- Announce station arrivals politely through one live region, not every change in altitude.
- `sitemap.ts`, `robots.ts`, JSON-LD (`TouristTrip` on `/`, `TrainStation` on stations), a favicon `icon.svg` (a brass
  arch on night green, clear at 16 px), `apple-icon.tsx`, and `opengraph-image.tsx` for the site and each station.
- `ImageResponse` does not shape Sinhala or Tamil reliably. Look at the result; if it is wrong, use English only in
  those images.
- Without `siteUrl`, fall back to `http://localhost:3000` for `metadataBase` and mention it in the report.

## 16. Project files

- `README.md`: what it is, quick start, scripts, folder tree, and short how-tos: **update the line status**, **add a
  photo**, **correct a fact**, **add a station**.
- `CREDITS.md`: sources, fonts (SIL OFL 1.1) and software.
- `docs/content-style.md`: voice, fact rules, Sinhala notes.
- `.nvmrc`, `.editorconfig`, `.gitignore` (`.env*`, `.next`, `node_modules`, test output), and
  `.github/workflows/ci.yml` (install, lint, typecheck, test, build).
- `package.json` with `"private": true`. Do not add a licence; list that as a decision for me.

## 17. Build order

1. Project setup, tokens, fonts, data files and unit tests for the data.
2. **The ride in grey boxes:** curve, train, scroll, cameras and pacing. Do not go on until scrolling feels good.
3. Captions, station moments and the instrument strip.
4. The land, the bridge, Demodara, themes and weather.
5. Station pages and stepping off and back on.
6. Map, then How It Was Built.
7. Plan, Ticket and About.
8. Night train, the light/dark switch, sound, calm mode, fallbacks, performance, SEO.
9. The checks below.

If time or context runs short, finish stages 1-5 and `/about` properly rather than leaving everything half done, and say
so plainly.

## 18. Checks

1. `npm run typecheck`, `npm run lint`, `npm run test` and `npm run build` all pass. `npm audit --omit=dev` reports no
   vulnerabilities; never use `--force`.
2. **Unit tests:** the `s` → `u` mapping never goes backwards; altitude and distance at each station match section 4;
   the highest point is at Pattipola; the track crosses itself at Demodara with more than 5 units of clearance; every
   claim has a source; every stop has English and Sinhala; the status goes stale after 14 days; the night invitation
   appears only from 18:30 to 05:30 Colombo time, whatever the visitor's own time zone.
3. **Playwright**, at 1440 × 900 and 390 × 844: ride from top to bottom; step off at Ella and return to the same spot;
   collect all five stamps and download the ticket; switch language and reload; switch to Night train and to dark
   pages, reload, and find both remembered with no flash; 404; WebGL disabled; reduced motion; no
   console errors or sideways scroll on any page.
4. **Look at it.** Take screenshots at each station, in the tunnel, on the bridge and in the loop, at both sizes, by
   day and by night, and each reading page in light and dark. Open them and fix what looks wrong: the train off its rails, the camera inside a hill, floating trees, unreadable
   captions, fog hiding everything, broken Sinhala letters.
5. Record draw calls, triangles and frame time at the bridge. If you only had software rendering, say so, and do not
   report those frame rates as real device performance.
6. Re-read every fact on the site against its source.

## 19. Pitfalls

- An opaque `<body>` background hides a canvas with a negative z-index.
- Updating React state on every scroll frame will stutter. Keep progress in a ref or motion value, and write fast-changing
  numbers straight to the DOM.
- `getPointAt` in a loop is slow. Sample the curve into a lookup table once.
- Build track frames from a fixed up vector. Frenet frames will roll the train over.
- Hidden tabs barely run `requestAnimationFrame`, so the first frame must already be correct.
- `localStorage`, `Date` and language choice belong after mount, or hydration will fail. The one exception is the small
  light/dark script in `<head>`.
- In GLSL, `#include <...>` must be alone on its line.
- `100vh` is wrong on phones.
- Do not commit, push, deploy or create files outside the project unless I ask.

## 20. Sources to start from

Use the web for these, not memory:
- Wikipedia: *List of railway stations in Sri Lanka by line*, *Main Line (Sri Lanka)*, *Demodara railway station*,
  *Nine Arch Bridge*, *Pattipola Tunnel*. Follow their references to better sources where you can.
- Line status: ft.lk, dailymirror.lk, dailynews.lk, slrailwayforum.com. Official booking: seatreservation.railway.gov.lk.
- Estate workers' history: academic papers, museum and archive pages.
- Next.js: the docs shipped in `node_modules/next/dist/docs/`. three.js, React Three Fiber, drei and postprocessing:
  their current official docs.

## 21. Final report

Keep it short and factual: what you built, the commands you ran and their results, the decisions you made where the brief
was open, what you could not source or verify, the line status you found and its date, and what I must do by hand: fill
`site.ts`, add photos, have the Sinhala and Tamil checked by a native reader, test on a real phone, choose a licence, and
update the status before launch.
