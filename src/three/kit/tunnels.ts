import { DoubleSide, ExtrudeGeometry, Mesh, MeshLambertMaterial, Path, Shape, Vector3, type Matrix4 } from 'three'
import { createTrackFrame, frameAt } from '@/lib/track'
import { solid, TriBuilder } from './geom'
import { tunnelPortals } from './land'
import { L, TUNNELS } from './terrain'
import type { WorldPart } from './world'

/**
 * Tunnels (PROMPT.md §6-7): a brick-lined tube around the line for each tunnel's length, so the headlamp lights
 * brick inside, and a brick portal facade with a stone arch ring at each mouth. The land is cut to the arch shape
 * at each portal (see land.ts PORTAL_CUT), so the mouth opens into the tube.
 */

/** Arch half width and springing height above the rail head; the crown is at SPRING + HALF. */
export const ARCH_HALF = 1.6
export const ARCH_SPRING = 1.6
const FLOOR = -0.62
const SEGS = 10

/** The tube's cross-section, floor to floor over the crown (local x right, y up). */
function tubeProfile(): [number, number][] {
  const p: [number, number][] = [
    [1.15, -0.5],
    [ARCH_HALF, FLOOR],
    [ARCH_HALF, ARCH_SPRING],
  ]
  for (let k = 1; k < SEGS; k++) {
    const a = (k / SEGS) * Math.PI
    p.push([Math.cos(a) * ARCH_HALF, ARCH_SPRING + Math.sin(a) * ARCH_HALF])
  }
  p.push([-ARCH_HALF, ARCH_SPRING], [-ARCH_HALF, FLOOR], [-1.15, -0.5])
  return p
}

function archShape(half: number, spring: number, floor: number, path: Path | Shape) {
  path.moveTo(-half, floor)
  path.lineTo(-half, spring)
  path.absarc(0, spring, half, Math.PI, 0, true)
  path.lineTo(half, floor)
  path.lineTo(-half, floor)
  return path
}

/** The brick-lined tube of a tunnel from u0 to u1 on the ride curve, added to `tb`. */
export function addTunnelTube(tb: TriBuilder, u0: number, u1: number) {
  const prof = tubeProfile()
  const f0 = createTrackFrame()
  const f1 = createTrackFrame()
  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const d = new Vector3()
  const put = (f: typeof f0, x: number, y: number, out: Vector3) =>
    out.copy(f.position).addScaledVector(f.right, x).setY(f.position.y + y)
  const len = (u1 - u0) * L
  const step = 0.8
  const n = Math.ceil(len / step)
  for (let i = 0; i < n; i++) {
    frameAt(u0 + ((i * len) / n) / L, f0)
    frameAt(u0 + (((i + 1) * len) / n) / L, f1)
    const ring = i % 2 === 0
    for (let e = 0; e < prof.length - 1; e++) {
      const [x0, y0] = prof[e]!
      const [x1, y1] = prof[e + 1]!
      const isFloor = y0 < 0 && y1 < 0
      tb.color(isFloor ? '#2f2a25' : ring ? '#7c4b39' : '#6f4232', isFloor ? 0 : 0.14, i * 13 + e)
      tb.quad(put(f0, x0, y0, a), put(f1, x0, y0, b), put(f1, x1, y1, c), put(f0, x1, y1, d))
    }
  }
}

/** A portal facade at a tunnel mouth (`matrix`: level frame, +z into the tunnel), added to `tb`. */
export function addPortal(tb: TriBuilder, matrix: Matrix4, cover: number) {
  // The facade stops a little below the hill over the mouth, so it never stands proud of the land.
  const top = Math.min(6.6, cover - 0.6)
  const wall = new Shape()
  wall.moveTo(-5.5, -3)
  wall.lineTo(5.5, -3)
  wall.lineTo(5.5, top)
  wall.lineTo(-5.5, top)
  wall.lineTo(-5.5, -3)
  wall.holes.push(archShape(ARCH_HALF, ARCH_SPRING, FLOOR - 0.1, new Path()))
  const g1 = solid(new ExtrudeGeometry(wall, { depth: 1.4, bevelEnabled: false }).translate(0, 0, -0.25), '#7f4c3a')
  const ring = new Shape()
  ring.moveTo(-2.15, ARCH_SPRING)
  ring.absarc(0, ARCH_SPRING, 2.15, Math.PI, 0, true)
  ring.lineTo(ARCH_HALF, ARCH_SPRING)
  ring.absarc(0, ARCH_SPRING, ARCH_HALF, 0, Math.PI, false)
  ring.lineTo(-2.15, ARCH_SPRING)
  const g2 = solid(new ExtrudeGeometry(ring, { depth: 0.25, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.45), '#a09481')
  const cope = new Shape()
  cope.moveTo(-5.8, top - 0.2)
  cope.lineTo(5.8, top - 0.2)
  cope.lineTo(5.8, top + 0.35)
  cope.lineTo(-5.8, top + 0.35)
  cope.lineTo(-5.8, top - 0.2)
  const g3 = solid(new ExtrudeGeometry(cope, { depth: 1.8, bevelEnabled: false }).translate(0, 0, -0.45), '#988c7a')
  for (const g of [g1, g2, g3]) {
    g.applyMatrix4(matrix)
    tb.add(g)
  }
}

export function createTunnels(): WorldPart {
  const tb = new TriBuilder()
  for (const t of TUNNELS) addTunnelTube(tb, t.u0, t.u1)

  // Portal facades: brick wall with the arch opening, a stone arch ring and a coping course.
  for (const p of tunnelPortals()) addPortal(tb, p.matrix, p.cover)

  const geometry = tb.build()
  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide })
  const mesh = new Mesh(geometry, material)
  mesh.name = 'tunnels'
  return {
    object: mesh,
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
