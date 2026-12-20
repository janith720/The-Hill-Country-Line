/**
 * Scroll pacing (PROMPT.md §6): maps scroll progress s (0-1) to ride position u (0-1) with a monotone cubic
 * (Fritsch-Carlson) through the pacing table, so the train eases into and out of each stop and never goes backwards.
 */

/** (s, u) points from the pacing table. Consecutive points with equal u are dwell windows (stops). */
export const PACING_POINTS: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.06, 0],
  [0.16, 0.1472],
  [0.2, 0.1472],
  [0.26, 0.2],
  [0.42, 0.5213],
  [0.47, 0.5213],
  [0.6, 0.63],
  [0.63, 0.6608],
  [0.67, 0.6608],
  [0.84, 0.86],
  [0.95, 1],
  [1, 1],
]

const N = PACING_POINTS.length
const xs = new Float64Array(N)
const ys = new Float64Array(N)
const ms = new Float64Array(N) // tangents
{
  for (let i = 0; i < N; i++) {
    xs[i] = PACING_POINTS[i]![0]
    ys[i] = PACING_POINTS[i]![1]
  }
  const d = new Float64Array(N - 1)
  for (let i = 0; i < N - 1; i++) d[i] = (ys[i + 1]! - ys[i]!) / (xs[i + 1]! - xs[i]!)
  ms[0] = d[0]!
  ms[N - 1] = d[N - 2]!
  for (let i = 1; i < N - 1; i++) {
    const a = d[i - 1]!
    const b = d[i]!
    ms[i] = a * b <= 0 ? 0 : (a + b) / 2
  }
  // Fritsch-Carlson: flat segments get zero tangents; limit the rest so the curve stays monotone.
  for (let i = 0; i < N - 1; i++) {
    const di = d[i]!
    if (di === 0) {
      ms[i] = 0
      ms[i + 1] = 0
      continue
    }
    const alpha = ms[i]! / di
    const beta = ms[i + 1]! / di
    const h = alpha * alpha + beta * beta
    if (h > 9) {
      const tau = 3 / Math.sqrt(h)
      ms[i] = tau * alpha * di
      ms[i + 1] = tau * beta * di
    }
  }
}

/** Ride position u for scroll progress s. Monotone non-decreasing, 0 at s<=0 and 1 at s>=1. */
export function sToU(s: number): number {
  if (!(s > 0)) return 0
  if (s >= 1) return 1
  let i = 0
  while (i < N - 2 && s > xs[i + 1]!) i++
  const x0 = xs[i]!
  const h = xs[i + 1]! - x0
  const t = (s - x0) / h
  const t2 = t * t
  const t3 = t2 * t
  const y0 = ys[i]!
  const y1 = ys[i + 1]!
  if (y0 === y1) return y0
  const h10 = t3 - 2 * t2 + t
  const h01 = -2 * t3 + 3 * t2
  const h11 = t3 - t2
  // Hermite basis written as y0 + ..., so float rounding never dips below y0 or above y1 at segment ends.
  const u = y0 + (y1 - y0) * h01 + h * (ms[i]! * h10 + ms[i + 1]! * h11)
  return u < y0 ? y0 : u > y1 ? y1 : u
}

/** Dwell windows: s ranges where u holds still at a stop. */
export const DWELLS: readonly { u: number; s0: number; s1: number }[] = (() => {
  const out: { u: number; s0: number; s1: number }[] = []
  for (let i = 0; i < N - 1; i++) {
    if (ys[i] === ys[i + 1]) out.push({ u: ys[i]!, s0: xs[i]!, s1: xs[i + 1]! })
  }
  return out
})()

/**
 * Scroll progress s for ride position u, for deep links. At a stop's u this is the centre of its dwell window,
 * otherwise the first s that reaches u (by bisection on the monotone curve).
 */
export function uToS(u: number): number {
  for (const w of DWELLS) if (Math.abs(w.u - u) < 1e-6) return (w.s0 + w.s1) / 2
  if (u <= 0) return 0
  if (u >= 1) return 1
  let lo = 0
  let hi = 1
  for (let k = 0; k < 50; k++) {
    const mid = (lo + hi) / 2
    if (sToU(mid) < u) lo = mid
    else hi = mid
  }
  return hi
}

export type SpringState = { x: number; v: number }

/**
 * One step of a critically damped spring toward `target` (exact closed form, stable for any dt).
 * `omega` is the natural frequency in rad/s; higher is snappier. Writes into `out` and returns it. No allocation.
 */
export function springStep(
  x: number,
  v: number,
  target: number,
  omega: number,
  dt: number,
  out: SpringState,
): SpringState {
  const delta = x - target
  const e = Math.exp(-omega * dt)
  const temp = (v + omega * delta) * dt
  out.x = target + (delta + temp) * e
  out.v = (v - omega * temp) * e
  return out
}
