import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, Shape } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/**
 * Small geometry helpers for the low-poly kit. Every part is non-indexed with position, normal and a per-vertex
 * colour (linear, from an sRGB hex), so parts merge into one draw call and flat-shade cleanly.
 */

const tmpColor = new Color()

function finish(g: BufferGeometry, hex: string): BufferGeometry {
  const ni = g.index ? g.toNonIndexed() : g
  if (ni !== g) g.dispose()
  ni.deleteAttribute('uv')
  ni.computeVertexNormals()
  tmpColor.set(hex)
  const n = ni.getAttribute('position').count
  const col = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    col[i * 3] = tmpColor.r
    col[i * 3 + 1] = tmpColor.g
    col[i * 3 + 2] = tmpColor.b
  }
  ni.setAttribute('color', new BufferAttribute(col, 3))
  return ni
}

/** An axis-aligned box of size (w, h, d) centred at (x, y, z). */
export function box(w: number, h: number, d: number, x: number, y: number, z: number, hex: string): BufferGeometry {
  const g = new BoxGeometry(w, h, d)
  g.translate(x, y, z)
  return finish(g, hex)
}

/** A 2D profile (x, y) extruded along z, centred on z = 0. */
export function prism(profile: readonly (readonly [number, number])[], length: number, hex: string): BufferGeometry {
  const shape = new Shape()
  profile.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)))
  shape.closePath()
  const g = new ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, steps: 1 })
  g.translate(0, 0, -length / 2)
  return finish(g, hex)
}

/** Merge parts into one geometry and dispose the parts. */
export function merge(parts: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(parts, false)
  for (const p of parts) p.dispose()
  if (!g) throw new Error('geom.merge: incompatible parts')
  g.computeBoundingSphere()
  return g
}

/** Build a flat BufferGeometry from raw triangle positions (x, y, z per vertex) with flat normals. */
export function fromTriangles(positions: Float32Array): BufferGeometry {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(positions, 3))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}

/**
 * Collects flat-coloured triangles (non-indexed, so each face shades flat) for procedural parts such as the bridge
 * and tunnels. Colours are sRGB hex or a Color in the working (linear) space.
 */
export class TriBuilder {
  private pos: number[] = []
  private col: number[] = []
  private c = new Color()

  color(hex: string | Color, jitter = 0, seed = 0): Color {
    if (typeof hex === 'string') this.c.set(hex)
    else this.c.copy(hex)
    if (jitter) this.c.multiplyScalar(1 + (fract(Math.sin(seed * 12.9898) * 43758.5453) - 0.5) * jitter)
    return this.c
  }

  tri(a: Vec3Like, b: Vec3Like, c: Vec3Like, col: Color = this.c) {
    this.pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    for (let k = 0; k < 3; k++) this.col.push(col.r, col.g, col.b)
  }

  /** Quad a-b-c-d (counter-clockwise seen from the front). */
  quad(a: Vec3Like, b: Vec3Like, c: Vec3Like, d: Vec3Like, col: Color = this.c) {
    this.tri(a, b, c, col)
    this.tri(a, c, d, col)
  }

  /** Append an existing (non-indexed, coloured) geometry. */
  add(g: BufferGeometry) {
    const p = g.getAttribute('position')
    const c = g.getAttribute('color')
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i))
      this.col.push(c.getX(i), c.getY(i), c.getZ(i))
    }
    g.dispose()
  }

  get empty() {
    return this.pos.length === 0
  }

  build(): BufferGeometry {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new Float32BufferAttribute(this.col, 3))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    g.computeBoundingBox()
    return g
  }
}

type Vec3Like = { x: number; y: number; z: number }
const fract = (x: number) => x - Math.floor(x)

/** A coloured geometry made from a three.js primitive (made non-indexed so it flat-shades and merges). */
export function solid(g: BufferGeometry, hex: string): BufferGeometry {
  return finish(g, hex)
}
