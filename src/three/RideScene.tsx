'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { lazy, Suspense, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import {
  BackSide,
  Color,
  DirectionalLight,
  FogExp2,
  HemisphereLight,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { stopStations } from '@/data/line'
import { springStep, type SpringState } from '@/lib/pacing'
import {
  getRideServerSnapshot,
  getRideSnapshot,
  ride,
  setQuality,
  setStation,
  subscribeRide,
  type RideView,
} from '@/lib/rideStore'
import { lerpTheme, themeValuesAtU, createTheme, THEMES } from '@/lib/themes'
import { sampleAt, TRACK_LENGTH } from '@/lib/track'
import { CAMERA_KEYS, createShot, FRAMING, outsideShot, parkedShot, TUNNEL_SHOT } from './cameras'
import { Track } from './kit/track'
import { CABIN, carOffset, Train, trainPose } from './kit/train'
import { liveTheme } from './kit/liveTheme'
import { inTunnel, terrainHeight } from './kit/terrain'
import { World } from './World'

// Post-processing is lazy: the low tier never downloads it.
const Post = lazy(() => import('./Post'))

/**
 * The ride scene: spring-driven train, authored cameras, the low-poly world, theme-driven sky, fog, light and
 * weather, the night train blend. Frame order is fixed by useFrame priorities (all <= 0, so R3F still renders
 * automatically; the high tier's post-processing renders at +1): stats -10, driver -4, train -3, camera -2,
 * theme -1, world -0.8, finalise -0.5.
 */

/**
 * Spring frequency (rad/s). Critically damped, so a hard flick Ella -> Demodara (du 0.14, ~140 units) is within
 * 2% after about 2.1 s and within one unit after about 2.5 s; the train never overshoots and looks heavy.
 */
export const TRAIN_OMEGA = 2.8
/** Camera damping in the train's frame (rad/s): smooths keyframe blends, never lags behind the moving train. */
const CAMERA_OMEGA = 5
/** Theme easing rate (1/s). */
const THEME_RATE = 1.6
/** How long to keep rendering every frame after the last movement (ms), so damped values settle. */
const SETTLE_MS = 1600
const MAX_DT = 1 / 20

const springOut: SpringState = { x: 0, v: 0 }

/* ---------- Spring driver ---------- */

function RideDriver() {
  useFrame((_, delta) => {
    const dt = Math.min(delta, MAX_DT)
    const target = ride.targetU
    if (ride.snap) {
      ride.trainU = target
      ride.trainV = 0
    } else {
      springStep(ride.trainU, ride.trainV, target, TRAIN_OMEGA, dt, springOut)
      ride.trainU = springOut.x
      ride.trainV = springOut.v
      if (Math.abs(target - ride.trainU) < 1e-7 && Math.abs(ride.trainV) < 1e-6) {
        ride.trainU = target
        ride.trainV = 0
      }
    }
    ride.speed = ride.trainV * TRACK_LENGTH
    const now = performance.now()
    if (ride.trainV !== 0 || ride.dirty || ride.snap) ride.activeUntil = now + SETTLE_MS

    // Low-rate station events: arrived when standing at a stop, left once clear of it.
    const current = getRideSnapshot().station
    if (Math.abs(ride.speed) < 1) {
      for (const st of stopStations) {
        if (Math.abs(st.u - ride.trainU) < 0.0008 && current !== st.slug) setStation(st.slug ?? st.id)
      }
    }
    if (current) {
      const st = stopStations.find((x) => x.slug === current)
      if (!st || Math.abs(st.u - ride.trainU) > 0.002) setStation(null)
    }
  }, -4)
  return null
}

/* ---------- Cameras ---------- */

const shot = createShot()
const trainMid = new Vector3()
const goalOff = new Vector3()
const goalLookOff = new Vector3()
const offPos = new Vector3()
const offLook = new Vector3()
const velPos = new Vector3()
const velLook = new Vector3()
const lookAt = new Vector3()
const localPt = new Vector3()

