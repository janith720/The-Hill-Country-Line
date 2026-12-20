import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  RedFormat,
  ShaderMaterial,
  SRGBColorSpace,
  UnsignedByteType,
  Vector2,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three'
import { createTrackFrame, frameAt } from '@/lib/track'
import { fbm } from './noise'
import { buildTileGeometry, getTerrain, groundColor, TILE, tileCount, TUNNELS, type TerrainField } from './terrain'
import { distToBox, type FrameCtx, type WorldPart } from './world'

/**
 * The land as streamed chunks (PROMPT.md §7): one coarse mesh for the whole map (always drawn, cheap), and detailed
 * 64-unit tiles near the camera. The coarse mesh discards itself wherever a detailed tile is shown (a tiny flag
 * texture), so the two never overlap; tiles hang a skirt so their edges never show gaps. Tiles are built on demand
 * within a few milliseconds per frame, all at once on a snapping frame (first frame, deep link). Portals cut a hole
 * in the land the shape of the tunnel mouth. Layered distant ridges, tinted by the fog, give depth beyond the map.
 */

/** Detailed-tile radius from the camera, high and low tier. */
const HI_RADIUS = { high: 190, low: 115 }
const PREFETCH = 48
const BUILD_BUDGET_MS = 5
const SKIRT = 3

/** Tunnel mouths: local frame at the portal (z into the tunnel), cut |x| < W, y in Y, z in Z. */
export const PORTAL_CUT = { halfWidth: 1.62, y0: -1.0, y1: 3.25, z0: -0.25, z1: 5.0 }

export type Portal = { matrix: Matrix4; u: number; inward: 1 | -1; cover: number }

/** The four tunnel portals (two per tunnel), each a level frame at the mouth with +z pointing into the tunnel. */
export function tunnelPortals(): Portal[] {
  const out: Portal[] = []
  const f = createTrackFrame()
  for (const t of TUNNELS) {
    for (const [u, inward] of [
      [t.u0, 1],
      [t.u1, -1],
    ] as const) {
      frameAt(u, f)
      const fwd = new Vector3(f.tangent.x * inward, 0, f.tangent.z * inward).normalize()
      const right = new Vector3(-fwd.z, 0, fwd.x)
      const m = new Matrix4().makeBasis(right, new Vector3(0, 1, 0), fwd)
      m.setPosition(f.position)
      out.push({ matrix: m, u, inward, cover: t.cover })
    }
  }
  return out
}

const LAND_VERT_HEAD = /* glsl */ `
varying vec3 vWPos;
#ifdef COARSE
attribute vec2 aTileUv;
varying vec2 vTileUv;
#endif
`
const LAND_FRAG_HEAD = /* glsl */ `
varying vec3 vWPos;
uniform mat4 uPortalInv[4];
uniform vec3 uCutW;
uniform vec2 uCutZ;
#ifdef COARSE
uniform sampler2D uHi;
varying vec2 vTileUv;
#endif
`
const LAND_FRAG_CUT = /* glsl */ `
for (int i = 0; i < 4; i++) {
  vec3 lp = (uPortalInv[i] * vec4(vWPos, 1.0)).xyz;
  if (abs(lp.x) < uCutW.x && lp.y > uCutW.y && lp.y < uCutW.z && lp.z > uCutZ.x && lp.z < uCutZ.y) discard;
}
#ifdef COARSE
// Each coarse vertex carries its own tile (skirts lie exactly on tile edges, so position would be ambiguous).
if (texture2D(uHi, vTileUv).r > 0.5) discard;
#endif
`

