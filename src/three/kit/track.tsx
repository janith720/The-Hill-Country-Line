'use client'

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Matrix4, Mesh, MeshLambertMaterial, Vector3 } from 'three'
import { getRideSnapshot } from '@/lib/rideStore'
import { createTrackFrame, frameAt, TRACK_LENGTH, U_MAX, U_MIN, type TrackFrame } from '@/lib/track'
import { box } from './geom'
import { BRIDGE } from './terrain'
import { distToBox } from './world'

/**
 * The permanent way (PROMPT.md §7): a ballast ribbon (with shoulders that tuck into the land, left off on the bridge
 * deck), two rails and sleepers, swept along the whole curve plus its 40-unit extensions. Built in chunks of about
 * 60 units, each merged into one flat-shaded mesh with vertex colours, and streamed by distance from the camera like
 * the land. Local track frame: x = right, y = up, rail head at y = 0.
 */

export const GAUGE = 0.56 // 1676 mm at about 3 m to the unit

type Profile = readonly (readonly [number, number])[]

const BALLAST: Profile = [
  [-1.15, -0.5],
  [-0.75, -0.17],
  [0.75, -0.17],
  [1.15, -0.5],
]
// Shoulders down into the bed, so the ballast never shows a gap over the faceted land.
const SHOULDERS: Profile[] = [
  [
    [-1.85, -1.05],
    [-1.15, -0.5],
  ],
  [
    [1.15, -0.5],
    [1.85, -1.05],
  ],
]
const railProfile = (x: number): Profile => [
  [x - 0.03, -0.12],
  [x - 0.025, 0],
  [x + 0.025, 0],
  [x + 0.03, -0.12],
]
const RAILS = [railProfile(-GAUGE / 2), railProfile(GAUGE / 2)]

const BALLAST_COL = new Color('#77706a')
const RAIL_COL = new Color('#5f6368')
const SLEEPER_HEX = '#5b4a3b'

const SWEEP_STEP = 0.6
const SLEEPER_STEP = 0.38
const CHUNK = 60
/** Chunk view radius from the camera, high and low tier. */
const VIEW = { high: 340, low: 170 }

/** Triangles swept along frames for each open profile, appended to pos / col. */
function sweep(profiles: readonly Profile[], frames: TrackFrame[], col: Color, pos: number[], cols: number[]) {
  const a = new Vector3()
  const at = (f: TrackFrame, x: number, y: number) =>
    a.copy(f.position).addScaledVector(f.right, x).addScaledVector(f.up, y)
  const put = (f: TrackFrame, x: number, y: number) => {
    at(f, x, y)
    pos.push(a.x, a.y, a.z)
    cols.push(col.r, col.g, col.b)
  }
  for (let i = 0; i < frames.length - 1; i++) {
    const f0 = frames[i]!
    const f1 = frames[i + 1]!
    for (const p of profiles) {
      for (let e = 0; e < p.length - 1; e++) {
        const [x0, y0] = p[e]!
        const [x1, y1] = p[e + 1]!
        put(f0, x0, y0)
        put(f0, x1, y1)
        put(f1, x1, y1)
        put(f0, x0, y0)
        put(f1, x1, y1)
        put(f1, x0, y0)
      }
    }
  }
}

function framesAlong(u0: number, u1: number, step: number): TrackFrame[] {
  const n = Math.max(1, Math.ceil(((u1 - u0) * TRACK_LENGTH) / step))
  const out: TrackFrame[] = []
  for (let i = 0; i <= n; i++) {
    const f = createTrackFrame()
    frameAt(u0 + ((u1 - u0) * i) / n, f)
    out.push(f)
  }
  return out
}

const basis = new Matrix4()
const back = new Vector3()

/** Matrix for an object sitting on the track frame f (local -z along travel), lifted by `lift` on f.up. */
export function frameMatrix(f: TrackFrame, out: Matrix4, lift = 0, side = 0): Matrix4 {
  back.copy(f.tangent).negate()
  basis.makeBasis(f.right, f.up, back)
  out.copy(basis)
  out.setPosition(
    f.position.x + f.up.x * lift + f.right.x * side,
    f.position.y + f.up.y * lift + f.right.y * side,
    f.position.z + f.up.z * lift + f.right.z * side,
  )
  return out
}

