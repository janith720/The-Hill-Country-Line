import { BufferGeometry, Color, Float32BufferAttribute, Matrix4, Vector3 } from 'three'
import { LOOP_TUNNEL, LOOP_U } from '@/lib/builtModels'
import { createTrackFrame, frameAt, sampleAt } from '@/lib/track'
import { fbm, smoothstep } from '../kit/noise'

/**
 * The cut-away hill under the Demodara loop model (/how-it-was-built): a low-poly block of land around the real curve
 * nodes 20-31, a mound inside the loop with a shoulder carrying the station, cut down to the track bed along the open
 * line and kept over the tunnel beneath the station. Square, with earth walls on all four sides.
 */

export const LOOP_BOUNDS = { x0: 410, x1: 506, z0: -40, z1: 47, base: -4 } as const
const STEP = 1.5
const BED_DROP = 0.55
const CENTRE = { x: 475, z: -7 }
const SHOULDER = { x: 450, z: 20 }

type Sample = { x: number; y: number; z: number }

function samples(u0: number, u1: number, step: number): Sample[] {
  const out: Sample[] = []
  const p = new Vector3()
  const n = Math.ceil(((u1 - u0) * 1000) / step)
  for (let i = 0; i <= n; i++) {
    sampleAt(u0 + ((u1 - u0) * i) / n, p)
    out.push({ x: p.x, y: p.y, z: p.z })
  }
  return out
}

function nearest(list: Sample[], x: number, z: number) {
  let best = list[0]!
  let bd = Infinity
  for (const s of list) {
    const d = (s.x - x) ** 2 + (s.z - z) ** 2
    if (d < bd) {
      bd = d
      best = s
    }
  }
  return { s: best, d: Math.sqrt(bd) }
}

function segDist(x: number, z: number, a: { x: number; z: number }, b: { x: number; z: number }) {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(a.x + dx * t - x, a.z + dz * t - z)
}

const GRASS = new Color('#6f8f4e')
const GRASS_HI = new Color('#86995f')
const BED = new Color('#8a7f6e')
const EARTH = new Color('#7a5a3e')
const EARTH_DARK = new Color('#5e4632')

export function buildLoopHill(): BufferGeometry {
  const open = [...samples(LOOP_U[0] - 0.004, LOOP_TUNNEL[0], 0.6), ...samples(LOOP_TUNNEL[1], LOOP_U[1] + 0.004, 0.6)]
  const tunnel = samples(LOOP_TUNNEL[0], LOOP_TUNNEL[1], 0.6)
  const { x0, x1, z0, z1, base } = LOOP_BOUNDS
  const nx = Math.round((x1 - x0) / STEP)
  const nz = Math.round((z1 - z0) / STEP)
  const H = new Float32Array((nx + 1) * (nz + 1))
  const isBed = new Uint8Array((nx + 1) * (nz + 1))
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const x = x0 + i * STEP
      const z = z0 + j * STEP
      const r = Math.hypot(x - CENTRE.x, z - CENTRE.z)
      let h = 15 * Math.exp(-((r / 30) ** 2))
      h = Math.max(h, 11.2 * Math.exp(-((segDist(x, z, CENTRE, SHOULDER) / 11) ** 2)))
      h += fbm(x * 0.08, z * 0.08, 3, 7) * 1.4 + 0.6
      // Earth over the tunnel.
      const t = nearest(tunnel, x, z)
      h = Math.max(h, t.s.y + 5.2 - smoothstep(3.5, 11, t.d) * 5.2)
      // The open line: a level bed, blending into cuttings and banks.
      const o = nearest(open, x, z)
      const bed = o.s.y - BED_DROP
      const k = smoothstep(2.4, 7.5, o.d)
      h = bed + (h - bed) * k
      if (o.d < 2.6) isBed[j * (nx + 1) + i] = 1
      H[j * (nx + 1) + i] = Math.max(base + 0.5, h)
    }
  }

  const pos: number[] = []
  const col: number[] = []
  const c = new Color()
  const v = (i: number, j: number) => [x0 + i * STEP, H[j * (nx + 1) + i]!, z0 + j * STEP] as const
  const tri = (a: readonly number[], b: readonly number[], d: readonly number[], color: Color) => {
    pos.push(...a, ...b, ...d)
    for (let k = 0; k < 3; k++) col.push(color.r, color.g, color.b)
  }
  const shade = (y: number, bed: boolean, slope: number) => {
    if (bed) return c.copy(BED)
    c.copy(GRASS).lerp(GRASS_HI, Math.min(1, Math.max(0, y / 15)))
    return c.multiplyScalar(1 - Math.min(0.25, slope * 0.12))
  }
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = v(i, j)
      const b = v(i, j + 1)
      const cc = v(i + 1, j + 1)
      const d = v(i + 1, j)
      const bedQ = isBed[j * (nx + 1) + i]! + isBed[(j + 1) * (nx + 1) + i + 1]! >= 2
      const flip = (i + j) % 2 === 0
      const t1 = flip ? [a, b, cc] : [a, b, d]
      const t2 = flip ? [a, cc, d] : [d, b, cc]
      for (const t of [t1, t2]) {
        const ys = t.map((p) => p[1])
        const y = (ys[0]! + ys[1]! + ys[2]!) / 3
        tri(t[0]!, t[1]!, t[2]!, shade(y, bedQ, (Math.max(...ys) - Math.min(...ys)) / STEP))
      }
    }
  }
  // Earth walls on the four sides, in two bands, so the block reads as cut from the hillside.
  const wall = (pts: (readonly [number, number, number])[]) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const p = pts[k]!
      const q = pts[k + 1]!
      const mid = base + 1.6
      tri([p[0], base, p[2]], [q[0], base, q[2]], [q[0], mid, q[2]], EARTH_DARK)
      tri([p[0], base, p[2]], [q[0], mid, q[2]], [p[0], mid, p[2]], EARTH_DARK)
      tri([p[0], mid, p[2]], [q[0], mid, q[2]], [q[0], q[1], q[2]], EARTH)
      tri([p[0], mid, p[2]], [q[0], q[1], q[2]], [p[0], p[1], p[2]], EARTH)
    }
  }
  wall(Array.from({ length: nx + 1 }, (_, i) => v(i, nz))) // south face
  wall(Array.from({ length: nx + 1 }, (_, i) => v(nx - i, 0))) // north
  wall(Array.from({ length: nz + 1 }, (_, j) => v(0, nz - j))) // west
  wall(Array.from({ length: nz + 1 }, (_, j) => v(nx, j))) // east

  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}

/** The two portals of the tunnel beneath the station: level frames at each mouth, +z into the tunnel. */
export function loopPortals(): Matrix4[] {
  const f = createTrackFrame()
  return (
    [
      [LOOP_TUNNEL[0], 1],
      [LOOP_TUNNEL[1], -1],
    ] as const
  ).map(([u, inward]) => {
    frameAt(u, f)
    const fwd = new Vector3(f.tangent.x * inward, 0, f.tangent.z * inward).normalize()
    const right = new Vector3(-fwd.z, 0, fwd.x)
    return new Matrix4().makeBasis(right, new Vector3(0, 1, 0), fwd).setPosition(f.position)
  })
}
