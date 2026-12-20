import { BufferAttribute, BufferGeometry, Color } from 'three'
import { createTrackFrame, frameAt, sampleAt, TRACK_LENGTH, TRACK_U, U_MAX, U_MIN } from '@/lib/track'
import { v1Stations } from '@/data/line'
import { Vector3 } from 'three'
import { clamp, fbm, hash2, smoothstep } from './noise'

/**
 * The land (PROMPT.md §7): one height field that follows the track, computed once on a regular grid and shared by the
 * terrain meshes, plant placement and the camera guard (so nothing floats and the camera never enters a hill).
 *
 * Height at a point comes from the nearest open track (a coarse spatial hash of short segments makes that lookup
 * cheap): a levelled bed beside the rails, hills on the inside of each bend and a drop on the outside, layered noise.
 * Where two stretches of line are near each other the two profiles blend. Tunnels raise a ridge over the line (the
 * Summit Tunnel and the lower track beneath Demodara); the Nine Arch Bridge opens a ravine under its deck.
 */

export const L = TRACK_LENGTH

/** Tunnels: u range (portal to portal) and earth cover over the rail at the centre line. */
export const TUNNELS = [
  { id: 'summit', u0: TRACK_U.tunnelIn, u1: TRACK_U.tunnelOut, cover: 7.5 },
  // The lower track beneath Demodara: from the south of the loop to the tunnel exit, under the station's hill.
  { id: 'demodara', u0: 0.7995, u1: TRACK_U.tunnelExit, cover: 5.6 },
] as const

export const BRIDGE = { u0: TRACK_U.bridgeIn, u1: TRACK_U.bridgeOut, depth: 9.5 } as const

/** Rail head to the levelled bed under the ballast. */
export const BED_DROP = 0.55
/** Half width of the levelled bed beside the rails. */
export const BED_HALF = 3.6

export const inTunnel = (u: number) => TUNNELS.some((t) => u >= t.u0 && u <= t.u1)

/* ---------- Track segments and a spatial hash ---------- */

const SEG_STEP = 1 // units of arc length between samples
const HASH_CELL = 10

const KIND_OPEN = 0
const KIND_BRIDGE = 1
const KIND_TUNNEL = 2

type Segs = {
  n: number
  x: Float64Array
  y: Float64Array
  z: Float64Array
  u: Float64Array
  kind: Uint8Array
  hx0: number
  hz0: number
  hnx: number
  hnz: number
  cellStart: Int32Array
  cellItems: Int32Array
}

let segs: Segs | null = null

