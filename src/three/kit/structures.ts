import {
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  Vector3,
} from 'three'
import { v1Stations } from '@/data/line'
import { createTrackFrame, frameAt, type TrackFrame } from '@/lib/track'
import { box, merge, prism, solid, TriBuilder } from './geom'
import { KeepOut } from './keepout'
import { rng } from './noise'
import { L, levelFrameAt, terrainHeight, terrainSlope, trackNear, TUNNELS } from './terrain'
import type { FrameCtx, WorldPart } from './world'

/**
 * Built things along the line (PROMPT.md §7): platforms that follow the curve, station buildings at the five stops and
 * small halts at the pass-through stations (cream sign boards, roofs, lamps), signal posts, estate bungalows, village
 * and town houses, and a little life: two tea pluckers on a slope, a dog on Ella's platform, washing on a line.
 * Static parts are merged into one mesh; houses are instanced; every lamp and lit window is one instanced mesh whose
 * glow follows the theme's lamps (stronger at dusk and on the night train).
 */


const PLATFORM_TOP = 0.22
const PLATFORM_EDGE = -0.68
const PLATFORM_BACK = -3.4

const CREAM = '#efe6cf'
const WALL = '#ddd2b6'
const ROOF_RED = '#7d3e2f'
const DARK = '#2c2a28'
const POLE = '#3b3d3f'

const m4 = new Matrix4()
const basis = new Matrix4()
const back = new Vector3()

function frameMat(f: TrackFrame, out: Matrix4) {
  back.copy(f.tangent).negate()
  basis.makeBasis(f.right, f.up, back)
  out.copy(basis).setPosition(f.position)
  return out
}

/** Add a geometry transformed by m into the builder. */
function addAt(tb: TriBuilder, g: BufferGeometry, m: Matrix4) {
  g.applyMatrix4(m)
  tb.add(g)
}

type Lamp = { x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number }

function gable(w: number, h: number, len: number, hex: string) {
  // Profile in x-y, extruded along z, then the ridge turned to run along x.
  const g = prism(
    [
      [-w / 2, 0],
      [w / 2, 0],
      [0, h],
    ],
    len,
    hex,
  )
  return g.rotateY(Math.PI / 2)
}

/* ---------- Stations ---------- */

