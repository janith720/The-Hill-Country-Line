import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import {
  createTrackFrame,
  demodaraClearance,
  frameAt,
  sampleAt,
  TRACK_LENGTH,
  TRACK_NODES,
  trackCurve,
  U_MAX,
  U_MIN,
} from './track'

describe('track curve', () => {
  it('has 36 nodes, is centripetal, with at least 4000 arc-length divisions', () => {
    expect(TRACK_NODES).toHaveLength(36)
    expect(trackCurve.curveType).toBe('centripetal')
    expect(trackCurve.arcLengthDivisions).toBeGreaterThanOrEqual(4000)
  })

  it('is about 1000 units long', () => {
    console.log(`track length: ${TRACK_LENGTH.toFixed(2)} units`)
    expect(TRACK_LENGTH).toBeGreaterThan(950)
    expect(TRACK_LENGTH).toBeLessThan(1050)
  })

  it('crosses beneath itself at Demodara with more than 5 units of clearance', () => {
    const c = demodaraClearance()
    console.log(`Demodara clearance: ${c.toFixed(3)} units`)
    expect(Number.isFinite(c)).toBe(true)
    expect(c).toBeGreaterThan(5)
    expect(c).toBeCloseTo(7.6, 0)
  })

  it('the lookup table matches the exact curve', () => {
    const p = new Vector3()
    const q = new Vector3()
    for (let i = 0; i <= 50; i++) {
      const u = i / 50
      sampleAt(u, p)
      trackCurve.getPointAt(u, q)
      expect(p.distanceTo(q)).toBeLessThan(0.05)
    }
  })

  it('extends 40 straight units beyond each end', () => {
    const p = new Vector3()
    const a = new Vector3()
    sampleAt(0, a)
    sampleAt(U_MIN, p)
    expect(p.distanceTo(a)).toBeCloseTo(40, 3)
    sampleAt(1, a)
    sampleAt(U_MAX, p)
    expect(p.distanceTo(a)).toBeCloseTo(40, 3)
    sampleAt(U_MAX + 1, p)
    expect(p.distanceTo(a)).toBeCloseTo(40, 3)
  })

  it('frames use a fixed up vector: right is horizontal, axes orthonormal', () => {
    const f = createTrackFrame()
    for (let i = 0; i <= 200; i++) {
      frameAt(i / 200, f)
      expect(Math.abs(f.right.y)).toBeLessThan(1e-6)
      expect(f.up.y).toBeGreaterThan(0.9)
      expect(Math.abs(f.tangent.dot(f.right))).toBeLessThan(1e-6)
      expect(Math.abs(f.tangent.dot(f.up))).toBeLessThan(1e-6)
      expect(f.tangent.length()).toBeCloseTo(1, 6)
    }
  })
})
