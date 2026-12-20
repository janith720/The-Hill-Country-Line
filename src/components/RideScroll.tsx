'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect } from 'react'
import { sToU } from '@/lib/pacing'
import { scrollRange, scrollToProgress, STOP_S } from '@/lib/rideNav'
import { ride, setScrollProgress, snapTrainTo } from '@/lib/rideStore'

/**
 * Where the visitor left the ride, by history entry (Navigation API key), so Back and Forward return to that exact
 * spot. The router renders the restored page inside its own history listeners, before any listener of ours could
 * run, so the entry key is what tells a return by Back from a new visit to `/#slug`.
 */
const resumeByEntry = new Map<string, number>()

function entryKey(): string | null {
  const nav = (window as Window & { navigation?: { currentEntry?: { key: string } | null } }).navigation
  return nav?.currentEntry?.key ?? null
}

function stopFromHash() {
  const slug = safeDecode(window.location.hash.slice(1))
  return slug ? STOP_S.find((st) => st.slug === slug) : undefined
}

/**
 * Where the ride stands when it is shown: after Back or Forward, where the visitor left that history entry; on a
 * `/#slug` link (a deep link, or "Return to the train"), parked at that stop's dwell centre; on any other return,
 * where the visitor left the ride; on a first visit, wherever the page is scrolled. Null means "read the scroll".
 */
function arrival(key: string | null): { s: number; u: number } | null {
  const back = key === null ? undefined : resumeByEntry.get(key)
  if (back !== undefined) return { s: back, u: sToU(back) }
  const stop = stopFromHash()
  if (stop) return { s: stop.s, u: stop.u }
  if (ride.resumeS !== null) return { s: ride.resumeS, u: sToU(ride.resumeS) }
  return null
}

/** Scroll to s and put the train at u at once: no spring, and the next frame snaps camera and theme too. */
function placeAt(s: number, u: number) {
  window.scrollTo({ top: s * scrollRange(), behavior: 'instant' })
  setScrollProgress(s)
  snapTrainTo(u)
}

/**
 * Drives the ride from native scrolling (PROMPT.md §6): one passive scroll listener (plus resize) writes s into the
 * ride store. Never prevents wheel or touch and never snaps. Also handles `/#slug` deep links, returning to the ride
 * from a station page (routes stay alive in `<Activity>`, so this runs on every return, not only on first mount),
 * the Back button, and the `[` / `]` keys. Renders nothing.
 */
export function RideScroll() {
  const pathname = usePathname()

  // Arrival, before paint. Next's router may scroll after this (to the top, or to the #slug section's top) and the
  // browser restores its own scroll on Back, so hold the position once more after the commit and on the next frame.
  useLayoutEffect(() => {
    if (pathname !== '/') return
    const key = entryKey()
    const target = arrival(key)
    if (target) placeAt(target.s, target.u)
    else {
      setScrollProgress(window.scrollY / scrollRange())
      snapTrainTo(ride.targetU)
    }
    let live = true
    const hold = () => {
      if (live && target && Math.abs(window.scrollY - target.s * scrollRange()) > 1) placeAt(target.s, target.u)
    }
    queueMicrotask(hold)
    const raf = requestAnimationFrame(hold)
    return () => {
      live = false
      cancelAnimationFrame(raf)
      // Leaving the ride (stepping off, or any other page): remember the spot for coming back.
      ride.resumeS = ride.s
      if (key !== null) resumeByEntry.set(key, ride.s)
    }
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrollProgress(window.scrollY / scrollRange())

    // A hash typed or followed on the ride itself: park at that stop. Back and Forward to an entry the visitor has
    // already ridden from return to where they were instead.
    const onHash = () => {
      if (resumeByEntry.has(entryKey() ?? '')) return
      const stop = stopFromHash()
      if (stop) placeAt(stop.s, stop.u)
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '[' && e.key !== ']') return
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
      const t = e.target
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      const s = window.scrollY / scrollRange()
      const eps = 0.002
      const next =
        e.key === ']'
          ? STOP_S.find((st) => st.s > s + eps)
          : [...STOP_S].reverse().find((st) => st.s < s - eps)
      if (!next) return
      scrollToProgress(next.s)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return null
}

function safeDecode(v: string): string {
  try {
    return decodeURIComponent(v)
  } catch {
    return v
  }
}
