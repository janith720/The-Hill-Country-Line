/**
 * Pure helpers and shared live values for the two models on /how-it-was-built (PROMPT.md §9): how far the Nine Arch
 * Bridge has assembled for a scroll position, and where the loop's train is for a slider value. No three.js and no
 * DOM, so they are unit-tested and the page can import them before the 3D code arrives.
 */

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * Scroll progress (0..1) of the bridge model: 0 while the figure's top is below 90% of the viewport, 1 once it has
 * risen to 15% (where the sticky figure pins on desktop), linear between.
 */
export function sectionProgress(top: number, viewport: number): number {
  return clamp01((viewport * 0.9 - top) / (viewport * 0.75))
}

export type AssemblyStages = { piers: number; arches: number; deck: number; train: number }

/** Each stage's window of the overall progress: piers, then arches, then deck, then the train across. */
export const ASSEMBLY_WINDOWS: Readonly<Record<keyof AssemblyStages, readonly [number, number]>> = {
  piers: [0, 0.3],
  arches: [0.25, 0.55],
  deck: [0.5, 0.75],
  train: [0.72, 1],
}

/** How far each part of the bridge has assembled (0..1, eased) at overall progress `p`. */
export function assemblyStages(p: number): AssemblyStages {
  const at = ([a, b]: readonly [number, number]) => ease(clamp01((p - a) / (b - a)))
  return {
    piers: at(ASSEMBLY_WINDOWS.piers),
    arches: at(ASSEMBLY_WINDOWS.arches),
    deck: at(ASSEMBLY_WINDOWS.deck),
    train: at(ASSEMBLY_WINDOWS.train),
  }
}

/**
 * The loop model's stretch of the ride curve: from track node 20 (above Demodara) to node 31 (below it), as ride u
 * (measured on src/lib/track.ts, checked by a unit test). The station is node 21; the tunnel beneath it is the ride's
 * Demodara tunnel (src/three/kit/terrain.ts TUNNELS).
 */
export const LOOP_U = [0.6327, 0.8647] as const
export const LOOP_STATION_U = 0.6608
export const LOOP_TUNNEL = [0.7995, 0.8415] as const
/** The model's train: a locomotive and two carriages, 19 units long (3 x 6 + 2 gaps of 0.5); half of it in ride u. */
export const LOOP_TRAIN_CARS = 3
export const LOOP_TRAIN_HALF_U = 9.5 / 1000.62

/** Where the slider puts the train, for the slider's spoken value. */
export function loopPlace(t: number): 'station' | 'circling' | 'tunnel' | 'out' {
  const u = loopTrainU(t, LOOP_U[0] + LOOP_TRAIN_HALF_U, LOOP_U[1] - LOOP_TRAIN_HALF_U)
  if (trainInTunnel(u, LOOP_TRAIN_HALF_U, LOOP_TUNNEL[0], LOOP_TUNNEL[1])) return 'tunnel'
  if (u > LOOP_TUNNEL[1]) return 'out'
  if (Math.abs(u - LOOP_STATION_U) < 0.02) return 'station'
  return 'circling'
}

/** Ride position of the loop model's train midpoint for slider value t (0..1), linear between `u0` and `u1`. */
export const loopTrainU = (t: number, u0: number, u1: number) => u0 + clamp01(t) * (u1 - u0)

/**
 * True while any part of a train (midpoint `u`, half length `halfU`, both in ride u) is inside the tunnel
 * [t0, t1]: the moment the hill turns transparent.
 */
export const trainInTunnel = (u: number, halfU: number, t0: number, t1: number) => u + halfU >= t0 && u - halfU <= t1

/** The values the 3D models read each frame and the page writes (slider, scroll), outside React state. */
export const builtLive = {
  /** Loop slider, 0..1. */
  loopT: 0,
  /** Bridge assembly progress from scroll, 0..1 (1 in calm mode or with reduced motion). */
  bridgeP: 0,
  /** Written by the loop model: the hill's eased opacity and whether the train is in the tunnel. */
  hillOpacity: 1,
  inTunnel: false,
  /** Written by the bridge model: the eased progress it shows. */
  bridgeShown: 0,
  /** Rendered frames of the mounted model, for tests. */
  frames: 0,
  /** Which model is mounted, if any. */
  mounted: null as null | 'loop' | 'bridge',
  /** Asks the mounted canvas for a frame (set by the canvas, cleared on unmount). */
  invalidate: null as null | (() => void),
}
