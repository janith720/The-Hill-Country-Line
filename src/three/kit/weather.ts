import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineSegments,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Points,
  PointsMaterial,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { createTrackFrame, frameAt } from '@/lib/track'
import { rng } from './noise'
import { BRIDGE, terrainHeight } from './terrain'
import type { FrameCtx, WorldPart } from './world'

/**
 * Weather (PROMPT.md §7), every weight from the blended live theme:
 * - drizzle in the cloud section: thin, short, slightly slanted streaks in one LineSegments draw, wrapped around the
 *   camera in the vertex shader (no per-frame buffer writes); off in calm mode;
 * - soft mist billboards in the misty tea country and the jungle, and drifting through the bridge's arches;
 * - a few faint distant cloud billboards over the ridges;
 * - small stars at dusk and on the night train (hidden in cloud), and the moon, which is only a glow in the cloud.
 */

/* ---------- Drizzle ---------- */

const RAIN_VERT = /* glsl */ `
attribute float aEnd;
uniform float uTime;
uniform vec3 uCam;
uniform vec3 uBox;
uniform vec3 uVel;
uniform float uLen;
varying float vFade;
void main() {
  vec3 p = position + uVel * uTime;
  p = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam;
  p += normalize(uVel) * uLen * aEnd;
  float d = length(p - uCam);
  vFade = (1.0 - smoothstep(9.0, 20.0, d)) * smoothstep(1.5, 4.5, d);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`