function buildSegs(): Segs {
  const total = (U_MAX - U_MIN) * L
  const n = Math.ceil(total / SEG_STEP) + 1
  const x = new Float64Array(n)
  const y = new Float64Array(n)
  const z = new Float64Array(n)
  const u = new Float64Array(n)
  const p = new Vector3()
  for (let i = 0; i < n; i++) {
    const uu = U_MIN + ((U_MAX - U_MIN) * i) / (n - 1)
    sampleAt(uu, p)
    x[i] = p.x
    y[i] = p.y
    z[i] = p.z
    u[i] = uu
  }
  const kind = new Uint8Array(n - 1)
  for (let i = 0; i < n - 1; i++) {
    const um = (u[i]! + u[i + 1]!) / 2
    kind[i] = inTunnel(um) ? KIND_TUNNEL : um >= BRIDGE.u0 && um <= BRIDGE.u1 ? KIND_BRIDGE : KIND_OPEN
  }
  let minX = Infinity
  let minZ = Infinity
  let maxX = -Infinity
  let maxZ = -Infinity
  for (let i = 0; i < n; i++) {
    minX = Math.min(minX, x[i]!)
    maxX = Math.max(maxX, x[i]!)
    minZ = Math.min(minZ, z[i]!)
    maxZ = Math.max(maxZ, z[i]!)
  }
  const hx0 = minX - HASH_CELL
  const hz0 = minZ - HASH_CELL
  const hnx = Math.ceil((maxX - minX) / HASH_CELL) + 3
  const hnz = Math.ceil((maxZ - minZ) / HASH_CELL) + 3
  const counts = new Int32Array(hnx * hnz + 1)
  const forCells = (i: number, fn: (c: number) => void) => {
    const ax = Math.floor((Math.min(x[i]!, x[i + 1]!) - hx0) / HASH_CELL)
    const bx = Math.floor((Math.max(x[i]!, x[i + 1]!) - hx0) / HASH_CELL)
    const az = Math.floor((Math.min(z[i]!, z[i + 1]!) - hz0) / HASH_CELL)
    const bz = Math.floor((Math.max(z[i]!, z[i + 1]!) - hz0) / HASH_CELL)
    for (let cz = az; cz <= bz; cz++) for (let cx = ax; cx <= bx; cx++) fn(cz * hnx + cx)
  }
  for (let i = 0; i < n - 1; i++) forCells(i, (c) => counts[c + 1]!++)
  for (let c = 0; c < hnx * hnz; c++) counts[c + 1]! += counts[c]!
  const cellStart = counts
  const fill = new Int32Array(hnx * hnz)
  const cellItems = new Int32Array(cellStart[hnx * hnz]!)
  for (let i = 0; i < n - 1; i++)
    forCells(i, (c) => {
      cellItems[cellStart[c]! + fill[c]!++] = i
    })
  return { n, x, y, z, u, kind, hx0, hz0, hnx, hnz, cellStart, cellItems }
}

function getSegs(): Segs {
  if (!segs) segs = buildSegs()
  return segs
}

type Near = { d: number; u: number; y: number; side: number; kind: number }
const newNear = (): Near => ({ d: Infinity, u: 0, y: 0, side: 1, kind: 0 })

/**
 * Nearest segment to (px, pz) among kinds in `mask` (bit per kind), skipping segments within `exU` +- `exW` of u,
 * searching no further than maxR. Ring search over the hash: stops once no closer segment can exist.
 */
function nearest(px: number, pz: number, mask: number, exU: number, exW: number, maxR: number, out: Near): Near {
  const s = getSegs()
  out.d = Infinity
  const cx = Math.floor((px - s.hx0) / HASH_CELL)
  const cz = Math.floor((pz - s.hz0) / HASH_CELL)
  const maxRing = Math.ceil(maxR / HASH_CELL) + 1
  for (let r = 0; r <= maxRing; r++) {
    for (let dz = -r; dz <= r; dz++) {
      const zz = cz + dz
      if (zz < 0 || zz >= s.hnz) continue
      const edge = dz === -r || dz === r
      for (let dx = -r; dx <= r; dx += edge ? 1 : 2 * r) {
        const xx = cx + dx
        if (xx >= 0 && xx < s.hnx) {
          const c = zz * s.hnx + xx
          for (let k = s.cellStart[c]!; k < s.cellStart[c + 1]!; k++) {
            const i = s.cellItems[k]!
            if (!((mask >> s.kind[i]!) & 1)) continue
            const ax = s.x[i]!
            const az = s.z[i]!
            const ex = s.x[i + 1]! - ax
            const ez = s.z[i + 1]! - az
            const len2 = ex * ex + ez * ez
            let t = len2 > 0 ? ((px - ax) * ex + (pz - az) * ez) / len2 : 0
            t = t < 0 ? 0 : t > 1 ? 1 : t
            const u = s.u[i]! + (s.u[i + 1]! - s.u[i]!) * t
            if (exW > 0 && Math.abs(u - exU) < exW) continue
            const qx = ax + ex * t
            const qz = az + ez * t
            const d = Math.hypot(px - qx, pz - qz)
            if (d < out.d) {
              out.d = d
              out.u = u
              out.y = s.y[i]! + (s.y[i + 1]! - s.y[i]!) * t
              out.side = -(px - ax) * ez + (pz - az) * ex >= 0 ? 1 : -1
              out.kind = s.kind[i]!
            }
          }
        }
        if (r === 0) break
      }
    }
    if (out.d <= r * HASH_CELL || r * HASH_CELL > maxR) break
  }
  return out
}

