import {
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  Vector3,
} from 'three'
import { box, merge, solid, TriBuilder } from './geom'
import { fbm, rng } from './noise'
import type { KeepOut } from './keepout'
import { bedHalf, getTerrain, terrainHeight, terrainSlope, trackNear } from './terrain'
import { distToBox, type FrameCtx, type WorldPart } from './world'

/**
 * Plants by area (PROMPT.md §7), all instanced, seeded and set on the land with the shared height function (so none
 * float), never on the track bed: tea in contour rows (Nanu Oya, Ella), pines (Nanu Oya), mossy cloud forest
 * (Pattipola, Ohiya), open grassland with a few lone trees (the ridges), dense jungle and big-leaf clumps (the bridge
 * to Demodara and the loop), paddy terraces and trees (the valley to Badulla).
 *
 * Instances are bucketed by 128-unit tiles per species; each bucket is one InstancedMesh, shown only within a radius
 * of the camera. The low tier draws half of each bucket (instances are shuffled, so half is an even thinning).
 */

type Species = 'tea' | 'pine' | 'moss' | 'lone' | 'shrub' | 'jungle' | 'clump' | 'paddy'

function trunk(h: number, r: number) {
  return solid(new CylinderGeometry(r * 0.7, r, h, 5, 1, true).translate(0, h / 2, 0), '#5a4634')
}

function blob(r: number, sx: number, sy: number, x: number, y: number, z: number, hex: string) {
  return solid(new IcosahedronGeometry(r, 0).scale(sx, sy, sx).translate(x, y, z), hex)
}

function speciesGeometry(s: Species): BufferGeometry {
  switch (s) {
    case 'tea':
      return merge([blob(0.5, 1.25, 0.72, 0, 0.18, 0, '#3f6a34')])
    case 'pine':
      return merge([
        trunk(1.3, 0.13),
        solid(new ConeGeometry(1.0, 2.4, 6).translate(0, 2.0, 0), '#2e4b36'),
        solid(new ConeGeometry(0.7, 1.8, 6).translate(0, 3.2, 0), '#335540'),
      ])
    case 'moss':
      return merge([
        trunk(1.6, 0.16),
        blob(1.0, 1.1, 0.8, 0, 2.0, 0, '#5b7052'),
        blob(0.75, 1, 0.85, 0.5, 2.7, 0.2, '#6c7f5c'),
      ])
    case 'lone':
      return merge([trunk(1.8, 0.15), blob(1.3, 1.25, 0.55, 0, 2.3, 0, '#4f6a3a')])
    case 'shrub':
      return merge([blob(0.6, 1.2, 0.6, 0, 0.15, 0, '#6b7843')])
    case 'jungle':
      return merge([
        trunk(2.4, 0.2),
        blob(1.4, 1.1, 0.8, 0, 2.9, 0, '#2f5b31'),
        blob(1.0, 1, 0.9, 0.8, 3.6, -0.3, '#3a6a36'),
      ])
    case 'clump': {
      // Big leaves (banana, elephant ear): broad blades arching out and down from a short stem.
      const tb = new TriBuilder()
      const c = tb.color('#4e8a3a')
      const dark = tb.color('#3f7431').clone()
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + (k % 2) * 0.3
        const ca = Math.cos(a)
        const sa = Math.sin(a)
        const lift = k % 2 ? 0.35 : 0
        const p = (x: number, y: number, z: number) => new Vector3(ca * z - sa * x, y + lift, sa * z + ca * x)
        // Base, two shoulders, drooping tip: a lance-shaped leaf with a fold along its rib.
        tb.tri(p(0, 0.5, 0.1), p(-0.32, 1.05, 0.75), p(0, 0.95, 1.55), k % 2 ? c : dark)
        tb.tri(p(0, 0.5, 0.1), p(0, 0.95, 1.55), p(0.32, 1.12, 0.75), k % 2 ? dark : c)
      }
      tb.color('#5b6b34')
      tb.quad(new Vector3(-0.06, 0, 0), new Vector3(0.06, 0, 0), new Vector3(0.05, 0.7, 0), new Vector3(-0.05, 0.7, 0))
      return tb.build()
    }
    case 'paddy':
      // A flooded terrace: a bright green plate on a mud body; on a slope the downhill side shows as a step.
      return merge([box(5, 1.8, 3.6, 0, -0.85, 0, '#6b5a43'), box(4.8, 0.06, 3.4, 0, 0.03, 0, '#8db04f')])
  }
}