function dampAxis(cur: Vector3, vel: Vector3, goal: Vector3, dt: number) {
  springStep(cur.x, vel.x, goal.x, CAMERA_OMEGA, dt, springOut)
  cur.x = springOut.x
  vel.x = springOut.v
  springStep(cur.y, vel.y, goal.y, CAMERA_OMEGA, dt, springOut)
  cur.y = springOut.x
  vel.y = springOut.v
  springStep(cur.z, vel.z, goal.z, CAMERA_OMEGA, dt, springOut)
  cur.z = springOut.x
  vel.z = springOut.v
}

/** Parked on a station page: centred and high, in the top of the page above the sign and the veil. */
const FRAMING_PARKED = { x: 0, y: 0.2 }

/** The stop the train is parked at (station pages), or null. */
function parkedSlug(): string | null {
  const u = ride.parkedU
  if (u === null) return null
  for (const st of stopStations) if (Math.abs(st.u - u) < 1e-6) return st.slug ?? st.id
  return null
}

/** Written by the camera rig: fog multiplier for long shots, and whether the camera is inside a tunnel. */
export const cameraState = { fogScale: 1, inTunnel: false }

/* ---------- Calm mode: fixed views with fades between them (PROMPT.md §10) ---------- */

/** The full-screen veil over the canvas (SceneHost), faded between fixed views. */
export const calmVeil = { el: null as HTMLDivElement | null }
/** A keyframe within this u of the train gives the view; further from any key, a fixed view every CALM_STEP. */
const CALM_KEY_REACH = 0.02
const CALM_STEP = 0.03
/** The whole crossfade: up to 80% veil at the middle, where the camera snaps, then back. */
const CALM_FADE_MS = 600
const CALM_VEIL = 0.8
const calmCam = { held: -1, follow: 1, fadeStart: -1, veil: 0 }
const anchorMid = new Vector3()

/**
 * The u whose resolved camera the calm view holds: the nearest keyframe's u, or the nearest CALM_STEP when no key is
 * near, never inside the tunnel shot. `calmCam.follow` is 0 when that key looks at a fixed world point (the loop).
 */
function calmAnchor(u: number): number {
  let best = 0
  let bd = Number.POSITIVE_INFINITY
  let worldLook = false
  for (const k of CAMERA_KEYS) {
    const d = Math.abs(k.u - u)
    if (d < bd) {
      bd = d
      best = k.u
      worldLook = 'world' in k.look
    }
  }
  let a = bd <= CALM_KEY_REACH ? best : Math.round(u / CALM_STEP) * CALM_STEP
  if (bd > CALM_KEY_REACH) worldLook = false
  if (a >= TUNNEL_SHOT.from && a <= TUNNEL_SHOT.to) {
    a = a - TUNNEL_SHOT.from < TUNNEL_SHOT.to - a ? TUNNEL_SHOT.from - 0.001 : TUNNEL_SHOT.to + 0.001
  }
  calmCam.follow = worldLook ? 0 : 1
  return a < 0 ? 0 : a > 1 ? 1 : a
}

function setVeil(v: number) {
  if (calmCam.veil === v) return
  calmCam.veil = v
  if (calmVeil.el) calmVeil.el.style.opacity = String(v)
}