/* ---------- Area parameters along the line ---------- */

// [u, hill height, drop depth, hill reach, drop reach, symmetric part (-1 drop .. 1 hill), noise]
// prettier-ignore
const AREA: readonly (readonly number[])[] = [
  [-0.05, 14, 8, 22, 20, 0.35, 5],
  [0.0, 14, 8, 22, 20, 0.35, 5], // Nanu Oya: tea hills
  [0.09, 12, 8, 20, 20, 0.3, 4],
  [0.15, 9, 6, 22, 22, 0.25, 3], // Pattipola plateau
  [0.21, 16, 18, 18, 16, 0.2, 4],
  [0.3, 22, 32, 16, 15, 0.1, 4.5], // the ridges
  [0.37, 24, 38, 14, 14, 0.1, 4.5], // Haputale: steep drop on the outside
  [0.43, 16, 22, 18, 14, 0.2, 4],
  [0.5, 18, 14, 18, 16, 0.35, 4], // Ella
  [0.555, 18, 10, 16, 16, 0.6, 4],
  [0.59, 16, 8, 14, 16, 0.85, 3], // bridge: jungle on both sides
  [0.625, 12, 8, 16, 16, 0.4, 3],
  [0.66, 6, 7, 18, 18, -0.35, 2], // Demodara: the station on a hilltop
  [0.7, 12, 7, 14, 18, 0, 3], // the loop: a hill inside it
  [0.79, 10, 6, 14, 18, 0, 3],
  [0.87, 14, 6, 18, 20, 0.45, 4], // the valley
  [0.95, 12, 4, 20, 24, 0.4, 3],
  [1.0, 10, 3, 22, 24, 0.3, 2], // Badulla
  [1.05, 10, 3, 22, 24, 0.3, 2],
]

const areaOut = [0, 0, 0, 0, 0, 0]
function area(u: number): number[] {
  let i = 0
  while (i < AREA.length - 2 && u > AREA[i + 1]![0]!) i++
  const a = AREA[i]!
  const b = AREA[i + 1]!
  const t = clamp((u - a[0]!) / (b[0]! - a[0]!), 0, 1)
  for (let k = 0; k < 6; k++) areaOut[k] = a[k + 1]! + (b[k + 1]! - a[k + 1]!) * t
  return areaOut
}

/** Which side the hill is on (+1 right of travel, -1 left), from the smoothed bend direction: hills inside bends. */
const SIDE_N = 1200
let sideTable: Float32Array | null = null
function hillSide(u: number): number {
  if (!sideTable) {
    const raw = new Float32Array(SIDE_N)
    const ta = new Vector3()
    const tb = new Vector3()
    const p = new Vector3()
    const step = 10 / L
    for (let i = 0; i < SIDE_N; i++) {
      const uu = U_MIN + ((U_MAX - U_MIN) * i) / (SIDE_N - 1)
      sampleAt(uu - step, p, ta)
      sampleAt(uu + step, p, tb)
      // Turn toward the right (+) or left (-): change of tangent dotted with right = (-tz, 0, tx).
      raw[i] = (tb.x - ta.x) * -ta.z + (tb.z - ta.z) * ta.x
    }
    sideTable = new Float32Array(SIDE_N)
    const w = Math.round((30 / L / (U_MAX - U_MIN)) * SIDE_N)
    for (let i = 0; i < SIDE_N; i++) {
      let s = 0
      let c = 0
      for (let k = -w; k <= w; k++) {
        const j = i + k
        if (j >= 0 && j < SIDE_N) {
          s += raw[j]!
          c++
        }
      }
      sideTable[i] = clamp((s / c) * 4, -1, 1)
    }
  }
  const f = clamp((u - U_MIN) / (U_MAX - U_MIN), 0, 1) * (SIDE_N - 1)
  const i = Math.min(Math.floor(f), SIDE_N - 2)
  return sideTable[i]! + (sideTable[i + 1]! - sideTable[i]!) * (f - i)
}

