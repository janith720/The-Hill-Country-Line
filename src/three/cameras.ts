import { Vector3 } from 'three'
import { createTrackFrame, frameAt, TRACK_LENGTH, TRACK_U, type TrackFrame } from '@/lib/track'
import { CAR_LENGTH, carOffset } from './kit/train'

/**
 * Authored outside-camera keyframes by train u (PROMPT.md §6 Cameras). Between keys, position and look target blend
 * with smoothstep weights; there are no cuts except into and out of the Summit Tunnel. The rig then damps toward the
 * result in the train's frame, so the camera never jitters.
 *
 * A place is either `local`, relative to the track frame at the train midpoint moved `at` units toward the front:
 * position offsets are [right, up, back] and look offsets [right, up, ahead]; or `world`, a fixed scene position for
 * special shots (bridge, loop).
 */

type Vec3 = readonly [number, number, number]
type Place = { local: Vec3; at?: number } | { world: Vec3 }

export type CameraKey = {
  u: number
  pos: Place
  look: Place
  /** Vertical field of view, degrees. */
  fov: number
  /** Fog density multiplier for long shots (1 = theme fog as is). */
  fog?: number
  /** Do not push back on tall screens (tight shots). */
  tight?: boolean
  /** A moving chase shot (no fixed sightline to keep clear of trees). */
  chase?: boolean
  /**
   * Framing offsets for the projection (fractions of the viewport), where a stop's sign needs the train elsewhere:
   * `wideX` moves the subject right on wide screens, `tallY` raises it on tall ones. Defaults: FRAMING below.
   */
  wideX?: number
  tallY?: number
}

/** Default framing: on wide screens the subject sits right of centre and a little high, clear of the lower-left
 * caption; on tall screens it is centred and raised into the upper 60%. */
export const FRAMING = { wideX: 0.08, wideY: 0.1, tallX: 0, tallY: 0.17 } as const

const LOCO = carOffset(0)
const LOCO_REAR = LOCO - CAR_LENGTH / 2

/** Chase shot: behind and above; on the left of the train (negative right) it sits right of frame, clear of captions. */
const chase = (u: number, right: number, up: number, back: number, fov = 48): CameraKey => ({
  u,
  pos: { local: [right, up, back] },
  look: { local: [0, 0.5, 14] },
  fov,
  chase: true,
})

// Loop centre and bridge geometry (see track.ts nodes 17-29).
const LOOP_CENTRE: Vec3 = [474, 5, -6]