type Chunk = { mesh: Mesh; box: number[] }

function buildChunk(u0: number, u1: number, sleeper: BufferGeometry): BufferGeometry {
  const pos: number[] = []
  const col: number[] = []
  const frames = framesAlong(u0, u1, SWEEP_STEP)
  sweep([BALLAST], frames, BALLAST_COL, pos, col)
  // Shoulders everywhere but the bridge deck.
  const b0 = BRIDGE.u0 - 0.3 / TRACK_LENGTH
  const b1 = BRIDGE.u1 + 0.3 / TRACK_LENGTH
  if (u1 <= b0 || u0 >= b1) sweep(SHOULDERS, frames, BALLAST_COL, pos, col)
  else {
    if (u0 < b0) sweep(SHOULDERS, framesAlong(u0, b0, SWEEP_STEP), BALLAST_COL, pos, col)
    if (u1 > b1) sweep(SHOULDERS, framesAlong(b1, u1, SWEEP_STEP), BALLAST_COL, pos, col)
  }
  sweep(RAILS, frames, RAIL_COL, pos, col)
  // Sleepers, baked in.
  const sp = sleeper.getAttribute('position')
  const sc = sleeper.getAttribute('color')
  const f = createTrackFrame()
  const m = new Matrix4()
  const v = new Vector3()
  const first = Math.ceil(((u0 - U_MIN) * TRACK_LENGTH) / SLEEPER_STEP - 0.5)
  for (let k = first; ; k++) {
    const u = U_MIN + ((k + 0.5) * SLEEPER_STEP) / TRACK_LENGTH
    if (u >= u1) break
    frameAt(u, f)
    frameMatrix(f, m, -0.15)
    for (let i = 0; i < sp.count; i++) {
      v.fromBufferAttribute(sp, i).applyMatrix4(m)
      pos.push(v.x, v.y, v.z)
      col.push(sc.getX(i), sc.getY(i), sc.getZ(i))
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  g.computeVertexNormals()
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}

/** The permanent way (ballast, shoulders, rails and sleepers) for one stretch of the ride curve, as one geometry. */
export function buildTrackGeometry(u0: number, u1: number): BufferGeometry {
  const sleeper = box(0.95, 0.06, 0.14, 0, 0, 0, SLEEPER_HEX)
  const g = buildChunk(u0, u1, sleeper)
  sleeper.dispose()
  return g
}

export function Track() {
  const built = useMemo(() => {
    const sleeper = box(0.95, 0.06, 0.14, 0, 0, 0, SLEEPER_HEX)
    const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide })
    const total = (U_MAX - U_MIN) * TRACK_LENGTH
    const n = Math.ceil(total / CHUNK)
    const chunks: Chunk[] = []
    for (let i = 0; i < n; i++) {
      const u0 = U_MIN + ((U_MAX - U_MIN) * i) / n
      const u1 = U_MIN + ((U_MAX - U_MIN) * (i + 1)) / n
      const g = buildChunk(u0, u1, sleeper)
      const bb = g.boundingBox!
      const mesh = new Mesh(g, material)
      mesh.name = `track-${i}`
      chunks.push({ mesh, box: [bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z, bb.max.z] })
    }
    sleeper.dispose()
    return { chunks, material }
  }, [])

  useEffect(
    () => () => {
      for (const c of built.chunks) c.mesh.geometry.dispose()
      built.material.dispose()
    },
    [built],
  )

  // Mutated every frame through a ref (the React compiler forbids mutating hook values directly).
  const res = useRef(built)
  useFrame((state) => {
    const p = state.camera.position
    const R = getRideSnapshot().quality === 'low' ? VIEW.low : VIEW.high
    for (const c of res.current.chunks) {
      const b = c.box
      c.mesh.visible = distToBox(p.x, p.y, p.z, b[0]!, b[1]!, b[2]!, b[3]!, b[4]!, b[5]!) < R
    }
  }, -0.8)

  return (
    <group>
      {built.chunks.map((c) => (
        <primitive key={c.mesh.name} object={c.mesh} />
      ))}
    </group>
  )
}