/** Stations widen the bed on the platform side (left) so buildings stand on level ground. */
const STATION_U = v1Stations.map((s) => s.u)
const ST_N = 4000
let stationTable: Float32Array | null = null
function stationNear(u: number): number {
  if (!stationTable) {
    stationTable = new Float32Array(ST_N)
    for (let i = 0; i < ST_N; i++) {
      const uu = U_MIN + ((U_MAX - U_MIN) * i) / (ST_N - 1)
      let best = 0
      for (const su of STATION_U) best = Math.max(best, 1 - smoothstep(16, 28, Math.abs(uu - su) * L))
      stationTable[i] = best
    }
  }
  const f = clamp((u - U_MIN) / (U_MAX - U_MIN), 0, 1) * (ST_N - 1)
  const i = Math.min(Math.floor(f), ST_N - 2)
  return stationTable[i]! + (stationTable[i + 1]! - stationTable[i]!) * (f - i)
}

export function bedHalf(u: number, side: number): number {
  const st = stationNear(u)
  return BED_HALF + (side < 0 ? 7 : 1.5) * st
}

/** Depth of the ravine under the bridge at u, 0 at the abutments. */
function ravineDepth(u: number): number {
  const s = (u - BRIDGE.u0) / (BRIDGE.u1 - BRIDGE.u0)
  if (s <= 0.04 || s >= 0.96) return 0
  return BRIDGE.depth * Math.pow(Math.sin((Math.PI * (s - 0.04)) / 0.92), 0.7)
}

/** The cross-section profile beside the nearest track point. */
function profile(n: Near, dOverride = -1): number {
  const nd = dOverride >= 0 ? dOverride : n.d
  const [hill, drop, lh, ld, sym] = area(n.u) as [number, number, number, number, number, number]
  const bed = n.y - BED_DROP
  const dd = Math.max(0, nd - bedHalf(n.u, n.side))
  const hillH = hill * (1 - Math.exp(-((dd / lh) ** 2))) + 0.07 * dd
  const dropH = -drop * (1 - Math.exp(-((dd / ld) ** 2)))
  const base = sym >= 0 ? sym * hillH : -sym * dropH
  const t = n.side * hillSide(n.u)
  let h = t >= 0 ? base + (hillH - base) * t : base + (dropH - base) * -t
  if (n.kind === KIND_BRIDGE || (n.u > BRIDGE.u0 - 0.002 && n.u < BRIDGE.u1 + 0.002)) {
    h -= ravineDepth(n.u) * (1 - smoothstep(26, 70, nd))
  }
  return bed + h
}

/** Earth over a tunnel: 0 at each portal, full cover a few units inside. */
function tunnelRise(n: Near): number {
  for (const t of TUNNELS) {
    if (n.u >= t.u0 - 1e-6 && n.u <= t.u1 + 1e-6) {
      const ramp = 3 / L
      const c = smoothstep(t.u0, t.u0 + ramp, n.u) * smoothstep(t.u1, t.u1 - ramp, n.u)
      return n.y - BED_DROP + c * (t.cover + 0.25 * n.d) - Math.max(0, n.d - 14) * 0.9
    }
  }
  return -Infinity
}

/* ---------- The height field ---------- */

export const TERRAIN_SPACING = 2
const MARGIN = 130