/** View radius per species, high / low tier. */
const VIEW: Record<Species, [number, number]> = {
  tea: [170, 110],
  pine: [260, 160],
  moss: [240, 150],
  lone: [280, 170],
  shrub: [140, 90],
  jungle: [250, 150],
  clump: [140, 90],
  paddy: [240, 150],
}

type Rule = {
  species: Species
  u: [number, number]
  d: [number, number]
  /** Instances per 100 square units. */
  density: number
  slope?: [number, number]
  /** fbm threshold for clustering (-1 = everywhere). */
  cluster?: number
  scale: [number, number]
  sink: number
}

const RULES: Rule[] = [
  { species: 'pine', u: [-0.04, 0.13], d: [10, 120], density: 0.35, cluster: 0.05, scale: [0.8, 1.4], sink: 0.3 },
  { species: 'moss', u: [0.1, 0.265], d: [6, 110], density: 1.1, cluster: -0.15, scale: [0.8, 1.35], sink: 0.3 },
  { species: 'shrub', u: [0.1, 0.25], d: [6, 50], density: 0.35, scale: [0.7, 1.2], sink: 0.15 },
  { species: 'lone', u: [0.25, 0.47], d: [8, 130], density: 0.05, scale: [0.8, 1.4], sink: 0.3 },
  { species: 'shrub', u: [0.25, 0.47], d: [6, 70], density: 0.18, cluster: 0, scale: [0.6, 1.1], sink: 0.15 },
  { species: 'jungle', u: [0.46, 0.565], d: [9, 90], density: 0.3, cluster: 0.05, scale: [0.8, 1.2], sink: 0.3 },
  { species: 'jungle', u: [0.565, 0.885], d: [5.2, 105], density: 1.15, scale: [0.85, 1.35], sink: 0.3 },
  { species: 'clump', u: [0.565, 0.88], d: [5, 40], density: 0.7, scale: [0.8, 1.3], sink: 0.1 },
  { species: 'clump', u: [0.46, 0.565], d: [5, 25], density: 0.2, scale: [0.7, 1.1], sink: 0.1 },
  { species: 'paddy', u: [0.865, 1.04], d: [7, 70], density: 0.55, slope: [0, 0.55], scale: [0.85, 1.2], sink: 0 },
  { species: 'lone', u: [0.86, 1.05], d: [8, 110], density: 0.12, scale: [0.8, 1.3], sink: 0.3 },
]

/** Tea in contour rows: rows follow lines of equal height on the slopes. */
const TEA_AREAS: { u: [number, number]; d: [number, number] }[] = [
  { u: [-0.04, 0.105], d: [6, 38] },
  { u: [0.47, 0.565], d: [7, 34] },
]
const TEA_ROW = 1.3

const VEG_TILE = 128

type Inst = { x: number; y: number; z: number; ry: number; s: number; tint: number }

