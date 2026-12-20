import { sToU } from './pacing'

/**
 * The ride's shared state (PROMPT.md §6). A tiny module-level store with no dependencies and no three.js, so the
 * page can import it without pulling the 3D bundle.
 *
 * - Fast values (scroll progress, spring state, camera position) are plain mutable fields on `ride`, written by the
 *   scroll listener and the frame loop and read inside `useFrame`. They never go through React state.
 * - Low-rate events (station arrived / left, view, quality, calm) form an immutable snapshot, replaced on change and
 *   read with `useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)`.
 */

export type RideView = 'outside' | 'window' | 'doorway'
export type QualityTier = 'high' | 'low'

export type RideSnapshot = {
  readonly view: RideView
  readonly quality: QualityTier
  readonly calm: boolean
  /** Slug of the stop the train is standing at, or null while moving. */
  readonly station: string | null
  /** Night train (PROMPT.md §7): 0 = day, 1 = night. Captions switch to `nightText` above 0.5. Set in stage 8. */
  readonly night: number
  /** True when the 3D scene is replaced by the SVG fallback (no WebGL, or the context was lost). */
  readonly fallback: boolean
}

export const ride = {
  /** Scroll progress 0..1. */
  s: 0,
  /** Ride position the spring is heading for: sToU(s), or the parked station's u. */
  targetU: 0,
  /** The train midpoint's ride position (spring state). */
  trainU: 0,
  /** Spring velocity, du/dt per second. */
  trainV: 0,
  /** Train speed along the track in scene units per second (signed, + toward Badulla), for sound later. */
  speed: 0,
  /** When set (station routes), the train parks here and scroll does not drive it. */
  parkedU: null as number | null,
  /** Scroll progress when the visitor last left the ride (stepping off, other pages), for coming back to it. */
  resumeS: null as number | null,
  /** The next frame snaps train, camera and theme to their targets (first frame, deep links). */
  snap: true,
  /** Something changed outside the frame loop (scroll, view, resize); render a frame soon. */
  dirty: true,
  /** performance.now() until which the scene keeps rendering every frame (springs and blends settling). */
  activeUntil: 0,
  /** Rendered frame count, for tests. */
  frames: 0,
  /** Camera world position, written by the camera rig. */
  cameraPos: [0, 0, 0] as [number, number, number],
  /** The eased night blend the scene is showing (0..1), written by the scene. */
  nightMix: 0,
  /** Draw calls and triangles of the last rendered frame (all passes), written by the scene. */
  drawCalls: 0,
  triangles: 0,
  /** When true the measured-frame-time tier adjustment is off (tests, or a user choice later). */
  qualityPinned: false,
}

/* ---------- Low-rate snapshot ---------- */

const SERVER_SNAPSHOT: RideSnapshot = { view: 'outside', quality: 'high', calm: false, station: null, night: 0, fallback: false }
let snapshot: RideSnapshot = SERVER_SNAPSHOT
const listeners = new Set<() => void>()

function update(patch: Partial<RideSnapshot>) {
  let changed = false
  for (const k of Object.keys(patch) as (keyof RideSnapshot)[]) {
    if (snapshot[k] !== patch[k]) changed = true
  }
  if (!changed) return
  snapshot = { ...snapshot, ...patch }
  ride.dirty = true
  for (const l of listeners) l()
}

export function subscribeRide(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const getRideSnapshot = (): RideSnapshot => snapshot
export const getRideServerSnapshot = (): RideSnapshot => SERVER_SNAPSHOT

export const setView = (view: RideView) => update({ view })
export const setQuality = (quality: QualityTier) => update({ quality })
/** Calm mode (PROMPT.md §10): no sway, swoops, rain or parallax; fixed camera views with fades between them. */
export const setCalm = (calm: boolean) => update({ calm })
/** Switch to the SVG fallback for the rest of the visit (PROMPT.md §7 Loading and fallback). */
export const setFallback = (fallback: boolean) => update({ fallback })
export const setStation = (station: string | null) => update({ station })
/** Night train target 0..1 (booleans accepted); the scene eases ride.nightMix toward it over about 2 s. */
export const setNight = (night: number | boolean) =>
  update({ night: typeof night === 'boolean' ? (night ? 1 : 0) : night < 0 ? 0 : night > 1 ? 1 : night })

/* ---------- Fast writes ---------- */

/** Scroll progress from the page. Cheap: no React, no allocation. */
export function setScrollProgress(s: number) {
  const c = s < 0 ? 0 : s > 1 ? 1 : s
  ride.s = c
  if (ride.parkedU === null) ride.targetU = sToU(c)
  ride.dirty = true
}

/** Put the train at u at once, with no spring, and make the next frame snap camera and theme too (deep links). */
export function snapTrainTo(u: number) {
  ride.targetU = u
  ride.trainU = u
  ride.trainV = 0
  ride.speed = 0
  ride.snap = true
  ride.dirty = true
}

/** Park the train at a station (station routes), or hand it back to the scroll with null. */
export function setParked(u: number | null) {
  ride.parkedU = u
  ride.targetU = u ?? sToU(ride.s)
  ride.dirty = true
}

/* ---------- Debug hook (harmless, read-only) ---------- */

export type RideDebug = {
  readonly s: number
  readonly u: number
  readonly trainU: number
  readonly speed: number
  readonly frames: number
  readonly view: RideView
  readonly station: string | null
  readonly cameraPos: [number, number, number]
  readonly night: number
  readonly nightMix: number
  readonly quality: QualityTier
  readonly drawCalls: number
  readonly triangles: number
  readonly calm: boolean
  readonly fallback: boolean
  setNight(v: number | boolean): void
  /** Force a quality tier and stop the automatic adjustment (tests). */
  setQuality(q: QualityTier): void
}

declare global {
  interface Window {
    __ride?: RideDebug
  }
}

if (typeof window !== 'undefined' && !window.__ride) {
  window.__ride = {
    get s() {
      return ride.s
    },
    get u() {
      return ride.targetU
    },
    get trainU() {
      return ride.trainU
    },
    get speed() {
      return ride.speed
    },
    get frames() {
      return ride.frames
    },
    get view() {
      return snapshot.view
    },
    get station() {
      return snapshot.station
    },
    get cameraPos() {
      return [ride.cameraPos[0], ride.cameraPos[1], ride.cameraPos[2]] as [number, number, number]
    },
    get night() {
      return snapshot.night
    },
    get nightMix() {
      return ride.nightMix
    },
    get quality() {
      return snapshot.quality
    },
    get drawCalls() {
      return ride.drawCalls
    },
    get triangles() {
      return ride.triangles
    },
    get calm() {
      return snapshot.calm
    },
    get fallback() {
      return snapshot.fallback
    },
    setNight(v: number | boolean) {
      setNight(v)
    },
    setQuality(q: QualityTier) {
      ride.qualityPinned = true
      setQuality(q)
    },
  }
}
