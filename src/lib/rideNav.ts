import { stopStations } from '@/data/line'
import { uToS } from './pacing'
import { getRideSnapshot } from './rideStore'

/** Scroll progress at each stop's dwell centre, in ride order. */
export const STOP_S: readonly { slug: string; u: number; s: number }[] = stopStations.map((st) => ({
  slug: st.slug ?? st.id,
  u: st.u,
  s: uToS(st.u),
}))

/** Pixels of scrolling for s = 0..1 on the ride page. */
export const scrollRange = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)

/** Current scroll progress on the ride page, 0..1. */
export const readScrollProgress = () => {
  const s = window.scrollY / scrollRange()
  return s < 0 ? 0 : s > 1 ? 1 : s
}

/** Scroll the ride to progress `s`, smoothly unless the visitor asks for reduced motion or calm mode is on (or
 * `instant` is set). */
export function scrollToProgress(s: number, instant = false) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || getRideSnapshot().calm
  window.scrollTo({ top: s * scrollRange(), behavior: instant || reduce ? 'instant' : 'smooth' })
}

/** Scroll the ride to a stop's dwell centre (the strip's station links and the `[` / `]` keys). False if unknown. */
export function scrollToStop(slug: string): boolean {
  const stop = STOP_S.find((st) => st.slug === slug)
  if (!stop) return false
  scrollToProgress(stop.s)
  return true
}
