# Content style

How the words on Udarata are written. The brief is `PROMPT.md` (§1 voice, §4 facts, §5 content model); research notes
and sources are in `docs/research.md`. All content lives in `src/data/`.

## Voice

Write like a well-read local friend in the next seat: warm, plain and specific.

- Short sentences. One idea each. Concrete nouns (a turntable, a line room, 120 feet of track) over adjectives.
- Say what happened and let the reader feel it. No decoration, especially in the chapter on the workers.
- Never use brochure words: "hidden gem", "breathtaking", "paradise", "must-see". A test checks every English string.
- Say "we could not confirm" when we could not. An honest gap is better than a smooth guess.
- Ride captions: at most 35 English words, one at a time. Station stories: 120-180 English words in 2-4 short paragraphs.
- Never call the train status "live".

## Facts

- **Only two places for facts:** the figures in `PROMPT.md` §4 and the items in `docs/research.md`. Anything marked
  UNSOURCED there stays out.
- **Every claim has a `kind`:**
  - `fact`: a source states it and no source we found disagrees.
  - `disputed`: sources disagree. Say so plainly and give both ("1919 in some sources, 1921 in others"). Current
    disputes: the Nine Arch Bridge completion date (1919 / 1921), the Demodara tunnel length (320 m / 126.79 m),
    Nawalapitiya (1874 / 1884), Bandarawela (1894 / 1893), the date of Marwood's report (1922 / 1923), and the cyclone
    damage counts.
  - `legend`: a story people tell with no documented evidence (the turban at Demodara, P. K. Appuhami at the bridge, the
    Buddha's visit to Muthiyangana). Tell it, and label it.
- **Every claim has sources:** ids from `src/data/sources.ts`, whose titles and URLs match `docs/research.md` §0. Tests
  fail on an unknown id.
- **Attribute** claims that are someone's opinion or a popular saying with the `attribution` field: "the only one of its
  kind in the world" (Wikipedia's "considered"; eLanka credits tourists), "no steel" (popular accounts; Wikipedia calls
  it a rumour), estimates of deaths on the walk from Mannar (Exeter; Jamhoor, an advocacy publication).
- **Estimates are estimates.** Give the range and who made it, and say when a figure covers another place or period
  (the Amnesty 2026 report covers Galle and Matara, not this line).
- **Never invent** people, quotes, dates, timetables, fares or temperatures. Plan Your Trip links to the official booking
  site and the 1971 hotline instead of listing times or prices.
- Elevation and distance come from `src/data/line.ts` only. Station files take them with `stopFigures(slug)`.
- Train sides: only where a source gives one (`side: 'left'`, Nanu Oya to Ella, "travelling towards Badulla"). We could
  not confirm a side for Ella to Badulla, and we say so.
- `food` is optional. Where no local food is sourced (Nanu Oya, Demodara, Badulla), leave it out.
- Plain safety and etiquette advice (do not walk on the track, ask before photographing anyone) carries `sources: []`
  and is never dressed up as a sourced rule.
- Write in your own words. Do not copy or closely follow a source's sentences.

## Sinhala

- Every English string has a Sinhala version (Tamil covers station names only in v1). Each content file opens with
  "Sinhala needs a native reader's check", and it does: have a native reader go through it before launch.
- **Register:** natural, spoken-style modern Sinhala, not a word-for-word translation. Prefer everyday words and
  sentence shapes people use when talking ("කෝච්චිය", "ඉඳන්", "වෙනකල්", "තියෙනවා") over formal written forms, while
  keeping the polite "ඔබ" for the reader. Proper names keep their usual Sinhala form (ආරුක්කු නවයේ පාලම, පුංචි ශ්‍රී
  පාදය); a term without a settled Sinhala form may keep the English in brackets.
- **Conjuncts:** rakaransaya and yansaya need a zero-width joiner (U+200D) between the al-lakuna and the letter:
  ශ්‍රී, ප්‍රදේශය, ද්‍රව්‍ය, ව්‍යාපාරය, මධ්‍යම. Repaya (ර්ග in මාර්ගය) takes no joiner, and a virama that is meant
  to show stays bare (දුම්රිය). A unit test checks the common conjunct consonants.
- **Names:** use the verified forms in `docs/research.md` §1 (for example පට්ටිපොල with a dental ල). Tamil names are left
  empty where unsourced; பட்டிப்பொலை for Pattipola is weakly sourced and flagged in the code.
- **Markup:** set `lang="si"` (or `lang="ta"`) on every block of Sinhala or Tamil, including single names on a station
  sign, and update `<html lang>` when the language changes. Give Sinhala and Tamil a line height of about 1.8.