const RAIN_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha;
varying float vFade;
void main() {
  gl_FragColor = vec4(uColor, uAlpha * vFade);
#include <colorspace_fragment>
}
`

function rain(): { obj: LineSegments; mat: ShaderMaterial; geo: BufferGeometry } {
  const N = 1400
  const box = new Vector3(40, 26, 40)
  const r = rng(5)
  const pos = new Float32Array(N * 6)
  const end = new Float32Array(N * 2)
  for (let i = 0; i < N; i++) {
    const x = r() * box.x
    const y = r() * box.y
    const z = r() * box.z
    pos.set([x, y, z, x, y, z], i * 6)
    end[i * 2 + 1] = 1
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geo.setAttribute('aEnd', new Float32BufferAttribute(end, 1))
  const mat = new ShaderMaterial({
    vertexShader: RAIN_VERT,
    fragmentShader: RAIN_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uCam: { value: new Vector3() },
      uBox: { value: box },
      uVel: { value: new Vector3(2.2, -13, 1.1) },
      uLen: { value: 0.42 },
      uColor: { value: new Color('#dfe6e6') },
      uAlpha: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    fog: false,
  })
  const obj = new LineSegments(geo, mat)
  obj.frustumCulled = false
  obj.name = 'drizzle'
  return { obj, mat, geo }
}

/* ---------- Soft billboards (mist, cloud) ---------- */

const BB_VERT = /* glsl */ `
uniform float uTime;
uniform float uAspect;
varying vec2 vUv;
varying float vFade;
void main() {
  vUv = uv;
  vec3 c = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float s = length(instanceMatrix[0].xyz);
  float ph = c.x * 0.37 + c.z * 0.21;
  c += vec3(sin(uTime * 0.05 + ph) * 3.0, 0.0, cos(uTime * 0.04 + ph) * 3.0);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 wp = c + right * position.x * s + up * position.y * s * uAspect;
  float d = distance(wp, cameraPosition);
  vFade = smoothstep(4.0, 22.0, d) * (1.0 - smoothstep(380.0, 620.0, d));
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`
const BB_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
varying float vFade;
void main() {
  vec2 q = vUv * 2.0 - 1.0;
  float r = length(q * vec2(1.0, 1.15));
  float a = 1.0 - smoothstep(0.0, 1.0, r);
  a = a * a * a;
  gl_FragColor = vec4(uColor, a * uOpacity * vFade);
#include <colorspace_fragment>
}
`

function billboards(points: { x: number; y: number; z: number; s: number }[], aspect: number, name: string) {
  const geo = new PlaneGeometry(1, 1)
  const mat = new ShaderMaterial({
    vertexShader: BB_VERT,
    fragmentShader: BB_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uAspect: { value: aspect },
      uColor: { value: new Color('#ffffff') },
      uOpacity: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    fog: false,
  })
  const mesh = new InstancedMesh(geo, mat, points.length)
  const m = new Matrix4()
  points.forEach((p, i) => mesh.setMatrixAt(i, m.makeScale(p.s, p.s, p.s).setPosition(p.x, p.y, p.z)))
  mesh.instanceMatrix.needsUpdate = true
  mesh.frustumCulled = false
  mesh.name = name
  mesh.renderOrder = 2
  return { mesh, mat, geo }
}

function mistPoints() {
  const r = rng(17)
  const f = createTrackFrame()
  const out: { x: number; y: number; z: number; s: number }[] = []
  const add = (u: number, side: number, d: number, lift: number, s: number) => {
    frameAt(u, f)
    const x = f.position.x + f.right.x * side * d
    const z = f.position.z + f.right.z * side * d
    out.push({ x, z, y: Math.max(terrainHeight(x, z), f.position.y - 12) + lift, s })
  }
  // Tea country at Nanu Oya: low banks of mist in the hollows.
  for (let i = 0; i < 26; i++) add(-0.03 + r() * 0.15, r() < 0.5 ? -1 : 1, 12 + r() * 70, 1.5 + r() * 4, 22 + r() * 26)
  // Jungle from the bridge round the loop.
  for (let i = 0; i < 30; i++) add(0.56 + r() * 0.3, r() < 0.5 ? -1 : 1, 10 + r() * 70, 2 + r() * 5, 20 + r() * 24)
  // Low mist drifting through the arches of the bridge.
  for (let i = 0; i < 10; i++) {
    const u = BRIDGE.u0 + ((i + 0.5) / 10) * (BRIDGE.u1 - BRIDGE.u0)
    add(u, i % 2 ? 1 : -1, 1 + r() * 6, 1.0 + r() * 1.2, 6 + r() * 5)
  }
  return out
}

function cloudPoints() {
  const r = rng(23)
  const f = createTrackFrame()
  const out: { x: number; y: number; z: number; s: number }[] = []
  for (let i = 0; i < 16; i++) {
    frameAt(0.2 + r() * 0.3, f)
    const side = r() < 0.5 ? -1 : 1
    const d = 160 + r() * 200
    out.push({
      x: f.position.x + f.right.x * side * d,
      z: f.position.z + f.right.z * side * d,
      y: f.position.y + 45 + r() * 50,
      s: 70 + r() * 60,
    })
  }
  return out
}

/* ---------- Stars and moon ---------- */

function stars() {
  const r = rng(99)
  const N = 900
  const pos = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    // Upper sky only, denser toward the zenith.
    const y = 0.08 + Math.pow(r(), 0.7) * 0.92
    const a = r() * Math.PI * 2
    const h = Math.sqrt(1 - y * y)
    pos.set([Math.cos(a) * h * 2000, y * 2000, Math.sin(a) * h * 2000], i * 3)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  const mat = new PointsMaterial({
    color: '#e8eeff',
    size: 1.6,
    sizeAttenuation: false,
    transparent: true,
    depthWrite: false,
    fog: false,
    opacity: 0,
  })
  const obj = new Points(geo, mat)
  obj.frustumCulled = false
  obj.name = 'stars'
  return { obj, geo, mat }
}

const MOON_FRAG = /* glsl */ `
uniform float uOpacity;
uniform float uHaze;
varying vec2 vUv;
void main() {
  float r = length(vUv * 2.0 - 1.0);
  float disc = 1.0 - smoothstep(0.075, 0.085, r);
  float glow = pow(max(0.0, 1.0 - r), 3.0) * (0.35 + uHaze * 0.5);
  vec3 col = vec3(0.86, 0.9, 1.0);
  float a = (disc * (1.0 - uHaze * 0.9) + glow) * uOpacity;
  gl_FragColor = vec4(col * a, a);
#include <colorspace_fragment>
}
`
const MOON_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const MOON_DIR = new Vector3(0.55, 0.42, -0.72).normalize()

export function createWeather(): WorldPart {
  const group = new Group()
  group.name = 'weather'
  const dr = rain()
  const mist = billboards(mistPoints(), 0.38, 'mist')
  const clouds = billboards(cloudPoints(), 0.32, 'clouds')
  const st = stars()
  const moonGeo = new PlaneGeometry(1, 1)
  const moonMat = new ShaderMaterial({
    vertexShader: MOON_VERT,
    fragmentShader: MOON_FRAG,
    uniforms: { uOpacity: { value: 0 }, uHaze: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    fog: false,
  })
  const moon = new Mesh(moonGeo, moonMat)
  moon.frustumCulled = false
  moon.name = 'moon'
  moon.scale.setScalar(420)
  group.add(dr.obj, mist.mesh, clouds.mesh, st.obj, moon)

  const fogCol = new Color()
  const white = new Color(1, 1, 1)

  function update(ctx: FrameCtx) {
    const th = ctx.theme
    const cam = ctx.camera.position
    fogCol.setRGB(th.fogColor[0], th.fogColor[1], th.fogColor[2], SRGBColorSpace)
    const lit = Math.min(1, 0.35 + th.lightIntensity * 0.6)

    // Drizzle.
    const rainA = ctx.calm ? 0 : th.drizzle * 0.32
    dr.obj.visible = rainA > 0.01
    if (dr.obj.visible) {
      const u = dr.mat.uniforms
      u.uTime!.value = ctx.t
      ;(u.uCam!.value as Vector3).copy(cam)
      u.uAlpha!.value = rainA
      ;(u.uColor!.value as Color).copy(fogCol).lerp(white, 0.45).multiplyScalar(lit)
    }

    // Mist and distant clouds: pale fog colour, lit by the theme.
    const mistA = th.mist * 0.5
    mist.mesh.visible = mistA > 0.01
    if (mist.mesh.visible) {
      mist.mat.uniforms.uTime!.value = ctx.t
      mist.mat.uniforms.uOpacity!.value = mistA
      // Pale by day; at night only a faint moonlit grey, never a glowing white.
      ;(mist.mat.uniforms.uColor!.value as Color)
        .copy(fogCol)
        .lerp(white, 0.35 * (1 - 0.75 * ctx.night))
        .multiplyScalar((0.6 + lit * 0.4) * (1 - 0.35 * ctx.night))
    }
    const cloudA = th.clouds * 0.5
    clouds.mesh.visible = cloudA > 0.01
    if (clouds.mesh.visible) {
      clouds.mat.uniforms.uTime!.value = ctx.t
      clouds.mat.uniforms.uOpacity!.value = cloudA
      ;(clouds.mat.uniforms.uColor!.value as Color)
        .copy(white)
        .lerp(fogCol, 0.25 + 0.6 * ctx.night)
        .multiplyScalar((0.55 + lit * 0.45) * (1 - 0.5 * ctx.night))
    }

    // Stars and moon follow the camera (infinitely far).
    st.mat.opacity = th.stars * 0.9 * (1 - th.drizzle)
    st.obj.visible = st.mat.opacity > 0.01
    st.obj.position.copy(cam)
    const moonA = ctx.night * (1 - th.fogDensity * 30)
    moonMat.uniforms.uOpacity!.value = Math.max(0, moonA)
    moonMat.uniforms.uHaze!.value = th.drizzle
    moon.visible = moonA > 0.01
    if (moon.visible) {
      moon.position.copy(cam).addScaledVector(MOON_DIR, 1800)
      moon.lookAt(cam)
    }
  }

  return {
    object: group,
    update,
    dispose() {
      dr.geo.dispose()
      dr.mat.dispose()
      mist.geo.dispose()
      mist.mat.dispose()
      mist.mesh.dispose()
      clouds.geo.dispose()
      clouds.mat.dispose()
      clouds.mesh.dispose()
      st.geo.dispose()
      st.mat.dispose()
      moonGeo.dispose()
      moonMat.dispose()
    },
  }
}