export const CAMERA_KEYS: readonly CameraKey[] = [
  // Nanu Oya: low and close, three-quarter front of the waiting train.
  // Tall screens: the train sits a little lower than the default, clear of the phone sign at the top.
  { u: -0.01, pos: { local: [9, 2.2, -13], at: LOCO }, look: { local: [0, 1, -10], at: LOCO }, fov: 46, tallY: 0.06 },
  { u: 0.012, pos: { local: [9, 2.2, -13], at: LOCO }, look: { local: [0, 1, -10], at: LOCO }, fov: 46, tallY: 0.06 },
  // The climb through tea and pine.
  chase(0.06, -6, 9, 24),
  chase(0.11, -6, 8, 22),
  // Pattipola, the top of the line: moody, low, from ahead of the train (the loco nearest, the rear receding).
  { u: 0.142, pos: { local: [40, 7, -18] }, look: { local: [0, 1, 4] }, fov: 40, tallY: 0.04 },
  { u: 0.149, pos: { local: [40, 7, -18] }, look: { local: [0, 1, 4] }, fov: 40, tallY: 0.04 },
  // Approach to the portal: closing in above and behind the loco.
  { u: 0.161, pos: { local: [-3, 5.5, 10], at: LOCO_REAR }, look: { local: [0, 1, 24], at: LOCO_REAR }, fov: 52, tight: true },
  // (Inside the tunnel: TUNNEL_SHOT, a cut.)
  // Out of the tunnel: ahead of the loco, looking back along the train to the portal and the light.
  { u: 0.1857, pos: { local: [7, 3.2, -12], at: LOCO }, look: { local: [0, 1.4, -10], at: LOCO }, fov: 50 },
  { u: 0.203, pos: { local: [7, 3.2, -12], at: LOCO }, look: { local: [0, 1.4, -10], at: LOCO }, fov: 50 },
  // Out on the ridges.
  chase(0.235, -6, 8, 22),
  chase(0.3, -9, 14, 30, 50),
  // Haputale ridge: high and wide from the hillside, across the train to the valley and the layered hills beyond,
  // held along the ridges to Diyatalawa.
  { u: 0.335, pos: { local: [44, 16, -34] }, look: { local: [-8, 3, 8] }, fov: 46, fog: 0.8 },
  { u: 0.415, pos: { local: [44, 16, -34] }, look: { local: [-8, 3, 8] }, fov: 46, fog: 0.8 },
  chase(0.47, -6, 9, 24),
  // Ella: gentle, side-on from slightly ahead.
  // On tall screens the train sits lower, under the sign (globals.css puts it at the top on small phones).
  // Wide screens: a little further back and right of centre, so the whole train sits clear of the sign.
  { u: 0.514, pos: { local: [28, 8, -27] }, look: { local: [0, 1, 3] }, fov: 46, wideX: 0.1, tallY: 0 },
  { u: 0.53, pos: { local: [28, 8, -27] }, look: { local: [0, 1, 3] }, fov: 46, wideX: 0.1, tallY: 0 },
  chase(0.552, -6, 8, 22),
  // Nine Arch Bridge: long side view of the whole train from outside the curve (54 units out from bridge-mid).
  { u: 0.566, pos: { world: [463, 20, 121] }, look: { local: [0, 0, 0] }, fov: 36, fog: 0.5 },
  { u: 0.613, pos: { world: [463, 20, 121] }, look: { local: [0, 0, 0] }, fov: 36, fog: 0.5 },
  chase(0.64, -6, 8, 22),
  // Demodara: the station on the hill, from ahead and above, the loop beyond.
  { u: 0.655, pos: { local: [32, 14, -18] }, look: { local: [0, 0, 3] }, fov: 46, tallY: 0.04 },
  { u: 0.664, pos: { local: [32, 14, -18] }, look: { local: [0, 0, 3] }, fov: 46, tallY: 0.04 },
  // The loop: overhead three-quarter view of the whole circle and the crossing.
  { u: 0.69, pos: { world: [522, 80, 48] }, look: { world: LOOP_CENTRE }, fov: 44, fog: 0.35 },
  { u: 0.835, pos: { world: [522, 80, 48] }, look: { world: LOOP_CENTRE }, fov: 44, fog: 0.35 },
  // Down the valley as the lamps come on.
  chase(0.875, -6, 10, 26),
  chase(0.95, -6, 8, 24),
  // Badulla: end of the line, low side view from ahead.
  { u: 0.99, pos: { local: [38, 8, -24] }, look: { local: [0, 3.6, 8] }, fov: 42, wideX: 0.22, tallY: 0.1 },
  { u: 1.05, pos: { local: [38, 8, -24] }, look: { local: [0, 3.6, 8] }, fov: 42, wideX: 0.22, tallY: 0.1 },
]

/**
 * Where the tunnel camera sits relative to the train midpoint (units ahead): just behind the loco's cab. The tunnel
 * is shorter than the train, so the cut is timed by the camera, not the midpoint: it cuts in as the camera passes
 * the portal and out as it reaches the far mouth (TUNNEL_CAMERA_U below; themes.ts keys the darkness to the same).
 */
const TUNNEL_CAM_AHEAD = LOCO_REAR - 3.5
/** Train-midpoint u range during which the tunnel camera is inside the Summit Tunnel (1 unit in from each mouth). */
export const TUNNEL_CAMERA_U = {
  from: TRACK_U.tunnelIn - (TUNNEL_CAM_AHEAD - 1) / TRACK_LENGTH,
  to: TRACK_U.tunnelOut - (TUNNEL_CAM_AHEAD + 1) / TRACK_LENGTH,
}

/** The tunnel shot: tight behind the loco, looking ahead into the dark. A hard cut in and out. */
export const TUNNEL_SHOT: CameraKey & { from: number; to: number } = {
  u: TUNNEL_CAMERA_U.from,
  from: TUNNEL_CAMERA_U.from,
  to: TUNNEL_CAMERA_U.to,
  pos: { local: [0, 2.35, 3.5], at: LOCO_REAR },
  look: { local: [0, 1.2, 30], at: LOCO_REAR },
  fov: 58,
  tight: true,
}

export type CameraShot = {
  pos: Vector3
  look: Vector3
  fov: number
  fog: number
  /** Framing offsets for this shot (see CameraKey). */
  wideX: number
  tallY: number
  /** Id of the cut segment the shot is in (changes mean "cut, do not damp"). */
  cut: number
}

export function createShot(): CameraShot {
  return { pos: new Vector3(), look: new Vector3(), fov: 45, fog: 1, wideX: FRAMING.wideX, tallY: FRAMING.tallY, cut: 0 }
}

const frame: TrackFrame = createTrackFrame()
const pa = new Vector3()
const la = new Vector3()
const pb = new Vector3()
const lb = new Vector3()

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

