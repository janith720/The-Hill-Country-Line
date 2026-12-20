import type { ThemeId } from '@/data/types'

/**
 * The eight area themes of the ride (PROMPT.md §7), their placement along the track, and the Night train variant.
 * Colours are sRGB components in 0..1. Weather values are 0..1 weights (1 = on), so they blend between areas.
 * The words in the brief ("thin", "medium", "dense", "low sun"...) are mapped to numbers here; tune in the scene.
 */

export type RGB = [number, number, number]

export type ThemeValues = {
  skyTop: RGB
  skyMid: RGB
  skyHorizon: RGB
  fogColor: RGB
  /** Exponential-squared fog density. */
  fogDensity: number
  lightColor: RGB
  lightIntensity: number
  /** Sun (or moon) elevation, 0 = on the horizon, 1 = overhead. */
  sunElevation: number
  accent: RGB
  /** Carriage windows, headlamp and station / house lamps, 0..1. */
  lamps: number
  mist: number
  drizzle: number
  stars: number
  clouds: number
}

export const hexToRgb = (hex: string): RGB => {
  const n = Number.parseInt(hex.replace('#', ''), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

const FOG = { thin: 0.004, medium: 0.008, dense: 0.016, tunnel: 0.03 } as const

type ThemeSpec = {
  sky: [string, string, string]
  fog: string
  fogDensity: number
  light: string
  lightIntensity: number
  /** Sun elevation 0..1 (low sun ~0.2, high sun ~0.8). */
  sun: number
  accent: string
  lamps: number
  weather: { mist?: number; drizzle?: number; stars?: number; clouds?: number }
}

/** The §7 Themes table as data. */
export const THEME_SPECS: Record<ThemeId, ThemeSpec> = {
  // light mist, low sun
  mist: { sky: ['#5f7f8c', '#9db4b4', '#dfe3d2'], fog: '#c3cfc8', fogDensity: FOG.medium, light: '#fff3d8', lightIntensity: 0.9, sun: 0.22, accent: '#e6c16a', lamps: 0, weather: { mist: 1 } },
  // drizzle, soft light, dense fog
  cloud: { sky: ['#6b7c80', '#93a3a1', '#c4ccc5'], fog: '#aab6b1', fogDensity: FOG.dense, light: '#dfe9e6', lightIntensity: 0.6, sun: 0.55, accent: '#b9d3c2', lamps: 0.2, weather: { drizzle: 1 } },
  // headlamp only
  tunnel: { sky: ['#050607', '#050607', '#0a0908'], fog: '#050505', fogDensity: FOG.tunnel, light: '#ffcf8a', lightIntensity: 0.05, sun: 0.5, accent: '#ffcf8a', lamps: 1, weather: {} },
  // clear with broken cloud, high sun, thin fog
  ridge: { sky: ['#2f6f9f', '#84b3c4', '#f0e6c4'], fog: '#b7cfd0', fogDensity: FOG.thin, light: '#fff6df', lightIntensity: 1.4, sun: 0.8, accent: '#f0d48a', lamps: 0, weather: { clouds: 1 } },
  // clear, late sun
  gold: { sky: ['#3f6c86', '#d9a866', '#ffd99a'], fog: '#e3c08c', fogDensity: FOG.thin, light: '#ffc878', lightIntensity: 1.15, sun: 0.3, accent: '#ffc35c', lamps: 0, weather: {} },
  // drifting mist, light in shafts
  jungle: { sky: ['#2c5a55', '#7fa07c', '#e0cf92'], fog: '#8fae93', fogDensity: FOG.medium, light: '#ffe0a0', lightIntensity: 1.0, sun: 0.5, accent: '#d9c25e', lamps: 0.1, weather: { mist: 1 } },
  // clear, very low sun
  sunset: { sky: ['#2b2a55', '#b2566a', '#ff9d5c'], fog: '#a8687a', fogDensity: FOG.medium, light: '#ff9a5a', lightIntensity: 0.8, sun: 0.1, accent: '#ffa860', lamps: 0.6, weather: {} },
  // clear, a few stars, lamps
  dusk: { sky: ['#0d1430', '#2b3567', '#c06a5a'], fog: '#27305a', fogDensity: FOG.medium, light: '#8fa6ff', lightIntensity: 0.4, sun: 0.06, accent: '#ffcb7d', lamps: 1, weather: { stars: 0.5 } },
}

function build(spec: ThemeSpec): ThemeValues {
  return {
    skyTop: hexToRgb(spec.sky[0]),
    skyMid: hexToRgb(spec.sky[1]),
    skyHorizon: hexToRgb(spec.sky[2]),
    fogColor: hexToRgb(spec.fog),
    fogDensity: spec.fogDensity,
    lightColor: hexToRgb(spec.light),
    lightIntensity: spec.lightIntensity,
    sunElevation: spec.sun,
    accent: hexToRgb(spec.accent),
    lamps: spec.lamps,
    mist: spec.weather.mist ?? 0,
    drizzle: spec.weather.drizzle ?? 0,
    stars: spec.weather.stars ?? 0,
    clouds: spec.weather.clouds ?? 0,
  }
}

export const THEME_IDS: readonly ThemeId[] = ['mist', 'cloud', 'tunnel', 'ridge', 'gold', 'jungle', 'sunset', 'dusk']

export const THEMES: Record<ThemeId, ThemeValues> = Object.fromEntries(
  THEME_IDS.map((id) => [id, build(THEME_SPECS[id])]),
) as Record<ThemeId, ThemeValues>

/* ---------- Night train ---------- */

const NIGHT = {
  sky: [hexToRgb('#050a1c'), hexToRgb('#101c3d'), hexToRgb('#2a3a63')] as const,
  fog: hexToRgb('#1a2747'),
  moon: hexToRgb('#a9bfe8'),
  moonIntensity: 0.35,
  moonElevation: 0.42,
  /** How much of the day theme's colour survives at night, so each area keeps a little character. */
  keep: 0.1,
}

const mixRgb = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/**
 * The night version of a theme (PROMPT.md §7 Night train): night sky and fog, soft moonlight, small stars, and lamps
 * as the main light. Each area keeps its own weather. Stars are hidden in the cloud section (the moon is only a glow
 * there). The tunnel does not change.
 */
export function nightOf(id: ThemeId): ThemeValues {
  const day = THEMES[id]
  if (id === 'tunnel') return cloneTheme(day)
  const k = NIGHT.keep
  return {
    skyTop: mixRgb(NIGHT.sky[0], day.skyTop, k),
    skyMid: mixRgb(NIGHT.sky[1], day.skyMid, k),
    skyHorizon: mixRgb(NIGHT.sky[2], day.skyHorizon, k),
    fogColor: mixRgb(NIGHT.fog, day.fogColor, k),
    fogDensity: day.fogDensity,
    lightColor: [...NIGHT.moon],
    lightIntensity: id === 'cloud' ? NIGHT.moonIntensity * 0.6 : NIGHT.moonIntensity,
    sunElevation: NIGHT.moonElevation,
    accent: [...day.accent],
    lamps: 1,
    mist: day.mist,
    drizzle: day.drizzle,
    stars: id === 'cloud' ? 0 : 1,
    clouds: day.clouds,
  }
}

export const NIGHT_THEMES: Record<ThemeId, ThemeValues> = Object.fromEntries(
  THEME_IDS.map((id) => [id, nightOf(id)]),
) as Record<ThemeId, ThemeValues>

/* ---------- Placement along the track ---------- */

/**
 * Theme keyframes by u. Between two keyframes with the same theme the theme is pure; between different themes it
 * blends (smoothstep). Matches the §6 pacing table: mist -> cloud by Pattipola, tunnel while the camera is inside it,
 * ridge, gold at Ella, jungle for the bridge, Demodara and the loop, sunset down the valley, dusk at Badulla.
 */
export const THEME_KEYS: readonly { u: number; id: ThemeId }[] = [
  { u: 0, id: 'mist' },
  { u: 0.05, id: 'mist' },
  { u: 0.14, id: 'cloud' },
  { u: 0.16, id: 'cloud' },
  // The tunnel is shorter than the train: darkness follows the camera just behind the loco, which is inside the
  // Summit Tunnel (u 0.1715-0.1963) while the train midpoint is at about 0.1628-0.1856 (see three/cameras.ts).
  { u: 0.1628, id: 'tunnel' },
  { u: 0.1856, id: 'tunnel' },
  { u: 0.195, id: 'ridge' },
  { u: 0.43, id: 'ridge' },
  { u: 0.5213, id: 'gold' },
  { u: 0.545, id: 'gold' },
  { u: 0.578, id: 'jungle' },
  { u: 0.8, id: 'jungle' },
  { u: 0.87, id: 'sunset' },
  { u: 0.95, id: 'sunset' },
  { u: 1, id: 'dusk' },
]

export type ThemeBlend = { from: ThemeId; to: ThemeId; t: number }

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Which themes apply at u, and the blend weight of `to` (0..1). Writes into `out` if given. */
export function themeAtU(u: number, out: ThemeBlend = { from: 'mist', to: 'mist', t: 0 }): ThemeBlend {
  const keys = THEME_KEYS
  const first = keys[0]!
  const lastKey = keys[keys.length - 1]!
  if (u <= first.u) {
    out.from = out.to = first.id
    out.t = 0
    return out
  }
  if (u >= lastKey.u) {
    out.from = out.to = lastKey.id
    out.t = 0
    return out
  }
  let i = 0
  while (i < keys.length - 2 && u > keys[i + 1]!.u) i++
  const a = keys[i]!
  const b = keys[i + 1]!
  out.from = a.id
  out.to = b.id
  out.t = a.id === b.id ? 0 : smooth((u - a.u) / (b.u - a.u))
  return out
}

/* ---------- Blending without allocation ---------- */

export function createTheme(): ThemeValues {
  return cloneTheme(THEMES.mist)
}

export function cloneTheme(t: ThemeValues): ThemeValues {
  return {
    ...t,
    skyTop: [...t.skyTop],
    skyMid: [...t.skyMid],
    skyHorizon: [...t.skyHorizon],
    fogColor: [...t.fogColor],
    lightColor: [...t.lightColor],
    accent: [...t.accent],
  }
}

const lerpRgb = (out: RGB, a: RGB, b: RGB, t: number) => {
  out[0] = a[0] + (b[0] - a[0]) * t
  out[1] = a[1] + (b[1] - a[1]) * t
  out[2] = a[2] + (b[2] - a[2]) * t
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Blend a -> b by t into `out` (a reusable target). No allocation. `out` may be `a`, for easing toward `b`. */
export function lerpTheme(a: ThemeValues, b: ThemeValues, t: number, out: ThemeValues): ThemeValues {
  lerpRgb(out.skyTop, a.skyTop, b.skyTop, t)
  lerpRgb(out.skyMid, a.skyMid, b.skyMid, t)
  lerpRgb(out.skyHorizon, a.skyHorizon, b.skyHorizon, t)
  lerpRgb(out.fogColor, a.fogColor, b.fogColor, t)
  lerpRgb(out.lightColor, a.lightColor, b.lightColor, t)
  lerpRgb(out.accent, a.accent, b.accent, t)
  out.fogDensity = lerp(a.fogDensity, b.fogDensity, t)
  out.lightIntensity = lerp(a.lightIntensity, b.lightIntensity, t)
  out.sunElevation = lerp(a.sunElevation, b.sunElevation, t)
  out.lamps = lerp(a.lamps, b.lamps, t)
  out.mist = lerp(a.mist, b.mist, t)
  out.drizzle = lerp(a.drizzle, b.drizzle, t)
  out.stars = lerp(a.stars, b.stars, t)
  out.clouds = lerp(a.clouds, b.clouds, t)
  return out
}

const blendScratch: ThemeBlend = { from: 'mist', to: 'mist', t: 0 }

/** The fully resolved theme at u (day or night), written into `out`. No allocation. */
export function themeValuesAtU(u: number, night: boolean, out: ThemeValues): ThemeValues {
  const set = night ? NIGHT_THEMES : THEMES
  themeAtU(u, blendScratch)
  return lerpTheme(set[blendScratch.from], set[blendScratch.to], blendScratch.t, out)
}
