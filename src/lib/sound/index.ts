import { useSyncExternalStore } from 'react'
import type { SoundEngine } from './engine'

/**
 * Sound on/off (PROMPT.md §10). Off on every visit and never stored: the AudioContext is created inside the click on
 * the Sound toggle (browsers need that click anyway), and the engine code loads only then. The choice lasts while the
 * visitor moves around the site in this tab; a reload starts silent again.
 */

let on = false
let active = true
let ctx: AudioContext | null = null
let engine: SoundEngine | null = null
const listeners = new Set<() => void>()

function emit() {
  for (const l of listeners) l()
}

function apply() {
  if (!ctx) return
  const play = on && active
  if (play) {
    if (engine) engine.start()
    else {
      const c = ctx
      void import('./engine').then((m) => {
        engine ??= m.createSoundEngine(c)
        if (on && active) engine.start()
      })
    }
  } else engine?.stop()
}

/** Call from the Sound toggle's click handler only. */
export function toggleSound() {
  on = !on
  if (on && !ctx) {
    const AC =
      window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) {
      on = false
      emit()
      return
    }
    ctx = new AC()
  }
  if (on) void ctx?.resume()
  apply()
  emit()
}

/** The ride is showing (true) or the visitor left it (false): sound plays only on the ride. */
export function setSoundActive(v: boolean) {
  active = v
  apply()
}

export const useSoundOn = (): boolean =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    () => on,
    () => false,
  )
