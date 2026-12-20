import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Vector3 } from 'three'
import { elevationToY, mapStationById, profileStations, stationPoint, type MapStation } from '@/lib/mapGeo'
import { fbm, smoothstep } from '../kit/noise'

/**
 * The /map relief (PROMPT.md §9): a low-poly height field over the stations' real (approximate) positions, projected
 * to a local plane in km. Along the line the height is the real station elevations, interpolated between stations;
 * around it, a plausible procedural relief of ridges and valleys rises beside the line and falls away far from it.
 * Heights are exaggerated three times. An illustration, not a survey.
 */

type Seg = { ax: number; az: number; bx: number; bz: number; ea: number; eb: number }

const point = (s: Pick<MapStation, 'id' | 'elevation'>) => stationPoint(s)

/** The line as segments on the plane, with each end's elevation (m): the main line, then the Kandy spur. */
function lineSegments(): Seg[] {
  const segs: Seg[] = []
  for (let i = 0; i < profileStations.length - 1; i++) {
    const a = profileStations[i]!
    const b = profileStations[i + 1]!
    const pa = point(a)
    const pb = point(b)
    segs.push({ ax: pa.x, az: pa.z, bx: pb.x, bz: pb.z, ea: a.elevation, eb: b.elevation })
  }
  const pj = mapStationById('peradeniya-junction')!
  const kandy = mapStationById('kandy')!
  const pa = point(pj)
  const pb = point(kandy)
  segs.push({ ax: pa.x, az: pa.z, bx: pb.x, bz: pb.z, ea: pj.elevation, eb: kandy.elevation })
  return segs
}

const SEGS = lineSegments()

const near = { d: 0, e: 0 }
/**
 * Distance (km) to the nearest point of the line, and the line's elevation (m) there, blended over nearby segments by
 * inverse distance so the land has no creases where two stretches of line at different heights pass close by. On the
 * line itself the nearest segment dominates, so a station's point keeps its real elevation.
 */
function nearestOnLine(x: number, z: number) {
  near.d = Infinity
  let wsum = 0
  let esum = 0
  for (const s of SEGS) {
    const dx = s.bx - s.ax
    const dz = s.bz - s.az
    const len2 = dx * dx + dz * dz
    const t = len2 > 0 ? Math.min(1, Math.max(0, ((x - s.ax) * dx + (z - s.az) * dz) / len2)) : 0
    const px = s.ax + dx * t - x
    const pz = s.az + dz * t - z
    const d2 = px * px + pz * pz
    const w = 1 / ((d2 + 0.02) * (d2 + 0.02))
    wsum += w
    esum += w * (s.ea + (s.eb - s.ea) * t)
    if (d2 < near.d) near.d = d2
  }
  near.d = Math.sqrt(near.d)
  near.e = esum / wsum
  return near
}

/** Land height in metres at (x, z) km. Equal to the line's elevation on the line (less a few metres for the bed). */
export function reliefHeight(x: number, z: number): number {
  const { d, e } = nearestOnLine(x, z)
  // Ridged noise: sharp crests, wide valleys.
  const ridge = 1 - Math.abs(fbm(x * 0.11 + 3.1, z * 0.11 - 1.7, 4, 11))
  const roll = fbm(x * 0.035, z * 0.035, 3, 5)
  const nearLine = smoothstep(0.3, 4, d)
  // Valley walls rise beside the line, more in the high country.
  const rise = nearLine * (260 + 0.45 * e) * ridge * ridge * ridge
  // Far from the line the land falls gently away from the massif towards the lowlands.
  const fall = smoothstep(6, 50, d) * e * 0.7
  const h = e - 12 + rise + nearLine * roll * 160 - fall
  return Math.max(2, h)
}

// Reaches well past Badulla to the north and east, so the default view never shows the edge in its far corner.
export const RELIEF_BOUNDS = { x0: -112, x1: 100, z0: -90, z1: 42 } as const
const STEP = 0.8

const GRASS_LOW = new Color('#7d9a5a')
const TEA = new Color('#5f8a4c')
const GRASS_HIGH = new Color('#8a9a6a')
const ROCK = new Color('#8c8574')
const tmp = new Color()

