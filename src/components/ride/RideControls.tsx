'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Localized } from '@/data/types'
import { ui } from '@/data/ui'
import { T, useT } from '@/lib/i18n'
import { useReducedMotion } from '@/lib/motion'
import { scrollRange } from '@/lib/rideNav'
import { chooseCalm, chooseNight } from '@/lib/rideSettings'
import { getRideServerSnapshot, getRideSnapshot, setView, subscribeRide, type RideView } from '@/lib/rideStore'
import { setSoundActive, toggleSound, useSoundOn } from '@/lib/sound'

const VIEWS: { id: RideView; label: Localized }[] = [
  { id: 'outside', label: ui.controls.outside },
  { id: 'window', label: ui.controls.window },
  { id: 'doorway', label: ui.controls.doorway },
]

/** "Sit back": the whole ride, top to bottom, in about two and a half minutes (PROMPT.md §6). */
const AUTOPLAY_SECONDS = 150
/** In calm mode (or with reduced motion) "Sit back" moves in still steps instead of a steady scroll. */
const CALM_STEPS = 30

/**
 * The ride control cluster (PROMPT.md §6, §7, §10): the view switch, "Sit back" autoplay, Night train, Sound and
 * Calm ride. Night and Calm are remembered (src/lib/rideSettings.ts); Sound starts off on every visit and is only
 * ever started by a click on its toggle. Always on dark surfaces.
 */
export function RideControls() {
  const { view, night, calm, fallback } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)
  const soundOn = useSoundOn()
  const reduced = useReducedMotion()
  const still = calm || reduced
  const t = useT()
  const [playing, setPlaying] = useState(false)
  const sitBackRef = useRef<HTMLButtonElement>(null)

  // Sound plays only while the ride is showing (routes stay alive in <Activity>; effects run again on return).
  useEffect(() => {
    setSoundActive(true)
    return () => setSoundActive(false)
  }, [])

  // Autoplay: scroll at a steady pace with rAF until the end, or until the visitor touches anything. In calm mode
  // it jumps in still steps instead, so the camera fades between fixed views.
  useEffect(() => {
    if (!playing) return
    let raf = 0
    let timer = 0
    let last = performance.now()
    let y = window.scrollY
    const calmStep = () => {
      const range = scrollRange()
      const next = Math.min(range, window.scrollY + range / CALM_STEPS)
      window.scrollTo({ top: next, behavior: 'instant' })
      if (next >= range - 0.5) setPlaying(false)
    }
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const range = scrollRange()
      // Pick up any change the page made (resize, anchor) without fighting it.
      if (Math.abs(window.scrollY - y) > 2) y = window.scrollY
      y = Math.min(range, y + (range / AUTOPLAY_SECONDS) * dt)
      window.scrollTo(0, y)
      if (y >= range - 0.5) {
        setPlaying(false)
        return
      }
      raf = requestAnimationFrame(step)
    }
    if (still) timer = window.setInterval(calmStep, (AUTOPLAY_SECONDS * 1000) / CALM_STEPS)
    else raf = requestAnimationFrame(step)

    const stop = (e: Event) => {
      // The toggle itself handles its own click.
      if (e.target instanceof Node && sitBackRef.current?.contains(e.target)) return
      setPlaying(false)
    }
    const opts = { passive: true, capture: true } as const
    window.addEventListener('wheel', stop, opts)
    window.addEventListener('touchstart', stop, opts)
    window.addEventListener('pointerdown', stop, opts)
    window.addEventListener('keydown', stop, { capture: true })
    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(timer)
      window.removeEventListener('wheel', stop, opts)
      window.removeEventListener('touchstart', stop, opts)
      window.removeEventListener('pointerdown', stop, opts)
      window.removeEventListener('keydown', stop, { capture: true })
    }
  }, [playing, still])

  return (
    <div role="group" aria-label={t(ui.controls.label)} className="ride-controls">
      {/* The SVG fallback has one fixed view, so the view switch would do nothing there. */}
      {!fallback && (
      <div role="group" aria-label={t(ui.controls.view)} className="ride-controls-views">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view === v.id}
            onClick={() => setView(v.id)}
            className="ride-btn"
          >
            <T value={v.label} />
          </button>
        ))}
      </div>
      )}
      {/* On small phones these four become a column of icon buttons (globals.css), Sit back first. */}
      <div className="ride-controls-extra">
      <button
        ref={sitBackRef}
        type="button"
        aria-pressed={playing}
        onClick={() => setPlaying((p) => !p)}
        data-control="sitback"
        className="ride-btn ride-btn--solo"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          {playing ? (
            <path d="M2 1h3v10H2zM7 1h3v10H7z" fill="currentColor" />
          ) : (
            <path d="M2 1l9 5-9 5Z" fill="currentColor" />
          )}
        </svg>
        <T value={ui.controls.sitBack} className="ride-btn-label" />
      </button>
      <button
        type="button"
        aria-pressed={night > 0.5}
        onClick={() => chooseNight(!(night > 0.5))}
        data-control="night"
        className="ride-btn ride-btn--solo"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M8.5 1.2A5 5 0 1 0 10.8 8 4 4 0 0 1 8.5 1.2Z" fill="currentColor" />
        </svg>
        <T value={ui.controls.night} className="ride-btn-label" />
      </button>
      <button
        type="button"
        aria-pressed={soundOn}
        onClick={toggleSound}
        data-control="sound"
        className="ride-btn ride-btn--solo"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M1 4.2h2.2L6.4 1.5v9L3.2 7.8H1Z" fill="currentColor" />
          {soundOn ? (
            <path d="M8.2 3.6a3.4 3.4 0 0 1 0 4.8M9.8 2a5.6 5.6 0 0 1 0 8" fill="none" stroke="currentColor" strokeWidth="1.2" />
          ) : (
            <path d="m8 4.2 3.2 3.6m0-3.6L8 7.8" fill="none" stroke="currentColor" strokeWidth="1.2" />
          )}
        </svg>
        <T value={ui.controls.sound} className="ride-btn-label" />
      </button>
      <button
        type="button"
        aria-pressed={calm}
        onClick={() => chooseCalm(!calm)}
        data-control="calm"
        className="ride-btn ride-btn--solo"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path
            d="M1 4.2c1.6-1.3 3.4-1.3 5 0s3.4 1.3 5 0M1 8.2c1.6-1.3 3.4-1.3 5 0s3.4 1.3 5 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </svg>
        <T value={ui.controls.calm} className="ride-btn-label" />
      </button>
      </div>
    </div>
  )
}
