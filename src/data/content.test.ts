import { describe, expect, it } from 'vitest'
import { builtChapters, timeline } from './built'
import { stopSlugs } from './line'
import { lineStatus } from './lineStatus'
import { planSections } from './plan'
import { rideCaptions, rideSegments, stationMoments } from './ride'
import { sources } from './sources'
import { stations } from './stations'
import type { Claim, Localized } from './types'

const ids = new Set(Object.keys(sources))
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
const filled = (l: Localized) => l.en.trim() !== '' && l.si.trim() !== ''

function expectKnown(list: string[], where: string) {
  for (const id of list) expect(ids.has(id), `${where}: unknown source "${id}"`).toBe(true)
}

function expectClaim(c: Claim, where: string) {
  expect(c.sources.length, `${where}: claim without a source`).toBeGreaterThan(0)
  expectKnown(c.sources, where)
  expect(filled(c.text), `${where}: claim needs en and si`).toBe(true)
  if (c.attribution) expect(filled(c.attribution), `${where}: attribution needs en and si`).toBe(true)
}

/** Every English string in a value, walking objects and arrays. */
function englishStrings(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) for (const v of value) englishStrings(v, out)
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k === 'en' && typeof v === 'string') out.push(v)
      else englishStrings(v, out)
    }
  }
  return out
}

/** Every Sinhala string in a value. */
function sinhalaStrings(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) for (const v of value) sinhalaStrings(v, out)
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k === 'si' && typeof v === 'string') out.push(v)
      else sinhalaStrings(v, out)
    }
  }
  return out
}

const allContent = { stations, rideCaptions, stationMoments, builtChapters, timeline, planSections, lineStatus }