export type TerrainField = {
  x0: number
  z0: number
  nx: number
  nz: number
  s: number
  /** Heights, row-major (z rows of x). */
  h: Float32Array
  /** Horizontal distance to the nearest open track or bridge deck. */
  d: Float32Array
  /** u of that nearest point. */
  u: Float32Array
  /** Side of that track: +1 right of travel, -1 left. */
  side: Int8Array
  minH: number
  maxH: number
}

let field: TerrainField | null = null

const n1 = newNear()
const n2 = newNear()
const nt = newNear()
const MASK_OPEN = (1 << KIND_OPEN) | (1 << KIND_BRIDGE)
const MASK_TUNNEL = 1 << KIND_TUNNEL
const BLEND = 16

const TUNNEL_BOX = TUNNELS.map((t) => {
  const p = new Vector3()
  let x0 = Infinity
  let x1 = -Infinity
  let z0 = Infinity
  let z1 = -Infinity
  for (let k = 0; k <= 40; k++) {
    sampleAt(t.u0 + ((t.u1 - t.u0) * k) / 40, p)
    x0 = Math.min(x0, p.x)
    x1 = Math.max(x1, p.x)
    z0 = Math.min(z0, p.z)
    z1 = Math.max(z1, p.z)
  }
  const m = 60
  return [x0 - m, x1 + m, z0 - m, z1 + m] as const
})

/** Fine detail added on top of the base height (also on interpolated far ground). */
function detail(x: number, z: number, amp: number): number {
  return amp * 0.35 * fbm(x * 0.07, z * 0.07, 2, 11)
}

/**
 * Base height of the land at (x, z), computed from the track (no grid), without the fine detail noise.
 * Writes the nearest open track into `info` and returns the weight of fine detail in info.kind's place via detailW.
 */
const detailW = { w: 0, amp: 0 }
export function computeHeight(x: number, z: number, info?: Near): number {
  nearest(x, z, MASK_OPEN, 0, 0, 400, n1)
  let h = profile(n1)
  const bed1 = n1.d < 12 ? profile(n1, 0) : 0
  nearest(x, z, MASK_OPEN, n1.u, 0.07, n1.d + BLEND, n2)
  let bed2 = 0
  let w2 = 0
  if (n2.d < n1.d + BLEND) {
    w2 = 0.5 * (1 - smoothstep(0, BLEND, n2.d - n1.d))
    h = h + (profile(n2) - h) * w2
    if (n2.d < 12) bed2 = profile(n2, 0)
  }
  const a = area(n1.u)
  const fadeN =
    smoothstep(BED_HALF, BED_HALF + 10, n1.d) * (1 - w2 * 2 * (1 - smoothstep(BED_HALF, BED_HALF + 10, n2.d)))
  h += fadeN * a[5]! * fbm(x * 0.018, z * 0.018, 3, 7)
  detailW.w = fadeN
  detailW.amp = a[5]!
  let tunnelD = Infinity
  for (let t = 0; t < TUNNELS.length; t++) {
    const b = TUNNEL_BOX[t]!
    if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) {
      nearest(x, z, MASK_TUNNEL, 0, 0, 60, nt)
      if (nt.d < 60) {
        h = Math.max(h, tunnelRise(nt))
        tunnelD = nt.d
      }
      break
    }
  }
  // Keep the bed of every nearby open line level, except over a tunnel clearly nearer than the open
  // line (otherwise the bed would reach several units into the mouth and expose the brick tube).
  if (n1.d < 12 && n1.d <= tunnelD + 1.5) h = bed1 + (h - bed1) * smoothstep(bedHalf(n1.u, n1.side) - 0.5, bedHalf(n1.u, n1.side) + 2.5, n1.d)
  if (w2 > 0 && n2.d < 12 && n2.d <= tunnelD + 1.5)
    h = bed2 + (h - bed2) * smoothstep(bedHalf(n2.u, n2.side) - 0.5, bedHalf(n2.u, n2.side) + 2.5, n2.d)
  if (info) Object.assign(info, n1)
  return h
}

