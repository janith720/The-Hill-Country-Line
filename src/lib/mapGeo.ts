import { stationCoordinates, type LatLon } from '@/data/geo'
import { kandySpur, lineStations } from '@/data/line'
import type { Localized } from '@/data/types'

/**
 * Pure helpers for /map (PROMPT.md §9): the stations the map shows, a local projection of their coordinates, the
 * relief's vertical exaggeration and the elevation profile's scales. No three.js and no DOM, so they are unit-tested
 * and the page can use them before any 3D code arrives.
 */

/** How a station appears on the map: a stop or a pass-through station of the ride, or on the faint "coming later" part. */
export type MapStationKind = 'stop' | 'pass' | 'later'

export type MapStation = {
  id: string
  name: Localized
  /** Metres above sea level (PROMPT.md §4, from line.ts). */
  elevation: number
  /** Kilometres from Colombo Fort; null for Kandy, which is on the Matale branch and has no main-line distance. */
  km: number | null
  kind: MapStationKind
  slug?: string
  /** Kandy: drawn as a short spur off Peradeniya Junction. */
  spur?: boolean
}

/** Every station of PROMPT.md §4, Colombo Fort to Badulla, with Kandy listed after Peradeniya Junction. */
export const mapStations: readonly MapStation[] = (() => {
  const out: MapStation[] = []
  for (const s of lineStations) {
    out.push({
      id: s.id,
      name: s.name,
      elevation: s.elevation,
      km: s.km,
      kind: s.inV1 ? (s.stop ? 'stop' : 'pass') : 'later',
      ...(s.slug && { slug: s.slug }),
    })
    if (s.id === kandySpur.branchFrom) {
      out.push({ id: kandySpur.id, name: kandySpur.name, elevation: kandySpur.elevation, km: null, kind: 'later', spur: true })
    }
  }
  return out
})()

/** The stations on the main line, in km order (everything but the Kandy spur): the profile's points. */
export const profileStations = mapStations.filter((s): s is MapStation & { km: number } => s.km !== null)

export const mapStationById = (id: string): MapStation | undefined => mapStations.find((s) => s.id === id)

/* ---------- Projection ---------- */

/** Heights on the relief are exaggerated three times (stated on the page). */
export const VERTICAL_EXAGGERATION = 3

const KM_PER_DEG_LAT = 110.574
const KM_PER_DEG_LON_EQUATOR = 111.32

/** The mean of a set of coordinates, the origin of the local plane. */
export function centroid(points: readonly LatLon[]): LatLon {
  let lat = 0
  let lon = 0
  for (const p of points) {
    lat += p.lat
    lon += p.lon
  }
  return { lat: lat / points.length, lon: lon / points.length }
}

/**
 * Equirectangular projection around `origin` onto a local plane in kilometres: x east, z south (north is -z, as in
 * the ride's scene). Accurate to well under 1% over a region the size of the hill country.
 */
export function project(p: LatLon, origin: LatLon): { x: number; z: number } {
  const kx = KM_PER_DEG_LON_EQUATOR * Math.cos((origin.lat * Math.PI) / 180)
  return { x: (p.lon - origin.lon) * kx, z: -(p.lat - origin.lat) * KM_PER_DEG_LAT }
}

/** Scene height (km, exaggerated) for an elevation in metres. */
export const elevationToY = (m: number, exaggeration = VERTICAL_EXAGGERATION) => (m / 1000) * exaggeration

/** The origin of the map's plane: the centroid of every station it shows. */
export const MAP_ORIGIN = centroid(mapStations.map((s) => stationCoordinates[s.id]!))

/** A station's position on the map plane (km) and its exaggerated height. */
export function stationPoint(s: Pick<MapStation, 'id' | 'elevation'>): { x: number; y: number; z: number } {
  const c = stationCoordinates[s.id]
  if (!c) throw new Error(`mapGeo: no coordinates for ${s.id}`)
  const { x, z } = project(c, MAP_ORIGIN)
  return { x, y: elevationToY(s.elevation), z }
}

/* ---------- The elevation profile ---------- */

export type ProfileScale = {
  width: number
  height: number
  left: number
  right: number
  top: number
  bottom: number
  kmMax: number
  elevMax: number
  /** Where the horizontal scale changes (km), and the share of the plot's width before it. */
  breakKm: number
  breakShare: number
  /** SVG x for a distance from Colombo Fort. */
  x(km: number): number
  /** SVG y for an elevation in metres (0 m at the bottom of the plot). */
  y(m: number): number
  /** Distance for an SVG x, clamped to the plot. */
  kmAtX(x: number): number
  kmTicks: number[]
  elevTicks: number[]
}

/**
 * Scales for a profile of `width` x `height` (SVG units), with room for the axes, from 0 km and 0 m. The distance axis
 * is in two linear parts: Colombo Fort to `breakKm` (Nanu Oya) takes `breakShare` of the width and the ride's section
 * the rest, so its seventeen stations do not pile up. The page says so, and the ticks show it.
 */
export function createProfileScale(
  width: number,
  height: number,
  {
    kmMax = 292,
    elevMax = 2000,
    breakKm = 206.9,
    breakShare = 0.34,
    left = 64,
    right = 24,
    top = 24,
    bottom = 56,
  } = {},
): ProfileScale {
  const w = width - left - right
  const h = height - top - bottom
  const xFrac = (km: number) =>
    km <= breakKm ? (km / breakKm) * breakShare : breakShare + ((km - breakKm) / (kmMax - breakKm)) * (1 - breakShare)
  const x = (km: number) => left + xFrac(Math.min(kmMax, Math.max(0, km))) * w
  const y = (m: number) => top + (1 - m / elevMax) * h
  const kmAtX = (px: number) => {
    const f = Math.min(1, Math.max(0, (px - left) / w))
    return f <= breakShare ? (f / breakShare) * breakKm : breakKm + ((f - breakShare) / (1 - breakShare)) * (kmMax - breakKm)
  }
  const kmTicks = [0, 50, 100, 150, 220, 240, 260, 280].filter((k) => k <= kmMax)
  const elevTicks = Array.from({ length: Math.floor(elevMax / 500) + 1 }, (_, i) => i * 500)
  return { width, height, left, right, top, bottom, kmMax, elevMax, breakKm, breakShare, x, y, kmAtX, kmTicks, elevTicks }
}

/** The profile station nearest to a distance (km), for hovering and dragging along the profile. */
export function nearestByKm<T extends { km: number }>(stations: readonly T[], km: number): T {
  let best = stations[0]!
  let bestD = Infinity
  for (const s of stations) {
    const d = Math.abs(s.km - km)
    if (d < bestD) {
      best = s
      bestD = d
    }
  }
  return best
}

/** The neighbour `step` places along the profile from `id` (clamped at the ends), for the arrow keys. */
export function stepStation<T extends { id: string }>(stations: readonly T[], id: string, step: number): T {
  const i = Math.max(0, stations.findIndex((s) => s.id === id))
  return stations[Math.min(stations.length - 1, Math.max(0, i + step))]!
}

/** SVG path through the given stations' (km, elevation). */
export function profileLine(stations: readonly { km: number; elevation: number }[], scale: ProfileScale): string {
  return stations.map((s, i) => `${i === 0 ? 'M' : 'L'}${scale.x(s.km).toFixed(1)} ${scale.y(s.elevation).toFixed(1)}`).join(' ')
}
