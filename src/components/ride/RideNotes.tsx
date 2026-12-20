'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { ui } from '@/data/ui'
import { T, useT } from '@/lib/i18n'
import { useReducedMotion } from '@/lib/motion'
import {
  calmNoteDismissed,
  chooseCalm,
  chooseNight,
  dismissCalmNote,
  dismissNightNote,
  nightNoteDismissed,
  pickNote,
  storedCalmChoice,
  useSettingsVersion,
} from '@/lib/rideSettings'
import { getRideServerSnapshot, getRideSnapshot, subscribeRide } from '@/lib/rideStore'
import { isNightInColombo } from '@/lib/time'

/**
 * One small, dismissible note on the ride, never two (PROMPT.md §7, §10): first the calm note ("Calm ride is on")
 * when reduced motion started the ride in calm mode, then, once that is gone, the night invitation between 18:30 and
 * 05:30 in Colombo. Nothing here switches a setting by itself. Rendered only after mount (storage and the clock).
 */
export function RideNotes() {
  const { night, calm } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)
  const reduced = useReducedMotion()
  const version = useSettingsVersion()
  const t = useT()
  const [nightInColombo, setNightInColombo] = useState<boolean | null>(null)

  useEffect(() => {
    const check = () => setNightInColombo(isNightInColombo(new Date()))
    check()
    const timer = window.setInterval(check, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  // Until the settings and the clock have been read (version > 0 after initRideSettings), show nothing.
  if (nightInColombo === null || version === 0) return null

  const note = pickNote({
    reducedMotion: reduced,
    calmChoice: storedCalmChoice(),
    calmOn: calm,
    calmNoteDismissed: calmNoteDismissed(),
    nightOn: night > 0.5,
    nightInColombo,
    nightNoteDismissed: nightNoteDismissed(),
  })
  if (!note) return null

  return (
    <aside aria-label={t(ui.notes.label)} className="ride-note" data-note={note}>
      {note === 'calm' ? (
        <>
          <T as="p" value={ui.notes.calm} className="ride-note-text" />
          <div className="ride-note-actions">
            <button type="button" className="ride-note-btn ride-note-btn--primary" onClick={() => chooseCalm(false)}>
              <T value={ui.notes.calmSwitch} />
            </button>
            <button type="button" className="ride-note-btn" onClick={dismissCalmNote}>
              <T value={ui.notes.dismiss} />
            </button>
          </div>
        </>
      ) : (
        <>
          <T as="p" value={ui.notes.night} className="ride-note-text" />
          <div className="ride-note-actions">
            <button type="button" className="ride-note-btn ride-note-btn--primary" onClick={() => chooseNight(true)}>
              <T value={ui.notes.yes} />
            </button>
            <button type="button" className="ride-note-btn" onClick={dismissNightNote}>
              <T value={ui.notes.notNow} />
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