function addStation(tb: TriBuilder, lamps: Lamp[], u: number, stop: boolean, keepOut: KeepOut, dog: boolean) {
  const half = stop ? 15 : 8
  const f = createTrackFrame()
  // Platform pieces follow the curve.
  for (let s = -half; s < half; s += 1.5) {
    levelFrameAt(u + (s + 0.75) / L, f)
    frameMat(f, m4)
    const w = PLATFORM_EDGE - PLATFORM_BACK
    addAt(tb, box(w, 1.9, 1.55, (PLATFORM_EDGE + PLATFORM_BACK) / 2, PLATFORM_TOP - 0.95, 0, '#8f897d'), m4)
    addAt(tb, box(0.22, 0.03, 1.55, PLATFORM_EDGE - 0.11, PLATFORM_TOP + 0.01, 0, '#d9d0b6'), m4)
  }
  levelFrameAt(u, f)
  frameMat(f, m4)
  const parts: BufferGeometry[] = []
  if (stop) {
    // Station building behind the platform, with a canopy over the platform.
    const bx = -5.1
    parts.push(
      box(2.8, 2.4, 8.4, bx, PLATFORM_TOP - 1.0, 0, '#857c6f'), // plinth into the ground
      box(2.6, 1.9, 8, bx, PLATFORM_TOP + 0.95, 0, WALL),
      gable(3.4, 1.0, 9.0, ROOF_RED).translate(bx, PLATFORM_TOP + 1.9, 0),
      box(0.06, 1.1, 0.7, bx + 1.31, PLATFORM_TOP + 0.55, 0, '#4a3424'), // door
      box(2.0, 0.08, 9, -2.1, PLATFORM_TOP + 2.15, 0, '#6d6a62'), // canopy
    )
    for (const z of [-3.6, 0, 3.6]) parts.push(box(0.1, 2.1, 0.1, -1.4, PLATFORM_TOP + 1.05, z, POLE))
    for (const z of [-2.6, 2.6]) {
      parts.push(box(0.05, 0.55, 0.8, bx + 1.31, PLATFORM_TOP + 1.05, z, '#3d3a35'))
      lamps.push(lampAt(f, bx + 1.36, PLATFORM_TOP + 1.05, z, 0.04, 0.42, 0.62))
    }
    keepOut.add(f.position.x + f.right.x * -5, f.position.z + f.right.z * -5, 12)
  } else {
    // A halt: a small open shelter.
    const bx = -2.6
    parts.push(
      box(0.1, 1.7, 0.1, bx + 0.6, PLATFORM_TOP + 0.85, -1.2, POLE),
      box(0.1, 1.7, 0.1, bx + 0.6, PLATFORM_TOP + 0.85, 1.2, POLE),
      box(0.12, 1.5, 2.6, bx - 0.55, PLATFORM_TOP + 0.75, 0, WALL),
      gable(1.8, 0.55, 3.2, ROOF_RED).translate(bx, PLATFORM_TOP + 1.7, 0),
      box(0.4, 0.1, 2.2, bx, PLATFORM_TOP + 0.45, 0, '#5a4636'), // bench
    )
    keepOut.add(f.position.x + f.right.x * -3, f.position.z + f.right.z * -3, 7)
  }
  // Cream sign boards facing the line at each end, on two posts.
  for (const z of stop ? [-10.5, 10.5] : [-5.5]) {
    parts.push(
      box(0.07, 1.25, 0.07, -1.75, PLATFORM_TOP + 0.62, z - 0.9, DARK),
      box(0.07, 1.25, 0.07, -1.75, PLATFORM_TOP + 0.62, z + 0.9, DARK),
      box(0.1, 0.5, 2.1, -1.75, PLATFORM_TOP + 1.3, z, '#3a3833'),
      box(0.12, 0.4, 1.95, -1.75, PLATFORM_TOP + 1.3, z, CREAM),
    )
  }
  // Lamp posts along the platform.
  const posts = stop ? [-12, -4, 4, 12] : [3]
  for (const z of posts) {
    parts.push(box(0.07, 2.3, 0.07, -2.9, PLATFORM_TOP + 1.15, z, POLE), box(0.5, 0.05, 0.05, -2.68, PLATFORM_TOP + 2.28, z, POLE))
    lamps.push(lampAt(f, -2.45, PLATFORM_TOP + 2.18, z, 0.2, 0.16, 0.2))
  }
  if (dog) {
    // A dog asleep on the platform: a low body, a head, ears and tail.
    parts.push(
      box(0.18, 0.15, 0.42, -2.0, PLATFORM_TOP + 0.08, 6.2, '#8a6a48'),
      box(0.14, 0.13, 0.16, -2.0, PLATFORM_TOP + 0.12, 5.93, '#7d5f40'),
      box(0.05, 0.06, 0.05, -2.05, PLATFORM_TOP + 0.21, 5.9, '#5f4630'),
      box(0.05, 0.06, 0.05, -1.95, PLATFORM_TOP + 0.21, 5.9, '#5f4630'),
      box(0.04, 0.04, 0.2, -1.98, PLATFORM_TOP + 0.06, 6.48, '#7d5f40'),
    )
  }
  for (const g of parts) addAt(tb, g, m4)
}

/** One station (platform, building or shelter, signs and lamp posts) at ride position u, as a standalone geometry. */
export function buildStationGeometry(u: number, stop: boolean): BufferGeometry {
  const tb = new TriBuilder()
  addStation(tb, [], u, stop, new KeepOut(), false)
  return tb.build()
}

function lampAt(f: TrackFrame, x: number, y: number, z: number, sx: number, sy: number, sz: number): Lamp {
  const p = new Vector3().copy(f.position).addScaledVector(f.right, x).addScaledVector(f.tangent, -z)
  return { x: p.x, y: p.y + y, z: p.z, sx, sy, sz, ry: Math.atan2(-f.right.z, f.right.x) }
}

/* ---------- Signals ---------- */