/** The shared height field, built on first use (about 100k grid points; a one-off cost at load). */
export function getTerrain(): TerrainField {
  if (field) return field
  const s = getSegs()
  let minX = Infinity
  let minZ = Infinity
  let maxX = -Infinity
  let maxZ = -Infinity
  for (let i = 0; i < s.n; i++) {
    minX = Math.min(minX, s.x[i]!)
    maxX = Math.max(maxX, s.x[i]!)
    minZ = Math.min(minZ, s.z[i]!)
    maxZ = Math.max(maxZ, s.z[i]!)
  }
  const S = TERRAIN_SPACING
  const x0 = Math.floor((minX - MARGIN) / 64) * 64
  const z0 = Math.floor((minZ - MARGIN) / 64) * 64
  const nx = Math.ceil((maxX + MARGIN - x0) / 64) * (64 / S) + 1
  const nz = Math.ceil((maxZ + MARGIN - z0) / 64) * (64 / S) + 1
  const h = new Float32Array(nx * nz)
  const d = new Float32Array(nx * nz)
  const u = new Float32Array(nx * nz)
  const side = new Int8Array(nx * nz)
  const info = newNear()
  // Coarse pass every C grid points; far from the line the fine grid interpolates it (the profile is smooth there).
  const C = 4
  const cnx = (nx - 1) / C + 1
  const cnz = (nz - 1) / C + 1
  const ch = new Float32Array(cnx * cnz)
  const cd = new Float32Array(cnx * cnz)
  const ca = new Float32Array(cnx * cnz)
  for (let j = 0; j < cnz; j++) {
    for (let i = 0; i < cnx; i++) {
      const k = j * cnx + i
      ch[k] = computeHeight(x0 + i * C * S, z0 + j * C * S, info)
      cd[k] = info.d
      ca[k] = detailW.amp
      const f = (j * C) * nx + i * C
      d[f] = info.d
      u[f] = info.u
      side[f] = info.side
    }
  }
  const NEAR = 46
  let minH = Infinity
  let maxH = -Infinity
  for (let j = 0; j < nz; j++) {
    const cj = Math.min(Math.floor(j / C), cnz - 2)
    const fz = j / C - cj
    for (let i = 0; i < nx; i++) {
      const ci = Math.min(Math.floor(i / C), cnx - 2)
      const fx = i / C - ci
      const k = j * nx + i
      const c00 = cj * cnx + ci
      const near = Math.min(cd[c00]!, cd[c00 + 1]!, cd[c00 + cnx]!, cd[c00 + cnx + 1]!) < NEAR
      const x = x0 + i * S
      const z = z0 + j * S
      let v: number
      if (near) {
        v = computeHeight(x, z, info)
        v += detail(x, z, detailW.amp) * detailW.w
        d[k] = info.d
        u[k] = info.u
        side[k] = info.side
      } else {
        const a = ch[c00]! + (ch[c00 + 1]! - ch[c00]!) * fx
        const b = ch[c00 + cnx]! + (ch[c00 + cnx + 1]! - ch[c00 + cnx]!) * fx
        v = a + (b - a) * fz + detail(x, z, ca[c00]!)
        const ni = Math.round(fx) + ci
        const nj = Math.round(fz) + cj
        const f = nj * C * nx + ni * C
        if (f !== k) {
          d[k] = d[f]!
          u[k] = u[f]!
          side[k] = side[f]!
        }
      }
      h[k] = v
      if (v < minH) minH = v
      if (v > maxH) maxH = v
    }
  }
  field = { x0, z0, nx, nz, s: S, h, d, u, side, minH, maxH }
  return field
}

/**
 * Height of the land mesh at (x, z), interpolated on the same triangles the mesh draws (each cell is split along
 * its (i, j) -> (i+1, j+1) diagonal), so anything placed with it sits exactly on the surface.
 */
