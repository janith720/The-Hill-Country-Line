import { CatmullRomCurve3, Vector3 } from 'three'

/**
 * The ride's track: one centripetal Catmull-Rom curve through the 36 nodes of PROMPT.md §6, kept exactly as given.
 * y is up, north is -z. Ride position u (0-1) is arc length along the main curve only; u < 0 and u > 1 run
 * onto straight 40-unit extensions at each end so the train never hangs off the rails at a terminus.
 *
 * Scene coordinates are a stylised compression of the real route. Never derive real height or distance from them.
 */

// prettier-ignore
export const TRACK_NODES: readonly (readonly [number, number, number])[] = [
  [0, 38.5, 0],      //  0 nanu-oya
  [45, 42, 16],      //  1
  [82, 47.1, 48],    //  2 ambewela
  [100, 49.9, 94],   //  3 pattipola
  [104, 49.9, 118],  //  4 tunnel-in
  [110, 49.2, 142],  //  5 tunnel-out
  [124, 45.7, 166],  //  6 ohiya
  [152, 43, 186],    //  7
  [184, 40.6, 200],  //  8 idalgashinna
  [214, 37, 206],    //  9
  [244, 33.2, 196],  // 10 haputale
  [268, 29.5, 172],  // 11
  [284, 27.3, 146],  // 12 diyatalawa
  [306, 23, 118],    // 13 bandarawela
  [332, 19.5, 100],  // 14
  [362, 15.7, 92],   // 15 ella
  [392, 14.6, 90],   // 16
  [418, 13.7, 84],   // 17 bridge-in
  [432, 13.2, 77],   // 18 bridge-mid
  [443, 12.7, 66],   // 19 bridge-out
  [450, 11.7, 44],   // 20
  [452, 10.5, 16],   // 21 demodara
  [452, 9.8, -8],    // 22 loop start
  [459, 8.8, -25],   // 23
  [476, 7.7, -32],   // 24
  [493, 6.7, -25],   // 25
  [500, 5.6, -8],    // 26
  [493, 4.6, 9],     // 27
  [476, 3.5, 16],    // 28
  [452, 2.9, 16],    // 29 under
  [432, 2.6, 15],    // 30 tunnel exit
  [412, 2.2, 4],     // 31
  [404, 1.8, -22],   // 32
  [410, 1.2, -56],   // 33 hali-ela
  [424, 0.6, -90],   // 34
  [428, 0.1, -126],  // 35 badulla
]

/** Arc-length positions of named places on the curve (PROMPT.md §6). */
export const TRACK_U = {
  nanuOya: 0,
  ambewela: 0.0975,
  pattipola: 0.1472,
  tunnelIn: 0.1715,
  tunnelOut: 0.1963,
  ohiya: 0.2245,
  idalgashinna: 0.2942,
  haputale: 0.3572,
  diyatalawa: 0.4222,
  bandarawela: 0.458,
  ella: 0.5213,
  bridgeIn: 0.5782,
  bridgeMid: 0.5938,
  bridgeOut: 0.6095,
  demodara: 0.6608,
  under: 0.8215,
  tunnelExit: 0.8415,
  haliEla: 0.927,
  badulla: 1,
} as const

export const ARC_LENGTH_DIVISIONS = 4096
export const EXTENSION_LENGTH = 40
export const LUT_SIZE = 4096

export const trackCurve = new CatmullRomCurve3(
  TRACK_NODES.map(([x, y, z]) => new Vector3(x, y, z)),
  false,
  'centripetal',
)
trackCurve.arcLengthDivisions = ARC_LENGTH_DIVISIONS
trackCurve.updateArcLengths()

/** Length of the main curve (u 0..1) in scene units. */
export const TRACK_LENGTH = trackCurve.getLength()

/** u range including the end extensions. */
export const U_MIN = -EXTENSION_LENGTH / TRACK_LENGTH
export const U_MAX = 1 + EXTENSION_LENGTH / TRACK_LENGTH

// Lookup table: LUT_SIZE samples, evenly spaced in arc length, of position and unit tangent.
const lutPos = new Float32Array(LUT_SIZE * 3)
const lutTan = new Float32Array(LUT_SIZE * 3)
{
  const p = new Vector3()
  const t = new Vector3()
  for (let i = 0; i < LUT_SIZE; i++) {
    const u = i / (LUT_SIZE - 1)
    trackCurve.getPointAt(u, p)
    trackCurve.getTangentAt(u, t).normalize()
    lutPos[i * 3] = p.x
    lutPos[i * 3 + 1] = p.y
    lutPos[i * 3 + 2] = p.z
    lutTan[i * 3] = t.x
    lutTan[i * 3 + 1] = t.y
    lutTan[i * 3 + 2] = t.z
  }
}

const startPos = new Vector3(lutPos[0], lutPos[1], lutPos[2])
const startTan = new Vector3(lutTan[0], lutTan[1], lutTan[2])
const last = (LUT_SIZE - 1) * 3
const endPos = new Vector3(lutPos[last], lutPos[last + 1], lutPos[last + 2])
const endTan = new Vector3(lutTan[last], lutTan[last + 1], lutTan[last + 2])

