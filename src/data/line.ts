import type { Localized } from './types'
import type { LineStation } from './types'

/**
 * Every station on the Main Line that the site shows, from PROMPT.md §4.
 * Source: Wikipedia, "List of railway stations in Sri Lanka by line" (Main Line), checked December 2026
 * (source id `wp-list`). Elevations in metres, distances in km from Colombo Fort, exactly as given.
 *
 * `u` is the arc-length position on the ride curve (PROMPT.md §6). Stations without a listed `u` get one by
 * linear interpolation on km between their neighbours (see `withInterpolatedU`).
 *
 * Names follow docs/research.md §1. Sinhala: the Sinhala Wikipedia station list (`si-list`). Tamil: Tamil Wikipedia
 * articles or langlinks; `ta` is left out where no source was found (Perakumpura, Idalgashinna, Kinigama, Heeloya,
 * Kitalella, Hali-Ela). Several Tamil forms are town names, not necessarily the text on the station board.
 * Sinhala and Tamil need a native reader's check.
 */

type RawStation = Omit<LineStation, 'u'> & { u?: number }

const name = (en: string, si = '', ta?: string): Localized => (ta === undefined ? { en, si } : { en, si, ta })

/** Stations before Nanu Oya, shown as a faint "coming later" line on the map. */
export const comingLaterStations: readonly LineStation[] = [
  { id: 'colombo-fort', name: name('Colombo Fort', 'කොළඹ කොටුව', 'கோட்டை'), elevation: 4.87, km: 0, stop: false, inV1: false },
  { id: 'rambukkana', name: name('Rambukkana', 'රඹුක්කන', 'ரம்புக்கனை'), elevation: 88.42, km: 85.14, stop: false, inV1: false },
  { id: 'kadugannawa', name: name('Kadugannawa', 'කඩුගන්නාව', 'கடுகன்னாவை'), elevation: 515.24, km: 106.1, stop: false, inV1: false },
  {
    id: 'peradeniya-junction',
    name: name('Peradeniya Junction', 'පේරාදෙණිය හන්දිය', 'பேராதனை'),
    elevation: 473.47,
    km: 115.34,
    stop: false,
    inV1: false,
  },
  { id: 'nawalapitiya', name: name('Nawalapitiya', 'නාවලපිටිය', 'நாவலப்பிட்டி'), elevation: 583.23, km: 141.64, stop: false, inV1: false },
  { id: 'hatton', name: name('Hatton', 'හැටන්', 'அட்டன்'), elevation: 1262.5, km: 175.98, stop: false, inV1: false },
  { id: 'talawakelle', name: name('Talawakelle', 'තලවාකැලේ', 'தலவாக்கலை'), elevation: 1199.69, km: 187.44, stop: false, inV1: false },
]

/**
 * Kandy is on the Matale branch, not the Main Line: draw it as a short spur off Peradeniya Junction,
 * never as a point on the main line. Only its elevation is given in the brief, so it has no km.
 */
export const kandySpur = {
  id: 'kandy',
  name: name('Kandy', 'මහනුවර', 'கண்டி'),
  elevation: 488.41,
  branchFrom: 'peradeniya-junction',
  branch: 'Matale',
  spur: true,
  inV1: false,
} as const

const v1Raw: RawStation[] = [
  { id: 'nanu-oya', name: name('Nanu Oya', 'නානුඔය', 'நானுஓயா'), elevation: 1613.1, km: 206.9, stop: true, slug: 'nanu-oya', inV1: true, u: 0 },
  { id: 'perakumpura', name: name('Perakumpura', 'පැරකුම්පුර'), elevation: 1729.81, km: 211.0, stop: false, inV1: true },
  { id: 'ambewela', name: name('Ambewela', 'අඹේවෙල', 'அம்பேவளை'), elevation: 1827.77, km: 222.96, stop: false, inV1: true, u: 0.0975 },
  // Pattipola: si corrected to පට්ටිපොල (dental ල, per si-list). The Tamil form is weakly sourced (one Tamil Wikipedia
  // photo caption, ta-ohiya) and needs a native reader's check, ideally against the station board.
  { id: 'pattipola', name: name('Pattipola', 'පට්ටිපොල', 'பட்டிப்பொலை'), elevation: 1897.56, km: 226.78, stop: true, slug: 'pattipola', inV1: true, u: 0.1472 },
  { id: 'ohiya', name: name('Ohiya', 'ඔහිය', 'ஒய்ய'), elevation: 1791.77, km: 231.4, stop: false, inV1: true, u: 0.2245 },
  { id: 'idalgashinna', name: name('Idalgashinna', 'ඉදල්ගස්හින්න'), elevation: 1665.85, km: 240.28, stop: false, inV1: true, u: 0.2942 },
  { id: 'haputale', name: name('Haputale', 'හපුතලේ', 'அப்புத்தளை'), elevation: 1479.57, km: 247.66, stop: false, inV1: true, u: 0.3572 },
  { id: 'diyatalawa', name: name('Diyatalawa', 'දියතලාව', 'தியத்தலாவை'), elevation: 1331.4, km: 252.68, stop: false, inV1: true, u: 0.4222 },
  { id: 'bandarawela', name: name('Bandarawela', 'බණ්ඩාරවෙල', 'பண்டாரவளை'), elevation: 1225.5, km: 258.72, stop: false, inV1: true, u: 0.458 },
  { id: 'kinigama', name: name('Kinigama', 'කිනිගම'), elevation: 1190.55, km: 261.0, stop: false, inV1: true },
  { id: 'heeloya', name: name('Heeloya', 'හීල්ඔය'), elevation: 1118.9, km: 264.84, stop: false, inV1: true },
  { id: 'kitalella', name: name('Kitalella', 'කිතලැල්ල'), elevation: 1091.43, km: 269.83, stop: false, inV1: true },
  { id: 'ella', name: name('Ella', 'ඇල්ල', 'எல்ல'), elevation: 1041.46, km: 271.03, stop: true, slug: 'ella', inV1: true, u: 0.5213 },
  { id: 'demodara', name: name('Demodara', 'දෙමෝදර', 'தெமோதரை'), elevation: 912.5, km: 278.14, stop: true, slug: 'demodara', inV1: true, u: 0.6608 },
  { id: 'uduwara', name: name('Uduwara', 'උඩුවර', 'உடுவரை'), elevation: 876.95, km: 282.98, stop: false, inV1: true },
  { id: 'hali-ela', name: name('Hali-Ela', 'හාලි-ඇල'), elevation: 732.71, km: 285.92, stop: false, inV1: true, u: 0.927 },
  { id: 'badulla', name: name('Badulla', 'බදුල්ල', 'பதுளை'), elevation: 652.43, km: 291.6, stop: true, slug: 'badulla', inV1: true, u: 1 },
]