describe('sources', () => {
  it('ids match their keys and urls are https', () => {
    for (const [key, s] of Object.entries(sources)) {
      expect(s.id).toBe(key)
      expect(s.url).toMatch(/^https:\/\//)
      expect(s.title.trim()).not.toBe('')
    }
  })

  it('line status has sources and a valid date', () => {
    expect(lineStatus.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(lineStatus.sources.length).toBeGreaterThan(0)
    expect(filled(lineStatus.note)).toBe(true)
    const urls = new Set<string>(Object.values(sources).map((s) => s.url))
    for (const s of lineStatus.sources) expect(urls.has(s.url), `status source ${s.url}`).toBe(true)
  })
})

describe('stations content', () => {
  it('has the five stops in route order', () => {
    expect(stations.map((s) => s.slug)).toEqual([...stopSlugs])
  })

  it('every claim and sourced item cites source ids that exist', () => {
    for (const st of stations) {
      const claims: Claim[] = [st.surprise, ...(st.claims ?? [])]
      for (const c of claims) expectClaim(c, st.slug)
      expect(st.sources.length, `${st.slug}: sources`).toBeGreaterThan(0)
      expectKnown(st.sources, st.slug)
      for (const w of st.windowView) {
        expect(w.sources.length, `${st.slug}: window view without a source`).toBeGreaterThan(0)
        expectKnown(w.sources, `${st.slug} window`)
      }
      if (st.food) {
        expect(st.food.sources.length, `${st.slug}: food without a source`).toBeGreaterThan(0)
        expectKnown(st.food.sources, `${st.slug} food`)
      }
      for (const n of st.nearby) {
        expect(n.sources.length, `${st.slug}: nearby without a source`).toBeGreaterThan(0)
        expectKnown(n.sources, `${st.slug} nearby`)
      }
    }
  })

  it('every stop has English and Sinhala for name, tagline and story', () => {
    for (const st of stations) {
      expect(filled(st.name), `${st.slug} name`).toBe(true)
      expect(st.name.ta.trim(), `${st.slug} Tamil name`).not.toBe('')
      expect(filled(st.tagline), `${st.slug} tagline`).toBe(true)
      expect(st.story.length, `${st.slug} story`).toBeGreaterThanOrEqual(2)
      expect(st.story.length, `${st.slug} story`).toBeLessThanOrEqual(4)
      for (const p of st.story) expect(filled(p), `${st.slug} story`).toBe(true)
    }
  })

  it('every disputed or legend claim in a story is placed on a story paragraph (for its badge)', () => {
    for (const st of stations) {
      for (const c of st.claims ?? []) {
        if (c.kind === 'fact') continue
        expect(c.paragraph, `${st.slug}: ${c.text.en}`).toBeDefined()
        expect(c.paragraph!, `${st.slug}: ${c.text.en}`).toBeGreaterThanOrEqual(0)
        expect(c.paragraph!, `${st.slug}: ${c.text.en}`).toBeLessThan(st.story.length)
      }
    }
  })

  it('stories are 120-180 English words', () => {
    for (const st of stations) {
      const n = st.story.reduce((sum, p) => sum + words(p.en), 0)
      expect(n, `${st.slug} story words`).toBeGreaterThanOrEqual(120)
      expect(n, `${st.slug} story words`).toBeLessThanOrEqual(180)
    }
  })

  it('has three window views, up to three nearby places, and no photos yet', () => {
    for (const st of stations) {
      expect(st.windowView).toHaveLength(3)
      expect(st.nearby.length).toBeGreaterThan(0)
      expect(st.nearby.length).toBeLessThanOrEqual(3)
      for (const w of [...st.windowView, ...st.nearby]) expect(filled(w.text)).toBe(true)
    }
  })
})

describe('ride', () => {
  const sorted = [...rideCaptions].sort((a, b) => a.sStart - b.sStart)

  it('captions are at most 35 English words, filled in both languages', () => {
    for (const c of rideCaptions) {
      expect(words(c.text.en), `${c.id} words`).toBeLessThanOrEqual(35)
      expect(filled(c.text), c.id).toBe(true)
      if (c.nightText) {
        expect(words(c.nightText.en), `${c.id} night words`).toBeLessThanOrEqual(35)
        expect(filled(c.nightText), `${c.id} night`).toBe(true)
      }
    }
  })

  it('captions sit inside 0-1 and never overlap', () => {
    for (const c of sorted) {
      expect(c.sStart).toBeGreaterThanOrEqual(0)
      expect(c.sEnd).toBeLessThanOrEqual(1)
      expect(c.sEnd).toBeGreaterThan(c.sStart)
    }
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i]!.sStart, `${sorted[i - 1]!.id} overlaps ${sorted[i]!.id}`).toBeGreaterThanOrEqual(
        sorted[i - 1]!.sEnd,
      )
    }
  })

  it('has no caption inside the Summit Tunnel', () => {
    for (const c of rideCaptions) expect(c.sEnd <= 0.205 || c.sStart >= 0.245, c.id).toBe(true)
  })

  it('captions that state a fact cite real sources', () => {
    for (const c of rideCaptions) {
      if (c.claimKind) expect(c.sources?.length ?? 0, `${c.id} needs sources`).toBeGreaterThan(0)
      expectKnown(c.sources ?? [], c.id)
    }
  })

  it('has one station moment per stop, matching the pacing table', () => {
    const expected: Record<string, [number, number]> = {
      'nanu-oya': [0, 0.06],
      pattipola: [0.16, 0.2],
      ella: [0.42, 0.47],
      demodara: [0.63, 0.67],
      badulla: [0.95, 1],
    }
    expect(stationMoments.map((m) => m.slug)).toEqual([...stopSlugs])
    for (const m of stationMoments) {
      expect([m.sStart, m.sEnd], m.slug).toEqual(expected[m.slug])
      expect(filled(m.line), m.slug).toBe(true)
      expect(m.sources.length, m.slug).toBeGreaterThan(0)
      expectKnown(m.sources, m.slug)
    }
  })

  it('segments cover 0-1 without gaps or overlaps', () => {
    expect(rideSegments[0]!.sStart).toBe(0)
    expect(rideSegments.at(-1)!.sEnd).toBe(1)
    for (let i = 1; i < rideSegments.length; i++) expect(rideSegments[i]!.sStart).toBe(rideSegments[i - 1]!.sEnd)
  })
})