function landMaterial(coarse: boolean, portals: Portal[], hi: DataTexture): MeshLambertMaterial {
  const m = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide })
  const inv = portals.map((p) => p.matrix.clone().invert())
  while (inv.length < 4) inv.push(new Matrix4().makeTranslation(0, -1e6, 0))
  m.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uPortalInv = { value: inv }
    shader.uniforms.uCutW = { value: new Vector3(PORTAL_CUT.halfWidth, PORTAL_CUT.y0, PORTAL_CUT.y1) }
    shader.uniforms.uCutZ = { value: new Vector2(PORTAL_CUT.z0, PORTAL_CUT.z1) }
    shader.uniforms.uHi = { value: hi }
    if (coarse) shader.defines = { ...shader.defines, COARSE: '' }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>\n', `#include <common>\n${LAND_VERT_HEAD}`)
      .replace(
        '#include <project_vertex>\n',
        '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef COARSE\nvTileUv = aTileUv;\n#endif\n',
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>\n', `#include <common>\n${LAND_FRAG_HEAD}`)
      .replace('#include <clipping_planes_fragment>\n', `#include <clipping_planes_fragment>\n${LAND_FRAG_CUT}`)
  }
  m.customProgramCacheKey = () => (coarse ? 'land-coarse' : 'land-fine')
  return m
}

/* ---------- Distant ridges ---------- */

