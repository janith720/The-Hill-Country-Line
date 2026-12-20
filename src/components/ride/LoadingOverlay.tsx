'use client'

import { useEffect, useRef } from 'react'
import { site } from '@/data/site'
import { T } from '@/lib/i18n'
import { getRideSnapshot, ride } from '@/lib/rideStore'

const SEEN_KEY = 'udarata:loaded'
/** Give up this long after the page started loading, whatever the scene is doing (PROMPT.md §7 Loading and fallback). */
export const LOADING_GIVE_UP_MS = 6000

/**
 * The ride's first-load overlay: the name, a train crossing a hill and a thin progress line. Server-rendered so it is
 * there from the first paint, but small, click-through and hidden from assistive tech (the ride's one live region is
 * for station arrivals; the captions underneath are readable at once), so it is never a focus trap. It hides after the scene's first rendered frame (or when the SVG fallback takes over), or after 6 seconds, and
 * shows only once per session. Hidden without JavaScript. State is written to the DOM, not React state.
 */
export function LoadingOverlay() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || el.dataset.state === 'done') return
    let seen = false
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1'
    } catch {
      // Storage disabled: show it.
    }
    if (seen) {
      el.dataset.state = 'done'
      return
    }
    const finish = () => {
      el.dataset.state = 'hiding'
      try {
        sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        // Storage disabled: it shows again next load.
      }
      window.setTimeout(() => (el.dataset.state = 'done'), 700)
    }
    const timer = window.setInterval(() => {
      if (ride.frames > 0 || getRideSnapshot().fallback || performance.now() > LOADING_GIVE_UP_MS) {
        window.clearInterval(timer)
        finish()
      }
    }, 100)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div ref={ref} className="ride-loading" data-state="loading" aria-hidden="true">
      <svg className="ride-loading-art" width="120" height="44" viewBox="0 0 120 44" aria-hidden="true">
        <path d="M0 44 C 22 30, 40 14, 62 14 S 100 30, 120 44 Z" fill="#1d3331" />
        <path d="M0 44 C 22 30, 40 14, 62 14 S 100 30, 120 44" fill="none" stroke="#d9a441" strokeWidth="1.2" />
        <g className="ride-loading-train">
          <rect x="0" y="-7" width="10" height="6" rx="1.2" fill="#f3ead6" />
          <rect x="11.5" y="-7" width="9" height="6" rx="1.2" fill="#f3ead6" opacity="0.8" />
          <rect x="22" y="-7" width="9" height="6" rx="1.2" fill="#f3ead6" opacity="0.6" />
        </g>
      </svg>
      <p className="ride-loading-name">
        <T value={site.siteName} />
      </p>
      <div className="ride-loading-bar" aria-hidden="true">
        <span />
      </div>
    </div>
  )
}