describe('how it was built', () => {
  it('has the four chapters, every claim sourced', () => {
    expect(builtChapters.map((c) => c.id)).toEqual(['loop', 'nine-arches', 'people', 'repair'])
    for (const ch of builtChapters) {
      expect(filled(ch.title) && filled(ch.lede), ch.id).toBe(true)
      expectKnown(ch.sources, ch.id)
      const claims = [
        ...(ch.steps ?? []).map((s) => s.claim),
        ...(ch.records ?? []),
        ...(ch.told ?? []),
        ...(ch.body ?? []),
        ...(ch.legend ? [ch.legend] : []),
      ]
      expect(claims.length, ch.id).toBeGreaterThan(0)
      for (const c of claims) expectClaim(c, ch.id)
    }
  })

  it('labels the legends and the disputed bridge date', () => {
    const loop = builtChapters.find((c) => c.id === 'loop')!
    expect(loop.steps).toHaveLength(3)
    expect(loop.legend?.kind).toBe('legend')
    const arches = builtChapters.find((c) => c.id === 'nine-arches')!
    expect(arches.records?.length).toBeGreaterThan(0)
    expect(arches.told?.length).toBeGreaterThan(0)
    expect(arches.body?.some((c) => c.kind === 'disputed' && /1919/.test(c.text.en) && /1921/.test(c.text.en))).toBe(
      true,
    )
  })

  it('timeline has the brief years, sourced, with Nawalapitiya and Bandarawela disputed', () => {
    expect(timeline.map((t) => t.year)).toEqual([1864, 1867, 1874, 1885, 1894, 1921, 1924, 2025, 2026])
    for (const t of timeline) {
      expect(t.sources.length, `${t.year}`).toBeGreaterThan(0)
      expectKnown(t.sources, `${t.year}`)
      expect(filled(t.text), `${t.year}`).toBe(true)
    }
    expect(timeline.find((t) => t.year === 1874)?.kind).toBe('disputed')
    expect(timeline.find((t) => t.year === 1894)?.kind).toBe('disputed')
  })
})

describe('plan', () => {
  it('every plan item is filled and cites real sources', () => {
    for (const sec of planSections) {
      expect(filled(sec.title), sec.id).toBe(true)
      for (const item of sec.items) {
        expect(filled(item.text), sec.id).toBe(true)
        expectKnown(item.sources, sec.id)
      }
    }
  })

  it('links to the official booking site and the 1971 hotline, and publishes no fares', () => {
    const urls = planSections.flatMap((s) => s.links ?? []).map((l) => l.url)
    expect(urls).toContain('https://seatreservation.railway.gov.lk')
    expect(urls).toContain('tel:1971')
    for (const t of englishStrings(planSections)) expect(t, 'no fares').not.toMatch(/\bRs\.?\s?\d|LKR\s?\d|rupees/i)
  })
})

describe('voice and script', () => {
  it('uses no brochure words in any English text', () => {
    const banned = /hidden gem|breathtaking|paradise|must-see|must see/i
    for (const t of englishStrings(allContent)) expect(t, t).not.toMatch(banned)
  })

  it('never calls the status "live"', () => {
    expect(lineStatus.note.en).not.toMatch(/\blive\b/i)
  })

  it('Sinhala rakaransaya and yansaya carry a zero-width joiner', () => {
    // After these consonants, ් + ර / ය is meant as a conjunct (ප්‍ර, ශ්‍රී, ව්‍ය...) and needs U+200D. Others, such as
    // ම් in දුම්රිය, spell the virama out on purpose, and repaya (ර්ග) takes no joiner.
    const missing = /[කගතදධපබශව]\u0DCA[\u0DBA\u0DBB]/
    for (const t of sinhalaStrings(allContent)) expect(t, t).not.toMatch(missing)
  })
})