export function terrainHeight(x: number, z: number): number {
  const f = getTerrain()
  const gx = clamp((x - f.x0) / f.s, 0, f.nx - 1.001)
  const gz = clamp((z - f.z0) / f.s, 0, f.nz - 1.001)
  const i = Math.floor(gx)
  const j = Math.floor(gz)
  const fx = gx - i
  const fz = gz - j
  const k = j * f.nx + i
  const h00 = f.h[k]!
  const h10 = f.h[k + 1]!
  const h01 = f.h[k + f.nx]!
  const h11 = f.h[k + f.nx + 1]!
  return fx >= fz ? h00 + (h10 - h00) * fx + (h11 - h10) * fz : h00 + (h11 - h01) * fx + (h01 - h00) * fz
}

/** Distance to the nearest open track (nearest grid point), its u and side. */
export function trackNear(x: number, z: number, out: { d: number; u: number; side: number }) {
  const f = getTerrain()
  const i = clamp(Math.round((x - f.x0) / f.s), 0, f.nx - 1)
  const j = clamp(Math.round((z - f.z0) / f.s), 0, f.nz - 1)
  const k = j * f.nx + i
  out.d = f.d[k]!
  out.u = f.u[k]!
  out.side = f.side[k]!
  return out
}

/** Slope (rise over run) at (x, z) from the grid. */
export function terrainSlope(x: number, z: number): number {
  const e = TERRAIN_SPACING
  const dx = terrainHeight(x + e, z) - terrainHeight(x - e, z)
  const dz = terrainHeight(x, z + e) - terrainHeight(x, z - e)
  return Math.hypot(dx, dz) / (2 * e)
}

/* ---------- Colours ---------- */

// [u, hex] ground colour by area.
const GROUND: readonly (readonly [number, string])[] = [
  [-0.05, '#5b7840'],
  [0.08, '#5e7a44'], // tea
  [0.13, '#6c7a58'], // cloud grass
  [0.21, '#727f52'],
  [0.32, '#89894f'], // open ridges, golden grass
  [0.44, '#7e8a4c'],
  [0.52, '#64803f'], // Ella
  [0.575, '#41693a'], // jungle
  [0.8, '#4a713b'],
  [0.9, '#5d8640'], // paddy valley
  [1.05, '#5f8742'],
]
const groundCols = GROUND.map(([u, hex]) => [u, new Color(hex)] as const)
const ROCK = new Color('#7a6c5a')
const BED = new Color('#6d6355')
const DARK_EARTH = new Color('#4c4a3a')
const tc = new Color()

export function groundColor(u: number, out: Color): Color {
  let i = 0
  while (i < groundCols.length - 2 && u > groundCols[i + 1]![0]) i++
  const a = groundCols[i]!
  const b = groundCols[i + 1]!
  return out.copy(a[1]).lerp(b[1], clamp((u - a[0]) / (b[0] - a[0]), 0, 1))
}

/** Vertex colour of the land at grid point k: area tint, bare earth on steep slopes, the bed by the rails. */
function vertexColor(f: TerrainField, i: number, j: number, out: Color): Color {
  const k = j * f.nx + i
  const x = f.x0 + i * f.s
  const z = f.z0 + j * f.s
  const u = f.u[k]!
  groundColor(u, out)
  const ii = Math.min(i, f.nx - 2)
  const jj = Math.min(j, f.nz - 2)
  const kk = jj * f.nx + ii
  const slope = Math.hypot(f.h[kk + 1]! - f.h[kk]!, f.h[kk + f.nx]! - f.h[kk]!) / f.s
  out.lerp(ROCK, smoothstep(0.65, 1.4, slope) * 0.75)
  const bed = 1 - smoothstep(bedHalf(u, f.side[k]!) - 0.5, bedHalf(u, f.side[k]!) + 1.5, f.d[k]!)
  if (bed > 0 && !inTunnel(u)) out.lerp(BED, bed * 0.85)
  // Low ground (ravines, valley floors) a little darker; high ground a little paler.
  const rel = f.h[k]! - (sampleY(u) - BED_DROP)
  if (rel < -3) out.lerp(DARK_EARTH, smoothstep(-3, -12, rel) * 0.35)
  if (rel > 6) out.lerp(tc.set('#a2a383'), smoothstep(6, 30, rel) * 0.18)
  const j2 = hash2(Math.floor(x / 4), Math.floor(z / 4), 3) - 0.5
  out.multiplyScalar(1 + j2 * 0.09)
  return out
}