const HILLS_VERT = /* glsl */ `
attribute float aShade;
attribute float aLayer;
varying float vShade;
varying float vLayer;
void main() {
  vShade = aShade;
  vLayer = aLayer;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
const HILLS_FRAG = /* glsl */ `
uniform vec3 uHill;
uniform vec3 uFog;
uniform float uDensity;
uniform float uLight;
varying float vShade;
varying float vLayer;
void main() {
  float haze = 1.0 - exp(-pow(uDensity * 150.0, 2.0));
  float f = clamp(vLayer + haze * (1.0 - vLayer), 0.0, 1.0);
  vec3 col = mix(uHill * vShade * uLight, uFog, f);
  gl_FragColor = vec4(col, 1.0);
#include <colorspace_fragment>
}
`

function distantHills(f: TerrainField): BufferGeometry {
  const cx = f.x0 + ((f.nx - 1) * f.s) / 2
  const cz = f.z0 + ((f.nz - 1) * f.s) / 2
  const halfDiag = Math.hypot(((f.nx - 1) * f.s) / 2, ((f.nz - 1) * f.s) / 2)
  const base = f.minH - 25
  // [radius factor, height min, height max, layer haze, noise seed]
  const layers = [
    [0.92, 40, 95, 0.3, 1],
    [1.2, 70, 150, 0.5, 2],
    [1.6, 110, 230, 0.68, 3],
  ] as const
  const pos: number[] = []
  const shade: number[] = []
  const layer: number[] = []
  const light = new Vector3(-0.5, 0.6, 0.4).normalize()
  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const n = new Vector3()
  const tri = (p: Vector3, q: Vector3, r: Vector3, ly: number) => {
    n.subVectors(q, p).cross(c.subVectors(r, p)).normalize()
    const s = 0.62 + 0.38 * Math.max(0, n.dot(light))
    for (const v of [p, q, r]) {
      pos.push(v.x, v.y, v.z)
      shade.push(s)
      layer.push(ly)
    }
  }
  const seg = 120
  for (const [rf, hMin, hMax, ly, seed] of layers) {
    const r = halfDiag * rf
    const top: Vector3[] = []
    const bot: Vector3[] = []
    for (let i = 0; i <= seg; i++) {
      const th = (i / seg) * Math.PI * 2
      const k = i === seg ? 0 : i
      const nz = fbm(Math.cos((k / seg) * Math.PI * 2) * 3 + seed * 10, Math.sin((k / seg) * Math.PI * 2) * 3, 4, seed)
      const h = hMin + (hMax - hMin) * (0.5 + 0.5 * nz) * (0.75 + 0.25 * Math.sin(th * 3 + seed))
      const rr = r + 30 * Math.sin(th * 5 + seed * 2)
      top.push(new Vector3(cx + Math.cos(th) * (rr + 40), base + 25 + h, cz + Math.sin(th) * (rr + 40)))
      bot.push(new Vector3(cx + Math.cos(th) * rr, base, cz + Math.sin(th) * rr))
    }
    for (let i = 0; i < seg; i++) {
      a.copy(bot[i]!)
      b.copy(bot[i + 1]!)
      // Faces point inward, toward the map.
      tri(a, top[i]!.clone(), b.clone(), ly)
      tri(b.clone(), top[i]!.clone(), top[i + 1]!.clone(), ly)
    }
  }
  // An apron under everything so no gap between the map's edge and the ridges ever shows the void.
  const R = halfDiag * 1.7
  const ay = f.minH - 4
  for (let i = 0; i < 48; i++) {
    const t0 = (i / 48) * Math.PI * 2
    const t1 = ((i + 1) / 48) * Math.PI * 2
    const p = new Vector3(cx, ay, cz)
    const q = new Vector3(cx + Math.cos(t1) * R, ay, cz + Math.sin(t1) * R)
    const s = new Vector3(cx + Math.cos(t0) * R, ay, cz + Math.sin(t0) * R)
    tri(p, q, s, 0.6)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('aShade', new BufferAttribute(new Float32Array(shade), 1))
  g.setAttribute('aLayer', new BufferAttribute(new Float32Array(layer), 1))
  g.computeBoundingSphere()
  return g
}

/* ---------- The land part ---------- */

type Tile = { tx: number; tz: number; box: number[]; mesh: Mesh | null; want: boolean }

const tmpCol = new Color()
const hillCol = new Color()

export function createLand(): WorldPart {
  const f = getTerrain()
  const group = new Group()
  group.name = 'land'
  const { tx: ntx, tz: ntz } = tileCount(f)
  const flags = new Uint8Array(ntx * ntz)
  const hiTex = new DataTexture(flags, ntx, ntz, RedFormat, UnsignedByteType)
  hiTex.needsUpdate = true
  const portals = tunnelPortals()
  const fineMat = landMaterial(false, portals, hiTex)
  const coarseMat = landMaterial(true, portals, hiTex)

  // Coarse: the whole map at stride 4 (8 units), in one mesh.
  const coarseGeo = buildCoarse(f)
  const coarse = new Mesh(coarseGeo, coarseMat)
  coarse.name = 'land-coarse'
  group.add(coarse)

  const tiles: Tile[] = []
  const per = TILE / f.s
  for (let tz = 0; tz < ntz; tz++) {
    for (let tx = 0; tx < ntx; tx++) {
      let lo = Infinity
      let hi = -Infinity
      for (let j = tz * per; j <= (tz + 1) * per; j++) {
        for (let i = tx * per; i <= (tx + 1) * per; i++) {
          const v = f.h[j * f.nx + i]!
          if (v < lo) lo = v
          if (v > hi) hi = v
        }
      }
      const x0 = f.x0 + tx * TILE
      const z0 = f.z0 + tz * TILE
      tiles.push({ tx, tz, box: [x0, x0 + TILE, lo, hi, z0, z0 + TILE], mesh: null, want: false })
    }
  }

  const hillsGeo = distantHills(f)
  const hillsMat = new ShaderMaterial({
    vertexShader: HILLS_VERT,
    fragmentShader: HILLS_FRAG,
    uniforms: {
      uHill: { value: new Color('#4d6a55') },
      uFog: { value: new Color() },
      uDensity: { value: 0.008 },
      uLight: { value: 1 },
    },
    fog: false,
    side: DoubleSide,
  })
  const hills = new Mesh(hillsGeo, hillsMat)
  hills.name = 'distant-hills'
  hills.frustumCulled = false
  hills.renderOrder = -0.5
  group.add(hills)

  let lastX = Infinity
  let lastY = Infinity
  let lastZ = Infinity
  let lastLow = false
  let pending = false

  function build(t: Tile) {
    const g = buildTileGeometry(f, t.tx, t.tz, 1, SKIRT)
    const m = new Mesh(g, fineMat)
    m.name = `land-${t.tx}-${t.tz}`
    m.visible = false
    t.mesh = m
    group.add(m)
  }

  function update(ctx: FrameCtx) {
    const p = ctx.camera.position
    const moved = Math.abs(p.x - lastX) + Math.abs(p.y - lastY) + Math.abs(p.z - lastZ) > 3
    if (moved || ctx.low !== lastLow || pending || ctx.snap) {
      lastX = p.x
      lastY = p.y
      lastZ = p.z
      lastLow = ctx.low
      const R = ctx.low ? HI_RADIUS.low : HI_RADIUS.high
      const start = performance.now()
      pending = false
      let changed = false
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i]!
        const b = t.box
        const d = distToBox(p.x, p.y, p.z, b[0]!, b[1]!, b[2]!, b[3]!, b[4]!, b[5]!)
        if (!t.mesh && d < R + PREFETCH) {
          if (ctx.snap || performance.now() - start < BUILD_BUDGET_MS) build(t)
          else pending = true
        }
        const show = d < R && t.mesh !== null
        if (t.mesh && t.mesh.visible !== show) t.mesh.visible = show
        const flag = show ? 255 : 0
        const k = t.tz * ntx + t.tx
        if (flags[k] !== flag) {
          flags[k] = flag
          changed = true
        }
      }
      if (changed) hiTex.needsUpdate = true
    }

    // Distant ridges: the area's ground colour, darkened and cooled, lit by the theme, hazed by its fog.
    const th = ctx.theme
    const u = hillsMat.uniforms
    groundColor(ctx.trainU, hillCol).multiplyScalar(0.75)
    hillCol.lerp(tmpCol.setRGB(0.22, 0.3, 0.36), 0.35)
    ;(u.uHill!.value as Color).copy(hillCol)
    ;(u.uFog!.value as Color).setRGB(th.fogColor[0], th.fogColor[1], th.fogColor[2], SRGBColorSpace)
    u.uDensity!.value = th.fogDensity
    u.uLight!.value = 0.35 + 0.55 * Math.min(1.4, th.lightIntensity)
  }

  function dispose() {
    coarseGeo.dispose()
    for (const t of tiles) t.mesh?.geometry.dispose()
    fineMat.dispose()
    coarseMat.dispose()
    hiTex.dispose()
    hillsGeo.dispose()
    hillsMat.dispose()
  }

  return { object: group, update, dispose }
}

/** The whole map at stride 4 as one mesh, with skirts (they close any crack against a detailed neighbour). */
function buildCoarse(f: TerrainField): BufferGeometry {
  const { tx, tz } = tileCount(f)
  const parts: BufferGeometry[] = []
  const tiles: [number, number][] = []
  for (let j = 0; j < tz; j++)
    for (let i = 0; i < tx; i++) {
      parts.push(buildTileGeometry(f, i, j, 4, SKIRT))
      tiles.push([(i + 0.5) / tx, (j + 0.5) / tz])
    }
  // Merge by hand (all parts share attribute layout).
  let vCount = 0
  let iCount = 0
  for (const p of parts) {
    vCount += p.getAttribute('position').count
    iCount += p.getIndex()!.count
  }
  const pos = new Float32Array(vCount * 3)
  const col = new Float32Array(vCount * 3)
  const nor = new Float32Array(vCount * 3)
  const idx = new Uint32Array(iCount)
  const tuv = new Float32Array(vCount * 2)
  let vo = 0
  let io = 0
  for (const [pi, p] of parts.entries()) {
    const n = p.getAttribute('position').count
    for (let k = 0; k < n; k++) tuv.set(tiles[pi]!, (vo + k) * 2)
    pos.set(p.getAttribute('position').array as Float32Array, vo * 3)
    col.set(p.getAttribute('color').array as Float32Array, vo * 3)
    nor.set(p.getAttribute('normal').array as Float32Array, vo * 3)
    const ix = p.getIndex()!.array
    for (let k = 0; k < ix.length; k++) idx[io + k] = ix[k]! + vo
    vo += n
    io += ix.length
    p.dispose()
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('color', new BufferAttribute(col, 3))
  g.setAttribute('normal', new BufferAttribute(nor, 3))
  g.setAttribute('aTileUv', new BufferAttribute(tuv, 2))
  g.setIndex(new BufferAttribute(idx, 1))
  g.computeBoundingSphere()
  return g
}
