import { altitudeAt, kmAt, v1Stations } from '@/data/line'
import type { StationMoment } from '@/data/types'

/**
 * Pure helpers for the ride's on-screen layer (PROMPT.md §6 On screen): caption fades, the station moment at s, the
 * elevation profile geometry and number formatting. No DOM, so they are unit-tested.
 */

/** Scroll progress over which a caption fades in at the start of its range and out at the end. */
export const CAPTION_FADE = 0.006

/**
 * Opacity of a caption shown for s in [start, end]: 0 outside, rising to 1 over `fade` after `start` and falling to 0
 * over `fade` before `end`. A caption that starts at 0 (the title) is fully visible at s = 0, and one that ends at 1
 * (Badulla) stays visible at s = 1. Short ranges never exceed the peak they can reach.
 */
export function captionOpacity(s: number, start: number, end: number, fade = CAPTION_FADE): number {
  if (s < start || s > end) return 0
  const fadeIn = start <= 0 ? 1 : (s - start) / fade
  const fadeOut = end >= 1 ? 1 : (end - s) / fade
  const o = Math.min(fadeIn, fadeOut, 1)
  return o < 0 ? 0 : o
}

/** The station moment whose dwell window contains s, or null. */
export function momentAt<T extends Pick<StationMoment, 'sStart' | 'sEnd'>>(moments: readonly T[], s: number): T | null {
  for (const m of moments) if (s >= m.sStart && s <= m.sEnd) return m
  return null
}

/* ---------- Elevation profile ---------- */

const kms = v1Stations.map((s) => s.km)
const elevations = v1Stations.map((s) => s.elevation)
export const PROFILE_KM_MIN = Math.min(...kms)
export const PROFILE_KM_MAX = Math.max(...kms)
export const PROFILE_ELEV_MIN = Math.min(...elevations)
export const PROFILE_ELEV_MAX = Math.max(...elevations)

/** Fraction of the profile's height kept clear above the highest and below the lowest point. */
const PAD_Y = 0.12

/** Horizontal position 0..1 on the profile for a distance from Colombo (km). */
export const profileX = (km: number) => (km - PROFILE_KM_MIN) / (PROFILE_KM_MAX - PROFILE_KM_MIN)

/** Vertical position 0..1 (0 = top) on the profile for an elevation in metres. */
export const profileY = (elevation: number) =>
  PAD_Y + (1 - PAD_Y * 2) * (1 - (elevation - PROFILE_ELEV_MIN) / (PROFILE_ELEV_MAX - PROFILE_ELEV_MIN))

/** Profile position of the train at ride position u: on the polyline, since km and altitude are both linear in u. */
export function profilePointAtU(u: number, out: { x: number; y: number }) {
  out.x = profileX(kmAt(u))
  out.y = profileY(altitudeAt(u))
  return out
}

/** SVG path for the profile in a `w` x `h` box, through every v1 station's real km and elevation. */
export function profilePath(w: number, h: number): string {
  return v1Stations
    .map((s, i) => `${i === 0 ? 'M' : 'L'}${(profileX(s.km) * w).toFixed(2)} ${(profileY(s.elevation) * h).toFixed(2)}`)
    .join(' ')
}

/* ---------- Numbers ---------- */

const intFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

/** A whole number with thousands separators: 1898 -> "1,898". */
export const formatInt = (n: number) => intFormat.format(Math.round(n))