/** The straight extensions, as separate segments, for drawing rails beyond each terminus. */
export const trackExtensions = {
  start: {
    from: startPos.clone().addScaledVector(startTan, -EXTENSION_LENGTH),
    to: startPos.clone(),
  },
  end: {
    from: endPos.clone(),
    to: endPos.clone().addScaledVector(endTan, EXTENSION_LENGTH),
  },
} as const

/**
 * Position and unit tangent at ride position u, written into outPos / outTan. No allocation.
 * u outside 0..1 runs along the straight extensions (clamped to their 40-unit length).
 */
export function sampleAt(u: number, outPos: Vector3, outTan?: Vector3): Vector3 {
  if (u <= 0) {
    const d = Math.min(-u * TRACK_LENGTH, EXTENSION_LENGTH)
    outPos.copy(startPos).addScaledVector(startTan, -d)
    if (outTan) outTan.copy(startTan)
    return outPos
  }
  if (u >= 1) {
    const d = Math.min((u - 1) * TRACK_LENGTH, EXTENSION_LENGTH)
    outPos.copy(endPos).addScaledVector(endTan, d)
    if (outTan) outTan.copy(endTan)
    return outPos
  }
  const f = u * (LUT_SIZE - 1)
  const i = Math.min(Math.floor(f), LUT_SIZE - 2)
  const t = f - i
  const a = i * 3
  const b = a + 3
  outPos.set(
    lutPos[a]! + (lutPos[b]! - lutPos[a]!) * t,
    lutPos[a + 1]! + (lutPos[b + 1]! - lutPos[a + 1]!) * t,
    lutPos[a + 2]! + (lutPos[b + 2]! - lutPos[a + 2]!) * t,
  )
  if (outTan) {
    outTan
      .set(
        lutTan[a]! + (lutTan[b]! - lutTan[a]!) * t,
        lutTan[a + 1]! + (lutTan[b + 1]! - lutTan[a + 1]!) * t,
        lutTan[a + 2]! + (lutTan[b + 2]! - lutTan[a + 2]!) * t,
      )
      .normalize()
  }
  return outPos
}

export type TrackFrame = {
  position: Vector3
  /** Unit tangent, direction of travel. */
  tangent: Vector3
  /** Unit vector to the right of travel, horizontal. */
  right: Vector3
  /** Unit up, perpendicular to tangent and right. */
  up: Vector3
}

export function createTrackFrame(): TrackFrame {
  return { position: new Vector3(), tangent: new Vector3(), right: new Vector3(), up: new Vector3() }
}

const WORLD_UP = new Vector3(0, 1, 0)
const sharedFrame = createTrackFrame()

/**
 * A track frame at u built from the fixed world up vector (never Frenet frames, which roll the train over).
 * Writes into `out` (default: a shared module-level frame, overwritten on each call). No allocation.
 */
export function frameAt(u: number, out: TrackFrame = sharedFrame): TrackFrame {
  sampleAt(u, out.position, out.tangent)
  out.right.crossVectors(out.tangent, WORLD_UP)
  if (out.right.lengthSq() < 1e-10) out.right.set(1, 0, 0)
  out.right.normalize()
  out.up.crossVectors(out.right, out.tangent).normalize()
  return out
}

const tmpLower = new Vector3()
const tmpUpper = new Vector3()

/**
 * Vertical clearance at the Demodara crossing: for lower-track position uLower, the smallest height of any part of
 * the upper track (u in `upperRange`) that lies within `radius` units horizontally, above the lower rail.
 * Returns Infinity if no upper track is overhead.
 */
export function verticalClearanceAt(
  uLower: number,
  upperRange: readonly [number, number] = [0.6, 0.72],
  radius = 1,
): number {
  sampleAt(uLower, tmpLower)
  let min = Infinity
  const steps = 2000
  const r2 = radius * radius
  for (let k = 0; k <= steps; k++) {
    const u = upperRange[0] + ((upperRange[1] - upperRange[0]) * k) / steps
    sampleAt(u, tmpUpper)
    const dx = tmpUpper.x - tmpLower.x
    const dz = tmpUpper.z - tmpLower.z
    if (dx * dx + dz * dz <= r2) {
      const dy = tmpUpper.y - tmpLower.y
      if (dy < min) min = dy
    }
  }
  return min
}

/** Minimum clearance where the track passes beneath Demodara (lower track scanned around u ≈ 0.8215). */
export function demodaraClearance(lowerRange: readonly [number, number] = [0.79, 0.86]): number {
  let min = Infinity
  const steps = 400
  for (let k = 0; k <= steps; k++) {
    const u = lowerRange[0] + ((lowerRange[1] - lowerRange[0]) * k) / steps
    const c = verticalClearanceAt(u)
    if (c < min) min = c
  }
  return min
}