function CameraRig() {
  const last = useRef<{
    view: RideView | null
    cut: number
    w: number
    h: number
    ox: number
    oy: number
    calm: boolean
  }>({
    view: null,
    cut: -1,
    calm: false,
    w: 0,
    h: 0,
    ox: 0,
    oy: 0,
  })

  useFrame((state, delta) => {
    const camera = state.camera as PerspectiveCamera
    const size = state.size
    const dt = Math.min(delta, MAX_DT)
    const slug = parkedSlug()
    // A station page always shows its establishing view, whatever view the ride was in.
    const view = slug ? 'outside' : getRideSnapshot().view
    const L = last.current
    const aspect = size.width / Math.max(1, size.height)
    let fov: number
    let near: number
    let fx = 0
    let fy = 0
    // Calm mode on the ride's outside view (not in the tunnel, which is a fixed shot behind the cab anyway).
    const inTunnelShot = ride.trainU >= TUNNEL_SHOT.from && ride.trainU <= TUNNEL_SHOT.to
    const calm = !slug && view === 'outside' && getRideSnapshot().calm && !inTunnelShot
    let veil = 0

    if (view === 'outside') {
      trainPose.hideWindowsOf = -1
      sampleAt(ride.trainU, trainMid)
      if (calm) {
        // Hold the fixed view of the nearest keyframe; when the section changes, fade the veil up, snap, fade back.
        const C = calmCam
        const want = calmAnchor(ride.trainU)
        const now = performance.now()
        if (ride.snap || L.view !== view || !L.calm || C.held < 0) {
          C.held = want
          C.fadeStart = -1
        } else if (want !== C.held && C.fadeStart < 0) C.fadeStart = now
        if (C.fadeStart >= 0) {
          const t = now - C.fadeStart
          if (t >= CALM_FADE_MS / 2) C.held = want
          if (t >= CALM_FADE_MS) C.fadeStart = -1
          else veil = CALM_VEIL * (1 - Math.abs(t / (CALM_FADE_MS / 2) - 1))
          ride.activeUntil = now + SETTLE_MS
        }
        calmAnchor(C.held)
        const follow = C.follow
        outsideShot(C.held, aspect, shot)
        sampleAt(C.held, anchorMid)
        // The camera stands still; the look point keeps the train in view (or stays put for a world look).
        goalOff.subVectors(shot.pos, trainMid)
        goalLookOff.subVectors(shot.look, anchorMid).addScaledVector(anchorMid, 1 - follow).addScaledVector(trainMid, follow - 1)
      } else {
        if (!slug || !parkedShot(slug, ride.trainU, aspect, shot)) outsideShot(ride.trainU, aspect, shot)
        goalOff.subVectors(shot.pos, trainMid)
        goalLookOff.subVectors(shot.look, trainMid)
      }
      if (shot.cut !== 1) {
        // Never inside a hill: lift the goal to at least 2 units over the land beneath it (the damping smooths it).
        const gx = trainMid.x + goalOff.x
        const gz = trainMid.z + goalOff.z
        const floor = terrainHeight(gx, gz) + 2 - trainMid.y
        if (goalOff.y < floor) goalOff.y = floor
      }
      const cut = ride.snap || L.view !== view || L.cut !== shot.cut || calm
      if (cut) {
        offPos.copy(goalOff)
        offLook.copy(goalLookOff)
        velPos.set(0, 0, 0)
        velLook.set(0, 0, 0)
      } else {
        dampAxis(offPos, velPos, goalOff, dt)
        dampAxis(offLook, velLook, goalLookOff, dt)
      }
      camera.position.addVectors(trainMid, offPos)
      if (shot.cut !== 1) {
        // Hard floor in case the damped path dips between samples.
        const hard = terrainHeight(camera.position.x, camera.position.z) + 0.8
        if (camera.position.y < hard) {
          offPos.y += hard - camera.position.y
          camera.position.y = hard
        }
      }
      lookAt.addVectors(trainMid, offLook)
      camera.up.set(0, 1, 0)
      camera.lookAt(lookAt)
      fov = shot.fov
      near = 0.3
      cameraState.fogScale = shot.fog
      // Projection framing (see FRAMING in cameras.ts); some stops move the train clear of their sign.
      if (slug) {
        fx = FRAMING_PARKED.x
        fy = FRAMING_PARKED.y
      } else if (aspect < 1) {
        fx = FRAMING.tallX
        fy = shot.tallY
      } else {
        fx = shot.wideX
        fy = FRAMING.wideY
      }
      if (velPos.lengthSq() + velLook.lengthSq() > 1e-6) ride.activeUntil = performance.now() + SETTLE_MS
      L.cut = shot.cut
      cameraState.inTunnel = shot.cut === 1
    } else {
      // Inside views ride rigidly with the car (a damped camera would leave the moving carriage).
      const spec = view === 'window' ? CABIN.window : CABIN.doorway
      const m: Matrix4 = trainPose.cars[spec.car]!
      trainPose.hideWindowsOf = spec.car
      camera.position.set(spec.pos[0], spec.pos[1], spec.pos[2]).applyMatrix4(m)
      localPt.set(spec.look[0], spec.look[1], spec.look[2]).applyMatrix4(m)
      camera.up.set(0, 1, 0)
      camera.lookAt(localPt)
      fov = aspect < 1 ? spec.fov * 1.15 : spec.fov
      near = 0.04
      cameraState.fogScale = 1
      cameraState.inTunnel = inTunnel(ride.trainU + carOffset(spec.car) / TRACK_LENGTH)
      L.cut = -1
    }
    L.view = view
    L.calm = calm
    setVeil(veil)

    let dirtyProj = false
    if (Math.abs(camera.fov - fov) > 1e-4 || camera.near !== near) {
      camera.fov = fov
      camera.near = near
      dirtyProj = true
    }
    const w = size.width
    const h = size.height
    if (L.w !== w || L.h !== h || L.ox !== fx || L.oy !== fy || dirtyProj || !camera.view) {
      // Shift the projection so the look target lands right of / above centre without turning the camera.
      camera.setViewOffset(w, h, -fx * w, fy * h, w, h)
      L.w = w
      L.h = h
      L.ox = fx
      L.oy = fy
    }
    ride.cameraPos[0] = camera.position.x
    ride.cameraPos[1] = camera.position.y
    ride.cameraPos[2] = camera.position.z
  }, -2)
  return null
}