/** Fill missing `u` values by linear interpolation on km between the nearest stations that have one. */
function withInterpolatedU(raw: RawStation[]): (LineStation & { u: number })[] {
  return raw.map((st, i) => {
    if (st.u !== undefined) return { ...st, u: st.u }
    let a = i - 1
    while (a >= 0 && raw[a]!.u === undefined) a--
    let b = i + 1
    while (b < raw.length && raw[b]!.u === undefined) b++
    const lo = raw[a]
    const hi = raw[b]
    if (!lo || !hi || lo.u === undefined || hi.u === undefined) {
      throw new Error(`line.ts: cannot interpolate u for ${st.id}`)
    }
    const t = (st.km - lo.km) / (hi.km - lo.km)
    return { ...st, u: lo.u + t * (hi.u - lo.u) }
  })
}

/** The v1 section, Nanu Oya to Badulla, in order, every station with a `u`. */
export const v1Stations: readonly (LineStation & { u: number })[] = withInterpolatedU(v1Raw)

/** The five stops. */
export const stopStations = v1Stations.filter((s) => s.stop)

/** Every main-line station the site knows about, Colombo Fort to Badulla, in km order. */
export const lineStations: readonly LineStation[] = [...comingLaterStations, ...v1Stations]

export const stopSlugs = ['nanu-oya', 'pattipola', 'ella', 'demodara', 'badulla'] as const
export type StopSlug = (typeof stopSlugs)[number]

const clamp01 = (u: number) => (u < 0 ? 0 : u > 1 ? 1 : u)

/** Index i such that v1Stations[i].u <= u <= v1Stations[i+1].u. */
function segmentIndex(u: number): number {
  const n = v1Stations.length
  for (let i = 0; i < n - 1; i++) {
    if (u <= v1Stations[i + 1]!.u) return i
  }
  return n - 2
}

function interpolate(u: number, key: 'elevation' | 'km'): number {
  const x = clamp01(u)
  const i = segmentIndex(x)
  const a = v1Stations[i]!
  const b = v1Stations[i + 1]!
  const span = b.u - a.u
  const t = span > 0 ? (x - a.u) / span : 0
  return a[key] + t * (b[key] - a[key])
}

/** Real altitude in metres at ride position `u`, linear between stations. Never from scene coordinates. */
export function altitudeAt(u: number): number {
  return interpolate(u, 'elevation')
}

/** Real distance from Colombo Fort in km at ride position `u`, linear between stations. */
export function kmAt(u: number): number {
  return interpolate(u, 'km')
}

const U_EPS = 1e-4

/** The next stop strictly ahead of `u`, or null at (or past) Badulla. */
export function nextStopAt(u: number): (LineStation & { u: number }) | null {
  for (const s of stopStations) if (s.u > u + U_EPS) return s
  return null
}

/** The next station (stop or pass) strictly ahead of `u`, or null at Badulla. */
export function nextStationAt(u: number): (LineStation & { u: number }) | null {
  for (const s of v1Stations) if (s.u > u + U_EPS) return s
  return null
}

/** The v1 station at `u` (within `tolerance`), or null between stations. */
export function stationAtU(u: number, tolerance = 0.002): (LineStation & { u: number }) | null {
  let best: (LineStation & { u: number }) | null = null
  let bestD = tolerance
  for (const s of v1Stations) {
    const d = Math.abs(s.u - u)
    if (d <= bestD) {
      best = s
      bestD = d
    }
  }
  return best
}

export function stationBySlug(slug: string): (LineStation & { u: number }) | undefined {
  return stopStations.find((s) => s.slug === slug)
}

/** Elevation and km of a stop, for the station content files, so the §4 figures live only in this file. */
export function stopFigures(slug: StopSlug): { elevation: number; km: number } {
  const st = stationBySlug(slug)
  if (!st) throw new Error(`line.ts: no stop with slug ${slug}`)
  return { elevation: st.elevation, km: st.km }
}

/** Elevations are shown to the metre. */
export const roundElevation = (m: number): number => Math.round(m)

/** Distances are shown to the kilometre. */
export const roundKm = (km: number): number => Math.round(km)

/** Estimated temperature difference from sea level at 6.5 °C per 1000 m, to a whole degree. An estimate, never live weather. */
export const coolerThanSeaLevel = (elevation: number): number => Math.round((elevation * 6.5) / 1000)