function addSignals(tb: TriBuilder) {
  // [u, side]: home and starter signals at the stops (right of the line), and one by each tunnel mouth (left).
  const us: [number, number][] = []
  for (const st of v1Stations) if (st.stop) us.push([st.u - 38 / L, 1], [st.u + 38 / L, 1])
  for (const t of TUNNELS) us.push([t.u0 - 14 / L, -1], [t.u1 + 22 / L, -1])
  const f = createTrackFrame()
  for (const [u, side] of us) {
    if (u < 0 || u > 1) continue
    levelFrameAt(u, f)
    frameMat(f, m4)
    const x = 2.0 * side
    for (const g of [
      box(0.3, 0.8, 0.3, x, -0.6, 0, '#77726a'),
      box(0.09, 3.2, 0.09, x, 1.4, 0, POLE),
      box(0.3, 0.62, 0.12, x, 2.9, -0.06, '#222527'),
      box(0.14, 0.14, 0.03, x, 3.05, -0.13, '#b8452e'),
      box(0.14, 0.14, 0.03, x, 2.78, -0.13, '#4c7d4a'),
    ])
      addAt(tb, g, m4)
  }
}

/* ---------- Houses ---------- */

function estateHouse(): BufferGeometry {
  return merge([
    box(5.2, 2.2, 3.4, 0, -1.0, 0, '#8a7f70'),
    box(5, 1.5, 3, 0, 0.75, 0, '#ebe5d6'),
    gable(3.8, 1.2, 5.8, ROOF_RED).translate(0, 1.5, 0),
    box(5, 0.08, 1.2, 0, 1.35, 2.0, '#6e3a2c'), // verandah roof
    box(0.08, 1.35, 0.08, -2.3, 0.68, 2.55, '#e2dccb'),
    box(0.08, 1.35, 0.08, 2.3, 0.68, 2.55, '#e2dccb'),
    box(0.7, 1.0, 0.06, 0, 0.5, 1.52, '#4a3424'),
  ])
}

function villageHouse(): BufferGeometry {
  return merge([
    box(2.6, 2.0, 2.2, 0, -0.9, 0, '#8a7f70'),
    box(2.4, 1.25, 2.0, 0, 0.62, 0, '#f2eee6'),
    gable(2.5, 0.7, 2.9, '#8c8f8f').translate(0, 1.25, 0),
    box(0.5, 0.85, 0.05, 0.5, 0.43, 1.01, '#4a3424'),
  ])
}

function townHouse(): BufferGeometry {
  return merge([
    box(3.2, 2.0, 3.2, 0, -0.9, 0, '#8a7f70'),
    box(3, 2.5, 3, 0, 1.25, 0, '#efe9dc'),
    box(3.2, 0.15, 3.2, 0, 2.55, 0, '#6d6a62'),
    box(3.1, 0.08, 0.9, 0, 1.3, 1.9, '#7a3f30'), // shop awning
    box(0.9, 1.0, 0.05, -0.6, 0.5, 1.51, '#4a3424'),
  ])
}

const PASTELS = ['#f4efe4', '#e9d8b8', '#d6e0e3', '#efd2c4', '#e3e8cf', '#f1e3b5', '#d9cfe0']

type HouseSpot = { x: number; z: number; y: number; ry: number }

/** Pick a buildable spot near (u, side, d): level-ish, off the bed, not in a tunnel or ravine. */
function findSpot(rand: () => number, u: number, side: number, d: number, spread: number, f: TrackFrame): HouseSpot | null {
  const near = { d: 0, u: 0, side: 0 }
  let best: HouseSpot | null = null
  let bestSlope = 0.45
  for (let k = 0; k < 10; k++) {
    frameAt(u + ((rand() - 0.5) * spread) / L, f)
    const dd = d * (0.75 + rand() * 0.5)
    const x = f.position.x + f.right.x * side * dd
    const z = f.position.z + f.right.z * side * dd
    trackNear(x, z, near)
    if (near.d < 9) continue
    const sl = terrainSlope(x, z)
    if (sl < bestSlope) {
      bestSlope = sl
      // Face the line.
      const ry = Math.atan2(f.position.x - x, f.position.z - z)
      best = { x, z, y: terrainHeight(x, z), ry }
    }
  }
  return best
}

type HouseKind = 'estate' | 'village' | 'town'