/* ---------- Theme: sky, fog, light ---------- */

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = wp.xyz - cameraPosition;
  gl_Position = projectionMatrix * viewMatrix * wp;
  gl_Position.z = gl_Position.w;
}
`

// `#include` lines stand alone (PROMPT.md §19).
const SKY_FRAG = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uBelow;
varying vec3 vDir;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
void main() {
  float h = normalize(vDir).y;
  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.25, h));
  col = mix(col, uTop, smoothstep(0.2, 0.9, h));
  col = mix(col, uBelow, smoothstep(0.0, -0.2, h));
  gl_FragColor = vec4(col, 1.0);
#include <colorspace_fragment>
  gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
}
`

const targetTheme = createTheme()
const dayTheme = createTheme()
const nightTheme = createTheme()
const sunDir = new Vector3()
/** Horizontal direction the sun (or moon) shines from. */
const SUN_AZ = new Vector3(-0.62, 0, 0.78).normalize()
const MOON_COL: readonly [number, number, number] = [0xa9 / 255, 0xbf / 255, 0xe8 / 255]
/** Night blend: about 2 s eased, or a plain linear fade in calm mode. */
const NIGHT_SECONDS = 2
const NIGHT_SECONDS_CALM = 0.8
const nightState = { p: 0, lastIn: false, glow: 0 }
const tmpC = new Color()
const white = new Color(1, 1, 1)
const smooth01 = (t: number) => t * t * (3 - 2 * t)

function setSrgb(c: Color, rgb: readonly [number, number, number]) {
  return c.setRGB(rgb[0], rgb[1], rgb[2], SRGBColorSpace)
}

function ThemeRig() {
  const get = useThree((s) => s.get)
  const sky = useRef<Mesh>(null)
  const sun = useRef<DirectionalLight>(null)
  const hemi = useRef<HemisphereLight>(null)

  const skyMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: {
          uTop: { value: new Color() },
          uMid: { value: new Color() },
          uHorizon: { value: new Color() },
          uBelow: { value: new Color() },
        },
        side: BackSide,
        depthWrite: false,
        fog: false,
      }),
    [],
  )
  const skyGeo = useMemo(() => new SphereGeometry(1200, 32, 24), [])
  const fog = useMemo(() => new FogExp2('#c3cfc8', 0.008), [])
  // Mutated every frame through refs (the React compiler forbids mutating hook values directly).
  const res = useRef({ skyMat, fog })

  useEffect(() => {
    const scene = get().scene
    scene.fog = fog
    return () => {
      scene.fog = null
      skyMat.dispose()
      skyGeo.dispose()
    }
  }, [get, fog, skyMat, skyGeo])

  useFrame((state, delta) => {
    const camera = state.camera
    const { skyMat, fog } = res.current
    const dt = Math.min(delta, MAX_DT)
    const snap = getRideSnapshot()

    // Night train blend (PROMPT.md §7): eased over about 2 s, a plain fade in calm mode, instant on a snap.
    const ns = nightState
    const nightTarget = snap.night
    if (ride.snap) ns.p = nightTarget
    else if (ns.p !== nightTarget) {
      const step = dt / (snap.calm ? NIGHT_SECONDS_CALM : NIGHT_SECONDS)
      ns.p = nightTarget > ns.p ? Math.min(nightTarget, ns.p + step) : Math.max(nightTarget, ns.p - step)
      ride.activeUntil = performance.now() + SETTLE_MS
    }
    ride.nightMix = snap.calm ? ns.p : smooth01(ns.p)

    themeValuesAtU(ride.trainU, false, dayTheme)
    if (ride.nightMix > 0) {
      themeValuesAtU(ride.trainU, true, nightTheme)
      lerpTheme(dayTheme, nightTheme, ride.nightMix, targetTheme)
    } else lerpTheme(dayTheme, dayTheme, 0, targetTheme)
    // Inside a tunnel (by the camera, which also covers the lower tunnel at Demodara from the window seats) it is
    // dark whatever the area; darkness falls fast, the light returns at the normal, gentle rate.
    const inside = cameraState.inTunnel
    if (inside) lerpTheme(targetTheme, THEMES.tunnel, 1, targetTheme)
    if (ride.snap) lerpTheme(targetTheme, targetTheme, 0, liveTheme)
    else lerpTheme(liveTheme, targetTheme, 1 - Math.exp(-(inside ? 6 : THEME_RATE) * dt), liveTheme)

    // Out of a tunnel: a gentle bloom of light (exposure and haze ease back), never a white flash.
    const wasIn = ns.lastIn
    const isIn = inside
    ns.lastIn = inside
    if (wasIn && !isIn && !ride.snap) ns.glow = 1
    else if (isIn || ride.snap) ns.glow = 0
    ns.glow *= Math.exp(-0.9 * dt)
    if (ns.glow < 0.002) ns.glow = 0
    else ride.activeUntil = performance.now() + SETTLE_MS
    const g = ns.glow
    const expo = 1 + 0.22 * g

    const th = liveTheme
    const u = skyMat.uniforms
    setSrgb(u.uTop!.value as Color, th.skyTop)
    ;(u.uTop!.value as Color).lerp(white, 0.06 * g).multiplyScalar(expo)
    setSrgb(u.uMid!.value as Color, th.skyMid)
    ;(u.uMid!.value as Color).lerp(white, 0.1 * g).multiplyScalar(expo)
    setSrgb(u.uHorizon!.value as Color, th.skyHorizon)
    ;(u.uHorizon!.value as Color).lerp(white, 0.12 * g)
    setSrgb(u.uBelow!.value as Color, th.fogColor)
    setSrgb(fog.color, th.fogColor)
    fog.color.lerp(setSrgb(tmpC, th.skyHorizon), 0.35 * g)
    ;(u.uBelow!.value as Color).copy(fog.color)
    const lowFog = snap.quality === 'low' ? 1.25 : 1
    fog.density = th.fogDensity * cameraState.fogScale * lowFog * (1 + 0.5 * g)

    // Sun (or moon) low or high per the theme; its colour and the sky light follow the blend.
    const el = th.sunElevation * Math.PI * 0.45 + 0.06
    sunDir.copy(SUN_AZ).multiplyScalar(Math.cos(el)).setY(Math.sin(el))
    if (sun.current) {
      setSrgb(sun.current.color, th.lightColor)
      sun.current.intensity = th.lightIntensity * 2.2 * expo
      sun.current.position.copy(camera.position).addScaledVector(sunDir, 100)
      sun.current.target.position.copy(camera.position)
      sun.current.target.updateMatrixWorld()
    }
    if (hemi.current) {
      setSrgb(hemi.current.color, th.skyMid)
      // At night a faint moonlit sky light keeps hills, the loop and the bridge readable as silhouettes.
      hemi.current.color.lerp(setSrgb(tmpC, MOON_COL), 0.45 * ride.nightMix)
      setSrgb(hemi.current.groundColor, th.fogColor)
      hemi.current.intensity = (0.22 + th.lightIntensity * 0.85 + 0.35 * ride.nightMix) * expo
    }
    if (sky.current) sky.current.position.copy(camera.position)
  }, -1)

  return (
    <>
      <mesh ref={sky} geometry={skyGeo} material={skyMat} renderOrder={-1} frustumCulled={false} />
      <directionalLight ref={sun} />
      <hemisphereLight ref={hemi} />
    </>
  )
}

/* ---------- Draw stats and the quality tier ---------- */

/** Counts draw calls and triangles over every render pass of a frame (post-processing renders several). */
function Stats() {
  const get = useThree((s) => s.get)
  useEffect(() => {
    const info = get().gl.info
    info.autoReset = false
    return () => {
      info.autoReset = true
    }
  }, [get])
  useFrame((state) => {
    const info = state.gl.info
    ride.drawCalls = info.render.calls
    ride.triangles = info.render.triangles
    info.reset()
  }, -10)
  return null
}

/** Average frame time over ~2 s windows of continuous rendering; drop to low above 28 ms, back up below 14 ms. */
const TIER_WINDOW = 2
function TierMonitor() {
  const acc = useRef({ sum: 0, n: 0, slow: 0, fast: 0, ups: 0 })
  useFrame((_, delta) => {
    const a = acc.current
    // Only frames of continuous rendering count (idle frames are throttled on purpose).
    if (ride.qualityPinned || delta > 0.25 || performance.now() > ride.activeUntil) return
    a.sum += delta
    a.n++
    if (a.sum < TIER_WINDOW) return
    const avg = (a.sum / a.n) * 1000
    a.sum = 0
    a.n = 0
    const q = getRideSnapshot().quality
    if (q === 'high') {
      a.slow = avg > 28 ? a.slow + 1 : 0
      if (a.slow >= 2) {
        a.slow = 0
        setQuality('low')
      }
    } else {
      a.fast = avg < 14 ? a.fast + 1 : 0
      // Hysteresis: three fast windows in a row, and at most one return to high per visit.
      if (a.fast >= 3 && a.ups < 1) {
        a.fast = 0
        a.ups++
        setQuality('high')
      }
    }
  }, -0.6)
  return null
}

function Finalise() {
  useFrame(() => {
    ride.snap = false
    ride.dirty = false
    ride.frames++
  }, -0.5)
  return null
}

export function RideScene() {
  const { quality } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)
  return (
    <>
      <Stats />
      <RideDriver />
      <Track />
      <Train />
      <World />
      <CameraRig />
      <ThemeRig />
      <TierMonitor />
      <Finalise />
      {quality === 'high' && (
        <Suspense fallback={null}>
          <Post />
        </Suspense>
      )}
    </>
  )
}
