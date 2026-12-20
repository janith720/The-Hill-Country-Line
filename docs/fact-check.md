# Fact check (stage 9, PROMPT.md §18.6)

Done 2026-12-20. Every factual English string in `src/data/` was read against its cited sources. Each source below was
opened that day unless marked. Verdicts: **ok**, **reworded**, **removed**, **re-kinded**. Every changed English string
has new Sinhala to match (marked "si" below). **All new Sinhala needs a native reader's check.**

## Changes

| # | Where | Claim (before) | Source checked | Verdict |
| --- | --- | --- | --- | --- |
| 1 | ride.ts `loop` caption | "From inside the train you hardly notice it turning." | elanka-demo: the loop "cannot be seen properly while traveling in a train"; best from a higher viewpoint or a nearby mountain. Nothing says you don't feel the turn. | **reworded**: "One writer says you cannot really see its shape from inside the train." (si) |
| 2 | demodara.ts surprise | "you hardly notice the loop … best seen from a nearby hill" | elanka-demo, as above | **reworded**: "you cannot see the loop properly, one writer says. It shows best from higher ground, such as a nearby hill." (si; attribution kept) |
| 3 | demodara.ts story ¶3 | "The first train reached Demodara on 21 March 1921." | wp-demo infobox: opened 21 March 1921 (its categories say 1923). Lankapradeepa: the first train arrived that day. PROMPT §4: the station opened that day. | **reworded**: "Demodara station opened on 21 March 1921." (si) |
| 4 | demodara.ts claim | "opened … when the first train reached Demodara" | as above | **reworded**: opening credited to Wikipedia, first-train arrival credited to Lankapradeepa (si) |
| 5 | built.ts loop "The result" | "The first train reached Demodara on 21 March 1921." | as above | **reworded**: "The station opened on 21 March 1921." (si) |
| 6 | built.ts timeline 1921 | "The first train reaches Demodara on 21 March, by way of the loop." | as above | **reworded**: "Demodara station, on the loop, opens on 21 March." (si) |
| 7 | demodara.ts story ¶2 + claim | "Sinhala speakers call it the Demodara getaya, the knot." | lankapradeepa: "popularly known as the Demodara Getaya or Demodara Loop", Sinhala දුම්රිය ගැටය. It gives no gloss and says nothing about who uses the name. | **reworded** (name kept; "Sinhala speakers" and "the knot" dropped): "The loop is popularly known as the Demodara getaya." (si) |
| 8 | demodara.ts "only one" claim | kind `disputed`, `paragraph: 3`, so Legend and Disputed badges stacked on ¶3 | wp-demo: "considered the only loop in the world with a railway station situated exactly over a tunnel"; elanka-demo: "According to tourists … the only such kind of station in the world" | **re-kinded** to an attributed `fact` (text: "Wikipedia says Demodara is 'considered' …", `attribution` kept, `paragraph` removed). Badges only show for non-fact claims with a `paragraph`, so ¶3 now shows only the Legend badge. ¶4 re-ordered: the Wikipedia sentence first, the legend last, so the badge sits next to the legend. (si) |
| 9 | built.ts loop body | same "only one" claim, kind `disputed` | as above | **re-kinded** to `fact` with `attribution` (not a disagreement between sources) |
| 10 | demodara.ts legend claim; built.ts loop legend | "Another version makes him a farmer." | wp-demo and elanka-demo give only the kangany version. The farmer version came from a tourism site that is not in sources.ts. | **removed**. The built legend now ends "We could not find a written record behind the story." Its unrelated `st-1999` and `lankapradeepa` source ids were removed. (si) |
| 11 | demodara.ts window | "Tea estates on the slopes along this part of the line." | dm-ditwah describes tea estates along the upcountry route in general, not at Demodara | **reworded**: "Tea estates on the slopes, as along much of the upcountry line." (si) |
| 12 | built.ts timeline 1885 | "It stays the end of the line for about eight years." | wp-noa: opened 20 May 1885, terminus of a 31 km Hatton–Nanu Oya line, extended to Bandarawela 1893. wp-main and fibis: Bandarawela 1894. No source says "eight years": that was our own arithmetic. | **reworded**: "…at the end of a section from Hatton. It stays the end of the line until the line is carried on towards Bandarawela." Sources now include wp-main and fibis. (si) |
| 13 | nanu-oya.ts story ¶2 + claim | "for about eight years they went no further" | as above | **reworded**: "…until the line was carried on towards Bandarawela in the 1890s". The claim gives "1893 or 1894, sources differ". wp-main and fibis added. (si) |
| 14 | ride.ts `ridges` caption, pattipola.ts nearby Ohiya | "Ohiya, the third highest station", cited to ta-ohiya | ta-ohiya gives only an elevation (1774 m), no rank. **wp-ohiya** (en Wikipedia "Ohiya", newly opened): "It is the third highest railway station of Sri Lanka", and a "gateway to the National Park". | **ok, re-sourced** to new source `wp-ohiya` (added to sources.ts, research.md §0, about.ts sourceGroups) |
| 15 | pattipola.ts nearby Ohiya | "the southern way into Horton Plains" (wp-hp) | wp-hp gives no entrances or directions; wp-ohiya says "gateway" | **reworded**: "a gateway to Horton Plains" (si) |
| 16 | pattipola.ts story ¶4 | "To the south is Horton Plains … Pattipola is its northern way in." | wp-hp: no direction or entrance. Research had it only from search snippets. **st-horton** (Sunday Times, 5 Jul 2026, newly added) describes the road between Pattipola station and the park's entry gate. | **reworded**: "Close by is Horton Plains … A road runs from Pattipola station to the park's entry gate." New sourced claim and source `st-horton`. (si) |
| 17 | pattipola.ts window | "By late afternoon Pattipola can sit in thick cloud." | st-tunnel: the town was "covered in thick mist by 5 p.m." (the author's 1981 account, not a general rule) | **reworded**: "The engineer who worked here in 1981 found Pattipola in thick mist by 5 p.m." (si) |
| 18 | nanu-oya.ts story ¶1 | "The name comes from a stream, the Nanu Oya" | wp-nanuoya: the stream rises on Pidurutalagala and was dammed in 1873. It does not say the place is named after it. | **reworded**: "It shares its name with a stream…" (si) |
| 19 | nanu-oya.ts story ¶3, window | tea on steep ground, terraced vegetables "lower down" / "on the lower ground" | wp-ne: terraces of potatoes, carrots and leeks "interspersed with tea bushes on the steeper slopes" | **reworded**: tea on the steeper slopes, terraces "in between" (si) |
| 20 | built.ts people | "around Kadugannawa, one history says, many lives were lost" | fibis: "malaria so infested the district that many lives were sacrificed", in the Colombo–Kandy works generally. It names no place. | **reworded**: "one history says malaria was so bad along the route that many lives were lost" (si) |
| 21 | ella.ts story ¶4 + claim | "that income was hit hard"; "cut the income Ella earned" | dm-ditwah: thousands of foreign tourists rode the train to Ella; the service was "a source of colossal foreign exchange", now disrupted. Nothing on Ella's own income. | **reworded**: "the tourist trains to Ella stopped with them" / "stopped the trains that had brought thousands of foreign tourists to Ella" (si) |
| 22 | badulla.ts story ¶3 + claim | Welekade Market "finished/completed in 1889" | wp-bad: "a historic building, built in 1889" | **reworded**: "dates from 1889" / "was built in 1889" (si) |
| 23 | badulla.ts nearby Dunhinda | "'dun', spray" | wp-dun: *dun* means mist or smoke, after the spray at the base | **reworded**: "the Sinhala 'dun', mist or smoke, for the spray at its foot" (si) |
| 24 | plan.ts safety | "a visitor leaning out between Badulla and Hali-Ela was killed" | dm-death: she was "hanging onto the footboard" and "struck a rock" | **reworded**: "a visitor riding on the footboard … hit a rock and was killed" (si) |
| 25 | plan.ts safety | "Guides say … tunnels have no warning signs" | st-selfie: a guide names rocks and earth banks; the report itself (not a guide) says there are "no clear warning signs of such dangerous locations including tunnels" | **reworded** to separate the two (si) |
| 26 | lineStatus.ts | checkedOn 2026-12-19 | re-checked all four sections on 2026-12-20 (see below) | **ok, re-dated** to 2026-12-20. No state or note change. |

## Checked and left as they are (ok)

- **Demodara:** gradient 1 in 44 (wp-demo, st-1999, lankapradeepa); loop about 900 m (wp-demo, lankapradeepa); tunnel
  directly beneath the station (wp-demo; so-2009: 100 ft below); tunnel length disputed 320 m / 126.79 m (wp-demo,
  elanka-demo / lankapradeepa); turban legend (wp-demo, elanka-demo); the 1892 "Demodera Loop" report on the Bandarawela
  extension (st-1999).
- **Pattipola:** highest station, opened 1893, one platform with a loop siding, village of 1,990 in 2015 mostly in Badulla
  District (wp-ppl, wp-ppl-v); Summit Tunnel 321.95 m, highest and third longest, about 3 km from the station, opened 1894
  (wp-tun); Central/Uva boundary, rain at one end and sun at the other, 1951 collapse after a small charge to shift a
  boulder, rail arches, the warning about heads and hands, the 1981 repair led by the author (st-tunnel); Horton Plains
  cloud forest, World's End 870 m, Baker's Falls, sambar, World Heritage 2010, mist in the wet season and drier from January
  to March (wp-hp); Ambewela grassland, herds, milk powder factory (wp-amb).
- **Nanu Oya:** 20 May 1885, Hatton section, 1903 narrow-gauge branch (fibis: 1903-04), closed after a 1948 decision, rails
  removed (wp-noa, fibis, so-2009); Lake Gregory, Victoria Park, Hakgala on the Badulla road, Pidurutalagala (wp-ne,
  wp-nanuoya); the 120 ft washout near the 134th mile post (nf-jun18), at Parakumpura, rebuilt by NBRO and a private firm,
  seven months (hiru-jun20).
- **Ella:** station opened July 1918, 1,041 m, 2012 census figures, Little Adam's Peak 1,141 m south-east, Ravana Ella 25 m
  about 6 km (wp-ella). The name: Wikipedia glosses ඇල්ල as "fall". "The Sinhala word for a waterfall" is kept as a fair
  reading. 2026 study: 160 participants, livelihoods, crowding at Ella Rock and the bridge, waste, weak governance
  (sjp-ella); curd and treacle (st-meekiri); sitting on the left from Nanu Oya to Ella (salt: right until Nuwara Eliya, then
  left; resp: left from Nuwara Eliya to Ella).
- **Nine Arch Bridge:** dimensions, curve, materials, Marwood and Cole Bowen, the report dated 1922 or 1923, Appuhami
  legend, the steel rumour (attributed), gazette 1 Feb 2023, "Bridge in the Sky" (wp-nine); 1919 or 1921 (disputed).
- **Badulla:** passenger trains 5 Feb 1924, official opening 5 Apr 1924, three platforms, turntable (wp-bad-st, so-2009);
  Uva capital, a local prince under Kandy, isolated until the mid-19th-century roads (wp-bad); Muthiyangana in the town
  centre, Solosmasthana, the Indaka legend, not in the main chronicles (wp-muth); St Mark's 25 Apr 1857, Rogers, at least
  1,400 elephants "said to", lightning at Haputale 1845, bell tower 1921, protected 2008 (wp-stmark); Dunhinda 64 m, 5-6 km,
  1 km path, November to March (wp-dun).
- **History and timeline:** 27 Dec 1864, Kandy 1867, Nawalapitiya 1874/1884 (disputed), Bandarawela 1894/1893 (disputed),
  gauge, tea and coffee (wp-main, fibis, so-2009, st-1999); planters asked for the line (st-1999: "European planters").
- **People chapter:** 3,000 men, scarce labour, south India, cholera and malaria (newsin); the 1827 recruitment, Mannar,
  Kurunegala and Matale camps, deaths in the first months (wp-itamil); 238 km, the museum (2007, five line rooms, 10 by
  12 ft) (caravan); 1830s-1930s, 20-40% (exeter); 160,000 (jamhoor, attributed); kangany and debt, coffee rust 1869, Taylor
  1867 (exeter, jamhoor); more than 700,000 left stateless, 1952, the 1964 and 1974 pacts, 2003 (wp-cit); Amnesty: 45
  estates, Galle and Matara, 27 May 2026 (amnesty).
- **Repair chapter:** tunnels damaged, 39 trains (st-ruins); Black Bridge, 70% (dm-ditwah); 32 vs 198 locations and
  US$300 million (st-may10, st-aug; disputed); Badulla–Ambewela after 23 days (nf-amb); 20 June 2026 reopening and four
  trips a day (nf-jun18, hiru-jun20).
- **Plan:** classes (seat61); Nanu Oya 6 km (seat61), 8 km (wp-ne, ct-dec14), 10 km and 20 min by tuk-tuk (gecko-kandy);
  Kandy buses about 4 h, taxi 2h45-3h (gecko-kandy); car or bus from Kandy, avoid tight connections, warning about
  unofficial booking sites (ct-dec14); booking 30 days ahead, 5 seats, NIC or passport (slr-faq); 1971 in Sinhala, Tamil and
  English for schedules, reservations and fares (ad-1971); footboard riding prohibited, no liability (dm-footboard);
  climate (ctt-ne, ctt-bad).
- **line.ts names:** match research.md §1 (si-list, Tamil Wikipedia). No change.
- **about.ts:** factual lines (the 292.3 km note, the Wikipedia list, OSM/ODbL) are ok.

## Line status, re-checked 2026-12-20

Searched for changes since 2026-12-19 in national newspapers (Ada Derana, Daily Mirror, Daily FT, Newswire, The Morning,
Sunday Times, Daily News) and SL Railway Forum. **No change found.**

| Section | State | Newest evidence |
| --- | --- | --- |
| Colombo Fort – Rambukkana | running | slrf (checked 19 Dec 2026, 10:56): Colombo trains run "only as far as Rambukkana"; ct-dec14 (status as of 13 Dec) |
| Rambukkana – Kandy | closed | slrf: "on going repairs" since 11 Dec; ct-dec14: Rambukkana–Gampola suspended since 25 Oct (nw-oct25), and Peradeniya–Kandy closed while the Black Bridge is unfinished |
| Kandy – Nanu Oya | closed | slrf: closed since 11 Dec; ct-dec14: Gampola–Nawalapitiya and Hatton–Nanu Oya under repair |
| Nanu Oya – Badulla | running | slrf (two trains each way daily, plus the Ella Odyssey on Wednesdays); ad-dec9, morning-dec9 (normal after the 8 Dec slip) |

- Targets are unchanged: 15 January 2027 (ft-dec5, nw-dec4; Ada Derana 4 Dec 2026, adaderana.lk/news/252725, says the
  same) and Kandy in Q1 2027 / Badulla by mid-2027 (ad-budget, 12 Nov 2026). No report reaffirms or replaces them after
  19 Dec.
- **Conflict noted, not adopted:** some travel blogs (checked 15 and 17 Dec) say a Colombo train runs as far as Gampola.
  No national newspaper confirms a restart of Rambukkana–Gampola after 25 October. Either way Peradeniya–Kandy stays
  closed, so the Rambukkana–Kandy section is correctly "closed".
- Still no official Sri Lanka Railways notice for the December closures could be found.

## Could not verify

- A source for the farmer version of the Demodara legend (removed).
- Who uses the name "Demodara getaya", and its meaning: Lankapradeepa gives the name only.
- Atmospheric lines in ride.ts with no source behind them: "on a clear day the hills fall away in long blue layers",
  "a few lamps mark the estate houses on the slopes" (ridges night text), and "as the lamps come on" (valley). They
  describe the stylised scene, not facts, but they sit in captions marked `claimKind: 'fact'` for their station facts.
  Left as they are; flag for review.
- Not re-opened today (they were opened on 2026-12-19 for research.md and nothing in their wording was in question):
  nf-ditwah, nf-allstop, nf-jun20, nw-sep28, ad-oct2, nw-oct25, ad-dec8, ad-dec9, morning-dec9, iesl-tunnel, dm-nine-2024,
  ad-leak, gecko-col, serendib, resp, slr-book, wp-list, si-list and the Tamil Wikipedia name pages.

## Follow-ups outside src/data (for the main session / agent 9b)

- `e2e/plan.spec.ts` line 62 hard-codes `expect(checkedText).toBe('19 December 2026')`. With checkedOn now 2026-12-20 it
  must read `'20 December 2026'`. (The other date checks there are computed from checkedOn.)
- `CREDITS.md` lists sources from sources.ts and about.ts: add `wp-ohiya` and `st-horton` under "Places along the way".
