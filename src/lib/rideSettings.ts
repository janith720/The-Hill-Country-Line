import { useSyncExternalStore } from 'react'
import { setCalm, setNight } from './rideStore'

/**
 * The visitor's ride settings (PROMPT.md §7 Night train, §10 Calm mode): Night train and Calm ride are remembered in
 * localStorage; the two small notes (the calm note and the night invitation) are dismissed for the session. Read
 * after mount only (§19). Sound is not stored at all: it starts off on every visit (see src/lib/sound).
 */

export const NIGHT_KEY = 'udarata:night'
export const CALM_KEY = 'udarata:calm'
export const CALM_NOTE_KEY = 'udarata:calm-note-dismissed'
export const NIGHT_NOTE_KEY = 'udarata:night-invite-dismissed'

/** A stored on/off choice, or null when the visitor has never made one. */
export function readChoice(storage: Pick<Storage, 'getItem'> | null, key: string): boolean | null {
  try {
    const v = storage?.getItem(key)
    return v === 'on' ? true : v === 'off' ? false : null
  } catch {
    return null
  }
}

function write(storage: 'local' | 'session', key: string, value: string) {
  try {
    ;(storage === 'local' ? localStorage : sessionStorage).setItem(key, value)
  } catch {
    // Private mode or storage disabled: the choice lasts for this page only.
  }
}

const safeLocal = (): Storage | null => {
  try {
    return localStorage
  } catch {
    return null
  }
}
const safeSession = (): Storage | null => {
  try {
    return sessionStorage
  } catch {
    return null
  }
}

let initialised = false

/**
 * Apply the stored choices once per document, after mount: the Night train as stored (never switched on by the
 * clock), and Calm as stored, or on when the system asks for reduced motion and there is no stored choice.
 */
export function initRideSettings() {
  if (initialised) return
  initialised = true
  const night = readChoice(safeLocal(), NIGHT_KEY)
  if (night) setNight(1)
  const calm = readChoice(safeLocal(), CALM_KEY)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  setCalm(calm ?? reduced)
  emit()
}

export function chooseNight(on: boolean) {
  setNight(on ? 1 : 0)
  write('local', NIGHT_KEY, on ? 'on' : 'off')
  emit()
}

export function chooseCalm(on: boolean) {
  setCalm(on)
  write('local', CALM_KEY, on ? 'on' : 'off')
  emit()
}

export function dismissCalmNote() {
  write('session', CALM_NOTE_KEY, '1')
  emit()
}

export function dismissNightNote() {
  write('session', NIGHT_NOTE_KEY, '1')
  emit()
}

/* ---------- Which note to show ---------- */

export type NoteInput = {
  /** The system asks for reduced motion. */
  reducedMotion: boolean
  /** The stored Calm choice (null: none). */
  calmChoice: boolean | null
  /** Calm mode is on now. */
  calmOn: boolean
  calmNoteDismissed: boolean
  /** The Night train is on (target), or the visitor has chosen it. */
  nightOn: boolean
  /** 18:30 to 05:30 in Asia/Colombo (computed after mount). */
  nightInColombo: boolean
  nightNoteDismissed: boolean
}

export type Note = 'calm' | 'night' | null

/**
 * At most one note at a time (PROMPT.md §7, §10). The calm note comes first: it shows while calm mode is on only
 * because the system asked for reduced motion (no stored choice) and it has not been dismissed. The night invitation
 * shows only when the calm note does not, it is night in Colombo, the Night train is off and it has not been
 * dismissed. Neither note ever changes a setting by itself.
 */
export function pickNote(i: NoteInput): Note {
  const calmNote = i.reducedMotion && i.calmChoice === null && i.calmOn && !i.calmNoteDismissed
  if (calmNote) return 'calm'
  if (i.nightInColombo && !i.nightOn && !i.nightNoteDismissed) return 'night'
  return null
}

/* ---------- A tiny store so components re-read storage when a choice changes ---------- */

let version = 0
const listeners = new Set<() => void>()
function emit() {
  version++
  for (const l of listeners) l()
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** A number that changes whenever a stored choice or dismissal changes; 0 on the server and the first render. */
export const useSettingsVersion = (): number =>
  useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  )

export const storedCalmChoice = () => readChoice(safeLocal(), CALM_KEY)
export const calmNoteDismissed = () => safeSession()?.getItem(CALM_NOTE_KEY) === '1'
export const nightNoteDismissed = () => safeSession()?.getItem(NIGHT_NOTE_KEY) === '1'
