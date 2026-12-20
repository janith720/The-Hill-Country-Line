import { describe, expect, it } from 'vitest'
import { DWELLS, PACING_POINTS, springStep, sToU, uToS, type SpringState } from './pacing'

describe('sToU', () => {
  it('never decreases (dense sampling)', () => {
    let prev = sToU(0)
    for (let i = 1; i <= 100_000; i++) {
      const u = sToU(i / 100_000)
      expect(u).toBeGreaterThanOrEqual(prev)
      prev = u
    }
  })

  it('passes through every pacing table point', () => {
    for (const [s, u] of PACING_POINTS) expect(sToU(s)).toBeCloseTo(u, 10)
  })

  it('holds still in each dwell window', () => {
    for (const w of DWELLS) {
      for (let k = 0; k <= 20; k++) expect(sToU(w.s0 + ((w.s1 - w.s0) * k) / 20)).toBeCloseTo(w.u, 10)
    }
  })

  it('clamps to 0..1', () => {
    expect(sToU(-1)).toBe(0)
    expect(sToU(2)).toBe(1)
    expect(sToU(Number.NaN)).toBe(0)
  })
})

describe('uToS', () => {
  it('returns the centre of each stop dwell window', () => {
    expect(uToS(0)).toBeCloseTo(0.03)
    expect(uToS(0.1472)).toBeCloseTo(0.18)
    expect(uToS(0.5213)).toBeCloseTo(0.445)
    expect(uToS(0.6608)).toBeCloseTo(0.65)
    expect(uToS(1)).toBeCloseTo(0.975)
  })

  it('inverts sToU between stops', () => {
    for (const u of [0.05, 0.2245, 0.3572, 0.6, 0.8215, 0.927]) expect(sToU(uToS(u))).toBeCloseTo(u, 6)
  })
})

describe('springStep', () => {
  it('settles on the target without overshoot', () => {
    const st: SpringState = { x: 0, v: 0 }
    let max = 0
    for (let i = 0; i < 600; i++) {
      springStep(st.x, st.v, 1, 6, 1 / 60, st)
      max = Math.max(max, st.x)
    }
    expect(st.x).toBeCloseTo(1, 4)
    expect(max).toBeLessThanOrEqual(1 + 1e-9)
  })

  it('writes into and returns the out object', () => {
    const out: SpringState = { x: 0, v: 0 }
    expect(springStep(0, 0, 1, 4, 0.1, out)).toBe(out)
  })
})