function landColor(m: number, slope: number, out: Color) {
  if (m < 700) out.copy(GRASS_LOW).lerp(TEA, m / 700)
  else if (m < 1700) out.copy(TEA).lerp(GRASS_HIGH, (m - 700) / 1000)
  else out.copy(GRASS_HIGH).lerp(ROCK, Math.min(1, (m - 1700) / 700))
  // Steep faces are rockier and darker.
  out.lerp(ROCK, Math.min(0.45, slope * 0.18)).multiplyScalar(1 - Math.min(0.2, slope * 0.08))
  return out
}

/** The relief as one flat-shaded, vertex-coloured mesh (non-indexed: each face shades flat), y in exaggerated km. */
export function buildRelief(): BufferGeometry {
  const { x0, x1, z0, z1 } = RELIEF_BOUNDS
  const nx = Math.ceil((x1 - x0) / STEP)
  const nz = Math.ceil((z1 - z0) / STEP)
  const H = new Float32Array((nx + 1) * (nz + 1))
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = reliefHeight(x0 + i * STEP, z0 + j * STEP)

  const pos = new Float32Array(nx * nz * 18)
  const col = new Float32Array(nx * nz * 18)
  let p = 0
  const put = (i: number, j: number, c: Color) => {
    const m = H[j * (nx + 1) + i]!
    pos[p] = x0 + i * STEP
    pos[p + 1] = elevationToY(m)
    pos[p + 2] = z0 + j * STEP
    col[p] = c.r
    col[p + 1] = c.g
    col[p + 2] = c.b
    p += 3
  }
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const h00 = H[j * (nx + 1) + i]!
      const h10 = H[j * (nx + 1) + i + 1]!
      const h01 = H[(j + 1) * (nx + 1) + i]!
      const h11 = H[(j + 1) * (nx + 1) + i + 1]!
      // Alternate the diagonal for a less regular facet pattern.
      const flip = (i + j) % 2 === 0
      const triA = flip ? [h00, h01, h11] : [h00, h01, h10]
      const triB = flip ? [h00, h11, h10] : [h10, h01, h11]
      const slopeOf = (t: number[]) => ((Math.max(...t) - Math.min(...t)) / 1000) * 3 / STEP
      landColor((triA[0]! + triA[1]! + triA[2]!) / 3, slopeOf(triA), tmp)
      if (flip) {
        put(i, j, tmp)
        put(i, j + 1, tmp)
        put(i + 1, j + 1, tmp)
      } else {
        put(i, j, tmp)
        put(i, j + 1, tmp)
        put(i + 1, j, tmp)
      }
      landColor((triB[0]! + triB[1]! + triB[2]!) / 3, slopeOf(triB), tmp)
      if (flip) {
        put(i, j, tmp)
        put(i + 1, j + 1, tmp)
        put(i + 1, j, tmp)
      } else {
        put(i + 1, j, tmp)
        put(i, j + 1, tmp)
        put(i + 1, j + 1, tmp)
      }
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}

/**
 * Points along the line between the given stations (in order), every `step` km, lifted `lift` above the relief so the
 * route reads clearly over the land.
 */
export function routePoints(stations: readonly Pick<MapStation, 'id' | 'elevation'>[], lift: number, step = 0.4): Vector3[] {
  const out: Vector3[] = []
  for (let i = 0; i < stations.length - 1; i++) {
    const a = point(stations[i]!)
    const b = point(stations[i + 1]!)
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    const n = Math.max(1, Math.ceil(len / step))
    for (let k = i === 0 ? 0 : 1; k <= n; k++) {
      const t = k / n
      const x = a.x + (b.x - a.x) * t
      const z = a.z + (b.z - a.z) * t
      out.push(new Vector3(x, elevationToY(reliefHeight(x, z)) + lift, z))
    }
  }
  return out
}

/** A smooth curve through route points, for the brass tube. */
export const routeCurve = (pts: Vector3[]) => new CatmullRomCurve3(pts, false, 'centripetal')