function place(p: Place, trainU: number, isLook: boolean, out: Vector3): Vector3 {
  if ('world' in p) return out.set(p.world[0], p.world[1], p.world[2])
  frameAt(trainU + (p.at ?? 0) / TRACK_LENGTH, frame)
  const [r, u, b] = p.local
  return out
    .copy(frame.position)
    .addScaledVector(frame.right, r)
    .addScaledVector(frame.up, u)
    .addScaledVector(frame.tangent, isLook ? b : -b)
}

function evalKey(k: CameraKey, trainU: number, pos: Vector3, look: Vector3) {
  place(k.pos, trainU, false, pos)
  place(k.look, trainU, true, look)
}

/**
 * The outside camera's goal for the train at `trainU` and a viewport `aspect`, written into `out`. No allocation.
 * Tall screens (aspect < 1) push the camera back along its view line and widen the lens so the train still fits.
 */
export function outsideShot(trainU: number, aspect: number, out: CameraShot): CameraShot {
  let tight: boolean
  if (trainU >= TUNNEL_SHOT.from && trainU <= TUNNEL_SHOT.to) {
    evalKey(TUNNEL_SHOT, trainU, out.pos, out.look)
    out.fov = TUNNEL_SHOT.fov
    out.fog = 1
    out.wideX = FRAMING.wideX
    out.tallY = FRAMING.tallY
    out.cut = 1
    tight = true
  } else {
    const keys = CAMERA_KEYS
    let i = 0
    while (i < keys.length - 2 && trainU > keys[i + 1]!.u) i++
    const a = keys[i]!
    const b = keys[i + 1]!
    const t = smooth((trainU - a.u) / (b.u - a.u))
    evalKey(a, trainU, pa, la)
    evalKey(b, trainU, pb, lb)
    out.pos.lerpVectors(pa, pb, t)
    out.look.lerpVectors(la, lb, t)
    out.fov = a.fov + (b.fov - a.fov) * t
    out.fog = (a.fog ?? 1) + ((b.fog ?? 1) - (a.fog ?? 1)) * t
    const ax = a.wideX ?? FRAMING.wideX
    const ay = a.tallY ?? FRAMING.tallY
    out.wideX = ax + ((b.wideX ?? FRAMING.wideX) - ax) * t
    out.tallY = ay + ((b.tallY ?? FRAMING.tallY) - ay) * t
    out.cut = 0
    tight = (a.tight ?? false) && (b.tight ?? false)
  }
  if (aspect < 1 && !tight) fitTall(out, aspect)
  return out
}

/** Tall screens: push the camera back along its view line and widen the lens so the subject still fits. */
function fitTall(out: CameraShot, aspect: number) {
  const k = 1 + (1 / aspect - 1)
  out.pos.sub(out.look).multiplyScalar(k).add(out.look)
  out.fov = Math.min(out.fov * (1 + (1 - aspect) * 0.45), 70)
  // Thin the fog by the same factor so the subject keeps the same haze from further away.
  out.fog /= k
}

/**
 * Parked shots for the station pages (PROMPT.md §7 One canvas, §8): a calm establishing view of each stop, the
 * station, its platform and surroundings, with the train standing at the platform. The station buildings stand on the
 * train's left (negative right), so most views look across the train from the right, a little high, with the
 * buildings behind it. Held still: the train is parked, so nothing moves but the weather.
 */
export const parkedShots: Readonly<Record<string, CameraKey>> = {
  'nanu-oya': { u: 0, pos: { local: [20, 9, -26], at: 6 }, look: { local: [-3, 1, 4], at: 6 }, fov: 44 },
  pattipola: { u: 0.1472, pos: { local: [32, 14, -17] }, look: { local: [-2, 1, 2] }, fov: 44 },
  ella: { u: 0.5213, pos: { local: [26, 11, -30] }, look: { local: [-3, 1, 1] }, fov: 44 },
  demodara: { u: 0.6608, pos: { local: [30, 16, -26] }, look: { local: [-2, 0, 3] }, fov: 46 },
  badulla: { u: 1, pos: { local: [30, 9, -24] }, look: { local: [-3, 2.5, 2] }, fov: 44 },
}

/** The parked camera for a stop at `trainU` (or null if the stop has no parked shot), written into `out`. */
export function parkedShot(slug: string, trainU: number, aspect: number, out: CameraShot): CameraShot | null {
  const k = parkedShots[slug]
  if (!k) return null
  evalKey(k, trainU, out.pos, out.look)
  out.fov = k.fov
  out.fog = k.fog ?? 1
  out.wideX = k.wideX ?? FRAMING.wideX
  out.tallY = k.tallY ?? FRAMING.tallY
  out.cut = 2
  if (aspect < 1) fitTall(out, aspect)
  return out
}