const yTmp = new Vector3()
function sampleY(u: number): number {
  return sampleAt(u, yTmp).y
}

/* ---------- Meshes ---------- */

export const TILE = 64

/** Grid indices covered by tile (tx, tz) for a mesh with grid step `step` (in grid points). */
export function tileCount(f: TerrainField) {
  return { tx: Math.round((f.nx - 1) * f.s / TILE), tz: Math.round((f.nz - 1) * f.s / TILE) }
}

/**
 * One tile of land as an indexed low-poly grid (flat-shaded by the material), with vertex colours and a skirt
 * hanging below its edges so neighbouring tiles of other detail never show gaps. `step` is the grid stride.
 */
export function buildTileGeometry(f: TerrainField, tx: number, tz: number, step: number, skirt: number): BufferGeometry {
  const per = TILE / f.s
  const i0 = tx * per
  const j0 = tz * per
  const n = per / step + 1
  const vCount = n * n + (skirt > 0 ? 4 * n : 0)
  const pos = new Float32Array(vCount * 3)
  const col = new Float32Array(vCount * 3)
  const c = new Color()
  let v = 0
  const put = (i: number, j: number, dy: number) => {
    const k = j * f.nx + i
    pos[v * 3] = f.x0 + i * f.s
    pos[v * 3 + 1] = f.h[k]! + dy
    pos[v * 3 + 2] = f.z0 + j * f.s
    vertexColor(f, i, j, c)
    if (dy < 0) c.multiplyScalar(0.8)
    col[v * 3] = c.r
    col[v * 3 + 1] = c.g
    col[v * 3 + 2] = c.b
    v++
  }
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) put(i0 + a * step, j0 + b * step, 0)
  const index: number[] = []
  for (let b = 0; b < n - 1; b++) {
    for (let a = 0; a < n - 1; a++) {
      const p00 = b * n + a
      const p10 = p00 + 1
      const p01 = p00 + n
      const p11 = p01 + 1
      // Split along (i, j) -> (i+1, j+1), matching terrainHeight.
      index.push(p00, p11, p10, p00, p01, p11)
    }
  }
  if (skirt > 0) {
    // Four edges, each a strip hanging `skirt` below the edge vertices.
    const edges: [number, number][][] = [[], [], [], []]
    for (let a = 0; a < n; a++) {
      edges[0]!.push([a, 0])
      edges[1]!.push([n - 1, a])
      edges[2]!.push([n - 1 - a, n - 1])
      edges[3]!.push([0, n - 1 - a])
    }
    for (const e of edges) {
      const base = v
      for (const [a, b] of e) put(i0 + a * step, j0 + b * step, -skirt)
      for (let q = 0; q < n - 1; q++) {
        const top0 = e[q]![1] * n + e[q]![0]
        const top1 = e[q + 1]![1] * n + e[q + 1]![0]
        const bot0 = base + q
        const bot1 = base + q + 1
        index.push(top0, bot0, top1, top1, bot0, bot1)
      }
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('color', new BufferAttribute(col, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}

/** Track frame helper for placing structures level on the line. */
export function levelFrameAt(u: number, out = createTrackFrame()) {
  frameAt(u, out)
  out.tangent.y = 0
  out.tangent.normalize()
  out.right.set(-out.tangent.z, 0, out.tangent.x)
  out.up.set(0, 1, 0)
  return out
}