function houseSpots(keepOut: KeepOut): Record<HouseKind, HouseSpot[]> {
  const rand = rng(41)
  const f = createTrackFrame()
  const out: Record<HouseKind, HouseSpot[]> = { estate: [], village: [], town: [] }
  const clear = (s: HouseSpot, r: number) => keepOut.clear(s.x, s.z, r)
  const place = (kind: HouseKind, u: number, side: number, d: number, spread: number, r: number) => {
    const s = findSpot(rand, u, side, d, spread, f)
    if (s && clear(s, r)) {
      out[kind].push(s)
      keepOut.add(s.x, s.z, r)
    }
  }
  // Estate bungalows above the tea, scattered along the line.
  for (const [u, side, d] of [
    [0.025, 1, 26],
    [0.075, -1, 30],
    [0.12, 1, 24],
    [0.235, -1, 22],
    [0.31, 1, 28],
    [0.4, 1, 24],
    [0.505, 1, 22],
    [0.545, -1, 26],
    [0.675, -1, 18],
    [0.885, 1, 24],
    [0.95, -1, 22],
  ] as const)
    place('estate', u, side, d, 10, 5)
  // Ella village.
  for (let i = 0; i < 26; i++) place('village', 0.49 + rand() * 0.07, rand() < 0.5 ? -1 : 1, 10 + rand() * 36, 6, 2.6)
  // Hali-Ela and Badulla towns.
  for (let i = 0; i < 14; i++) place('town', 0.91 + rand() * 0.035, rand() < 0.5 ? -1 : 1, 10 + rand() * 30, 6, 3)
  for (let i = 0; i < 40; i++) place('town', 0.955 + rand() * 0.085, rand() < 0.5 ? -1 : 1, 10 + rand() * 46, 6, 3)
  return out
}

/* ---------- Life (static) ---------- */

function addLife(tb: TriBuilder, keepOut: KeepOut, estate: HouseSpot | undefined) {
  // Two tea pluckers on a slope above the line at Nanu Oya: simple figures with a basket on the back.
  const f = createTrackFrame()
  levelFrameAt(0.03, f)
  for (const [k, off] of [
    [0, 0],
    [1, 2.4],
  ] as const) {
    const x = f.position.x + f.right.x * (17 + k * 1.2) + f.tangent.x * off
    const z = f.position.z + f.right.z * (17 + k * 1.2) + f.tangent.z * off
    const y = terrainHeight(x, z) - 0.05
    const sari = k === 0 ? '#9a4a3c' : '#b88a3a'
    const parts = [
      solid(new ConeGeometry(0.26, 1.05, 7).translate(0, 0.52, 0), sari),
      solid(new IcosahedronGeometry(0.13, 0).translate(0, 1.15, 0), '#5a3d2c'),
      solid(new CylinderGeometry(0.2, 0.15, 0.36, 7).translate(0, 0.88, -0.22), '#9b8158'),
    ]
    m4.makeRotationY(Math.atan2(-f.right.x, -f.right.z) + k * 0.6).setPosition(x, y, z)
    for (const g of parts) addAt(tb, g, m4)
    keepOut.add(x, z, 0.9)
  }
  // Washing on a line beside the first estate bungalow.
  if (estate) {
    m4.makeRotationY(estate.ry).setPosition(estate.x, estate.y, estate.z)
    const parts = [
      box(0.07, 1.6, 0.07, -3.6, 0.8, -1.2, POLE),
      box(0.07, 1.6, 0.07, -3.6, 0.8, 2.4, POLE),
      box(0.02, 0.02, 3.6, -3.6, 1.55, 0.6, '#d8d4c8'),
      box(0.03, 0.55, 0.5, -3.6, 1.27, -0.6, '#c64f43'),
      box(0.03, 0.45, 0.45, -3.6, 1.32, 0.1, '#f0ece0'),
      box(0.03, 0.6, 0.55, -3.6, 1.25, 0.85, '#3d6fa3'),
      box(0.03, 0.4, 0.4, -3.6, 1.34, 1.6, '#e0b84a'),
    ]
    for (const g of parts) addAt(tb, g, m4)
  }
}

/* ---------- The part ---------- */