export function createVegetation(keepOut: KeepOut): WorldPart {
  const f = getTerrain()
  const rand = rng(1234)
  const near = { d: 0, u: 0, side: 0 }
  const buckets = new Map<string, { species: Species; list: Inst[] }>()
  const clearOf = (x: number, z: number) => keepOut.clear(x, z)
  const push = (species: Species, inst: Inst) => {
    const key = `${species}:${Math.floor((inst.x - f.x0) / VEG_TILE)}:${Math.floor((inst.z - f.z0) / VEG_TILE)}`
    let b = buckets.get(key)
    if (!b) buckets.set(key, (b = { species, list: [] }))
    b.list.push(inst)
  }
  const offBed = (x: number, z: number, margin: number) => {
    trackNear(x, z, near)
    return near.d > bedHalf(near.u, near.side) + margin
  }

  // Scattered plants: one pass over the field's grid points, a jittered point per cell and rule.
  const cell = f.s * f.s
  for (let j = 0; j < f.nz - 1; j++) {
    for (let i = 0; i < f.nx - 1; i++) {
      const k = j * f.nx + i
      const d = f.d[k]!
      const u = f.u[k]!
      for (const r of RULES) {
        if (u < r.u[0] || u > r.u[1] || d < r.d[0] - 2 || d > r.d[1]) continue
        if (rand() > (r.density * cell) / 100) continue
        const x = f.x0 + (i + rand()) * f.s
        const z = f.z0 + (j + rand()) * f.s
        if (r.cluster !== undefined && fbm(x * 0.03, z * 0.03, 2, 5) < r.cluster) continue
        if (!offBed(x, z, r.species === 'paddy' ? 3.5 : 1.4) || near.d < r.d[0]) continue
        if (r.slope) {
          const sl = terrainSlope(x, z)
          if (sl < r.slope[0] || sl > r.slope[1]) continue
        }
        if (!clearOf(x, z)) continue
        const s = r.scale[0] + (r.scale[1] - r.scale[0]) * rand()
        push(r.species, { x, z, y: terrainHeight(x, z) - r.sink * s, ry: rand() * Math.PI * 2, s, tint: rand() })
      }
    }
  }

  // Tea rows.
  const step = 1.0
  for (const a of TEA_AREAS) {
    for (let j = 0; j < f.nz - 1; j++) {
      for (let i = 0; i < f.nx - 1; i++) {
        const k = j * f.nx + i
        const u = f.u[k]!
        if (u < a.u[0] || u > a.u[1] || f.d[k]! > a.d[1] + 2 || f.d[k]! < a.d[0] - 2) continue
        // Sub-sample each 2-unit cell at the row step.
        for (let sj = 0; sj < f.s; sj += step) {
          for (let si = 0; si < f.s; si += step) {
            const x = f.x0 + i * f.s + si + (rand() - 0.5) * 0.2
            const z = f.z0 + j * f.s + sj + (rand() - 0.5) * 0.2
            const h = terrainHeight(x, z)
            const band = h / TEA_ROW - Math.floor(h / TEA_ROW)
            if (Math.abs(band - 0.5) > 0.17) continue
            const sl = terrainSlope(x, z)
            if (sl < 0.06 || sl > 1.1) continue
            if (fbm(x * 0.025, z * 0.025, 2, 9) < -0.25) continue
            if (!offBed(x, z, 2.0) || near.d < a.d[0] || near.d > a.d[1]) continue
            if (!clearOf(x, z)) continue
            push('tea', { x, z, y: h - 0.12, ry: rand() * Math.PI, s: 0.9 + rand() * 0.25, tint: rand() })
          }
        }
      }
    }
  }

  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide })
  const geos = new Map<Species, BufferGeometry>()
  const group = new Group()
  group.name = 'vegetation'
  type Bucket = { mesh: InstancedMesh; species: Species; n: number; box: number[] }
  const meshes: Bucket[] = []
  const m = new Matrix4()
  const q = new Quaternion()
  const p = new Vector3()
  const sc = new Vector3()
  const Y = new Vector3(0, 1, 0)
  const col = new Color()
  for (const { species, list } of buckets.values()) {
    let g = geos.get(species)
    if (!g) geos.set(species, (g = speciesGeometry(species)))
    // Shuffle so that the first half is an even thinning for the low tier.
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      const t = list[i]!
      list[i] = list[j]!
      list[j] = t
    }
    const mesh = new InstancedMesh(g, material, list.length)
    mesh.name = `veg-${species}`
    let x0 = Infinity
    let x1 = -Infinity
    let y0 = Infinity
    let y1 = -Infinity
    let z0 = Infinity
    let z1 = -Infinity
    list.forEach((it, i) => {
      q.setFromAxisAngle(Y, it.ry)
      p.set(it.x, it.y, it.z)
      sc.setScalar(it.s)
      mesh.setMatrixAt(i, m.compose(p, q, sc))
      col.setScalar(0.86 + it.tint * 0.24)
      if (species === 'tea') col.g *= 1.04
      mesh.setColorAt(i, col)
      x0 = Math.min(x0, it.x)
      x1 = Math.max(x1, it.x)
      y0 = Math.min(y0, it.y)
      y1 = Math.max(y1, it.y + 5)
      z0 = Math.min(z0, it.z)
      z1 = Math.max(z1, it.z)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
    mesh.visible = false
    group.add(mesh)
    meshes.push({ mesh, species, n: list.length, box: [x0, x1, y0, y1, z0, z1] })
  }

  let lastLow: boolean | null = null
  function update(ctx: FrameCtx) {
    const c = ctx.camera.position
    const tier = ctx.low ? 1 : 0
    for (const b of meshes) {
      const bx = b.box
      const d = distToBox(c.x, c.y, c.z, bx[0]!, bx[1]!, bx[2]!, bx[3]!, bx[4]!, bx[5]!)
      b.mesh.visible = d < VIEW[b.species][tier]
      if (lastLow !== ctx.low) b.mesh.count = ctx.low ? Math.ceil(b.n / 2) : b.n
    }
    lastLow = ctx.low
  }

  return {
    object: group,
    update,
    dispose() {
      material.dispose()
      for (const g of geos.values()) g.dispose()
      for (const b of meshes) b.mesh.dispose()
    },
  }
}
