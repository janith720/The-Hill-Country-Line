import type { ThemeId } from '@/data/types'
import { themeAtU, themeValuesAtU, createTheme, type ThemeBlend } from '../themes'

/**
 * Pure mapping from the ride's state to the sound mix (PROMPT.md §10). No Web Audio here, so it is unit tested.
 * Speeds are the train's speed along the track in scene units per second (`ride.speed`).
 */

/** Below this speed (units/s) the train counts as standing: no clicks, idle rumble. */
export const STANDING_SPEED = 0.5
/** Rail joints passed per scene unit travelled (scaled for the compressed scene, so normal scrolling clicks steadily). */
export const JOINTS_PER_UNIT = 0.12
/** At most this many joints a second; a fast flick does not turn into a buzz. */
export const MAX_JOINTS_PER_SECOND = 4
/** Seconds between the two clicks of a pair (front and rear bogie over the same joint). */
export const PAIR_GAP = 0.11
/** Speed (units/s) at which the rumble reaches full level. */
const FULL_RUMBLE_SPEED = 40

/** Rail joints a second at `speed`: proportional to speed, silent when standing, capped. */
export function jointsPerSecond(speed: number): number {
  const v = Math.abs(speed)
  if (!(v >= STANDING_SPEED)) return 0
  return Math.min(MAX_JOINTS_PER_SECOND, v * JOINTS_PER_UNIT)
}

/** Clicks a second (two per joint). */
export const clicksPerSecond = (speed: number): number => 2 * jointsPerSecond(speed)

/** Rumble level 0..1 from speed: a faint idle hum when standing, full at cruising speed. */
export function rumbleLevel(speed: number): number {
  const v = Math.min(1, Math.abs(speed) / FULL_RUMBLE_SPEED)
  return 0.15 + 0.85 * Math.sqrt(v)
}

const blend: ThemeBlend = { from: 'mist', to: 'mist', t: 0 }
const values = createTheme()

/** How much of theme `id` applies at u (0..1). */
export function themeWeight(u: number, id: ThemeId): number {
  themeAtU(u, blend)
  return (blend.from === id ? 1 - blend.t : 0) + (blend.to === id ? blend.t : 0)
}

export type SoundMix = {
  rumble: number
  clicksPerSecond: number
  wind: number
  rain: number
  crickets: number
  tunnel: number
}

/**
 * The level of each layer (0..1, before the master gain) at ride position u, speed and night blend. Written into
 * `out` (no allocation in the update loop).
 */
export function soundMix(u: number, speed: number, night: number, out: SoundMix): SoundMix {
  const tunnel = themeWeight(u, 'tunnel')
  themeValuesAtU(u, false, values)
  out.tunnel = tunnel
  out.rumble = rumbleLevel(speed) * (1 + 0.35 * tunnel)
  out.clicksPerSecond = clicksPerSecond(speed)
  out.wind = (1 - tunnel) * (0.35 + 0.45 * themeWeight(u, 'ridge'))
  out.rain = (1 - tunnel) * values.drizzle
  // Crickets at dusk and at night, never in the tunnel.
  const dusk = themeWeight(u, 'dusk') + 0.4 * themeWeight(u, 'sunset')
  out.crickets = (1 - tunnel) * Math.min(1, Math.max(dusk, night))
  return out
}

export const createMix = (): SoundMix => ({ rumble: 0, clicksPerSecond: 0, wind: 0, rain: 0, crickets: 0, tunnel: 0 })

/** Where the soft horn sounds: just before the Nine Arch Bridge, going forward (once per visit). */
export const HORN_U = 0.565

/** True when the train crossed HORN_U going forward between two updates. */
export const crossedHorn = (prevU: number, u: number): boolean => prevU < HORN_U && u >= HORN_U
