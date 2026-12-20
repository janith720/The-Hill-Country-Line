// Sinhala needs a native reader's check.
import { comingLaterStations, kandySpur, v1Stations } from '@/data/line'
import type { LineSectionState, LineStatus, Localized } from '@/data/types'

/**
 * Plain helpers for the line status on /plan (PROMPT.md §11) and dates printed on the page and the ticket. Safe on the
 * server: nothing here reads the clock. The stale check itself is `isStale` in `time.ts`, run after mount.
 */

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

const MONTHS_SI = [
  'ජනවාරි',
  'පෙබරවාරි',
  'මාර්තු',
  'අප්\u200Dරේල්',
  'මැයි',
  'ජූනි',
  'ජූලි',
  'අගෝස්තු',
  'සැප්තැම්බර්',
  'ඔක්තෝබර්',
  'නොවැම්බර්',
  'දෙසැම්බර්',
] as const

/** A calendar date in both languages: "19 December 2026" and "2026 දෙසැම්බර් 19". Month is 1-12. */
export function formatDateParts(year: number, month: number, day: number): Localized {
  const en = MONTHS_EN[month - 1]
  const si = MONTHS_SI[month - 1]
  if (!en || !si || !Number.isInteger(year) || !Number.isInteger(day) || day < 1 || day > 31) {
    return { en: '', si: '' }
  }
  return { en: `${day} ${en} ${year}`, si: `${year} ${si} ${day}` }
}

/** An ISO date (YYYY-MM-DD) in both languages, with no time zone involved. Empty strings if it does not parse. */
export function formatIsoDate(iso: string): Localized {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return { en: '', si: '' }
  return formatDateParts(Number(m[1]), Number(m[2]), Number(m[3]))
}

/** The visitor's own calendar date for `date`, in both languages (for the ticket). Call after mount. */
export const formatLocalDate = (date: Date): Localized =>
  formatDateParts(date.getFullYear(), date.getMonth() + 1, date.getDate())

/** A section's state in words; the page always shows the word, never colour alone. */
export const STATE_LABELS: Record<LineSectionState, Localized> = {
  running: { en: 'Running', si: 'දුවනවා' },
  closed: { en: 'Closed', si: 'වහලා' },
  limited: { en: 'Limited', si: 'සීමිතයි' },
}

const knownNames: Localized[] = [...comingLaterStations, ...v1Stations, kandySpur].map((s) => s.name)

/** A station's name in both languages, from line.ts, by its English name. Unknown names keep the English. */
export function stationName(en: string): Localized {
  return knownNames.find((n) => n.en === en) ?? { en, si: en }
}

/** The stations along the status sections in order (Colombo Fort, Rambukkana, ... Badulla), without repeats. */
export function statusStops(sections: LineStatus['sections']): string[] {
  const out: string[] = []
  for (const s of sections) {
    if (out.at(-1) !== s.from) out.push(s.from)
    out.push(s.to)
  }
  return out
}
