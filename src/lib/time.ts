/**
 * Time helpers that use Asia/Colombo through Intl, so they give the same answer whatever the host's time zone.
 * Call these after mount on the client (PROMPT.md §19).
 */

const COLOMBO = 'Asia/Colombo'

let timeFmt: Intl.DateTimeFormat | undefined
let dateFmt: Intl.DateTimeFormat | undefined

const part = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): number =>
  Number(parts.find((p) => p.type === type)?.value ?? NaN)

/** Minutes after midnight in Colombo for `date`. */
export function colomboMinutes(date: Date): number {
  timeFmt ??= new Intl.DateTimeFormat('en-GB', { timeZone: COLOMBO, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  const parts = timeFmt.formatToParts(date)
  return (part(parts, 'hour') % 24) * 60 + part(parts, 'minute')
}

const NIGHT_START = 18 * 60 + 30
const NIGHT_END = 5 * 60 + 30

/** True from 18:30 (inclusive) to 05:30 (exclusive), Colombo time. */
export function isNightInColombo(date: Date): boolean {
  const m = colomboMinutes(date)
  return m >= NIGHT_START || m < NIGHT_END
}

/** The calendar date in Colombo, as days since the Unix epoch. */
function colomboDayNumber(date: Date): number {
  dateFmt ??= new Intl.DateTimeFormat('en-GB', { timeZone: COLOMBO, year: 'numeric', month: '2-digit', day: '2-digit' })
  const parts = dateFmt.formatToParts(date)
  return Date.UTC(part(parts, 'year'), part(parts, 'month') - 1, part(parts, 'day')) / 86_400_000
}

function isoDayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y ?? NaN, (m ?? NaN) - 1, d ?? NaN) / 86_400_000
}

/** Whole calendar days from `checkedOn` (YYYY-MM-DD) to `now`, by the Colombo calendar. */
export function daysSince(checkedOn: string, now: Date): number {
  return colomboDayNumber(now) - isoDayNumber(checkedOn)
}

/** True when `checkedOn` is more than `days` days old. An unparseable date counts as stale. */
export function isStale(checkedOn: string, now: Date, days = 14): boolean {
  const age = daysSince(checkedOn, now)
  return !Number.isFinite(age) || age > days
}