export function createStructures(keepOut: KeepOut): WorldPart & { lampMaterial: MeshBasicMaterial } {
  const group = new Group()
  group.name = 'structures'
  const lamps: Lamp[] = []
  const tb = new TriBuilder()
  for (const st of v1Stations) addStation(tb, lamps, st.u, st.stop, keepOut, st.slug === 'ella')
  addSignals(tb)
  const spots = houseSpots(keepOut)
  addLife(tb, keepOut, spots.estate[0])
  const staticGeo = tb.build()
  const staticMat = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide })
  group.add(new Mesh(staticGeo, staticMat))

  const houseMat = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide })
  const geos: BufferGeometry[] = []
  const houseMeshes: InstancedMesh[] = []
  const rand = rng(77)
  const dummy = new Object3D()
  const col = new Color()
  for (const [kind, make] of [
    ['estate', estateHouse],
    ['village', villageHouse],
    ['town', townHouse],
  ] as const) {
    const list = spots[kind]
    if (!list.length) continue
    const g = make()
    geos.push(g)
    const im = new InstancedMesh(g, houseMat, list.length)
    im.name = `houses-${kind}`
    list.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z)
      dummy.rotation.set(0, s.ry, 0)
      dummy.scale.setScalar(kind === 'village' ? 0.85 + rand() * 0.3 : 1)
      dummy.updateMatrix()
      im.setMatrixAt(i, dummy.matrix)
      col.set(kind === 'estate' ? '#ffffff' : PASTELS[Math.floor(rand() * PASTELS.length)]!)
      im.setColorAt(i, col)
      // Lit windows on the front, and a porch lamp on estate houses.
      const fx = Math.sin(s.ry)
      const fz = Math.cos(s.ry)
      const rx = Math.cos(s.ry)
      const rz = -Math.sin(s.ry)
      const front = kind === 'estate' ? 1.53 : kind === 'village' ? 1.02 : 1.52
      const wy = kind === 'town' ? 1.75 : 0.85
      for (const side of kind === 'village' ? [-0.55] : [-1.4, 1.4]) {
        lamps.push({ x: s.x + fx * front + rx * side, y: s.y + wy, z: s.z + fz * front + rz * side, sx: 0.5, sy: 0.42, sz: 0.04, ry: s.ry })
      }
      if (kind === 'estate')
        lamps.push({ x: s.x + fx * 2.5, y: s.y + 1.15, z: s.z + fz * 2.5, sx: 0.16, sy: 0.16, sz: 0.16, ry: s.ry })
    })
    im.instanceMatrix.needsUpdate = true
    if (im.instanceColor) im.instanceColor.needsUpdate = true
    im.computeBoundingSphere()
    group.add(im)
    houseMeshes.push(im)
  }

  // Every lamp and lit window in one instanced mesh.
  const lampGeo = new BoxGeometry(1, 1, 1)
  const lampMaterial = new MeshBasicMaterial({ color: '#ffd08a', toneMapped: false })
  const lampMesh = new InstancedMesh(lampGeo, lampMaterial, lamps.length)
  lampMesh.name = 'lamps'
  lamps.forEach((l, i) => {
    dummy.position.set(l.x, l.y, l.z)
    dummy.rotation.set(0, l.ry, 0)
    dummy.scale.set(l.sx, l.sy, l.sz)
    dummy.updateMatrix()
    lampMesh.setMatrixAt(i, dummy.matrix)
  })
  lampMesh.instanceMatrix.needsUpdate = true
  lampMesh.computeBoundingSphere()
  group.add(lampMesh)

  const warm = new Color('#ffcf8a')
  const dim = new Color('#8c8577')
  function update(ctx: FrameCtx) {
    // Unlit glass by day; warm and bright (bloom catches values over 1) as the lamps come on.
    const k = Math.min(1, ctx.theme.lamps * 0.8 + ctx.night * 0.6)
    lampMaterial.color.copy(dim).lerp(warm, Math.min(1, k * 1.6)).multiplyScalar(0.8 + k * 2.4)
  }

  return {
    object: group,
    lampMaterial,
    update,
    dispose() {
      staticGeo.dispose()
      staticMat.dispose()
      houseMat.dispose()
      for (const g of geos) g.dispose()
      for (const m of houseMeshes) m.dispose()
      lampMesh.dispose()
      lampGeo.dispose()
      lampMaterial.dispose()
    },
  }
}
