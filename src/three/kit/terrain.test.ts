import { describe, expect, it } from 'vitest'
import { createTrackFrame, frameAt, TRACK_LENGTH, TRACK_U, U_MAX, U_MIN } from '@/lib/track'
import { PORTAL_CUT } from './land'
import { BRIDGE, terrainHeight, TUNNELS } from './terrain'

const f = createTrackFrame()
const at = (u: number, side: number) => {
  frameAt(u, f)
  return terrainHeight(f.position.x + f.right.x * side, f.position.z + f.right.z * side)
}

describe('land', () => {
  it('never rises through the ballast on open track', () => {
    let worst = -Infinity
    // The land is cut away just outside each portal too (PORTAL_CUT.z0), so skip that sliver.
    const mouth = (-PORTAL_CUT.z0 + 0.05) / TRACK_LENGTH
    const nearTunnel = (u: number) => TUNNELS.some((t) => u > t.u0 - mouth && u < t.u1 + mouth)
    for (let u = U_MIN; u <= U_MAX; u += 0.0005) {
      if (nearTunnel(u) || (u > BRIDGE.u0 - 0.003 && u < BRIDGE.u1 + 0.003)) continue
      for (const side of [-1.1, 0, 1.1]) {
        const h = at(u, side) - f.position.y
        worst = Math.max(worst, h)
      }
    }
    // Ballast top is 0.17 below the rail head.
    expect(worst).toBeLessThan(-0.2)
  })

  it('covers the line inside both tunnels, above the brick tube', () => {
    for (const t of TUNNELS) {
      // The first few units of each mouth are cut out of the land (PORTAL_CUT) and show the tube itself.
      const ramp = (PORTAL_CUT.z1 + 1.5) / TRACK_LENGTH
      for (let u = t.u0 + ramp; u <= t.u1 - ramp; u += 0.001) {
        frameAt(u, f)
        const y = f.position.y
        // The tube's crown is 3.2 above the rail head.
        expect(at(u, 0) - y).toBeGreaterThan(3.4)
      }
    }
  })

  it('opens a ravine about 8-10 units below the bridge deck', () => {
    const h = at(TRACK_U.bridgeMid, 0) - f.position.y
    expect(h).toBeLessThan(-8)
    expect(h).toBeGreaterThan(-12)
  })

  it('keeps the station bed at Demodara level over the lower tunnel', () => {
    const h = at(TRACK_U.demodara, 0) - f.position.y
    expect(h).toBeLessThan(-0.3)
    expect(h).toBeGreaterThan(-0.8)
    // And the lower line passes beneath it, covered.
    expect(at(TRACK_U.under, 0) - f.position.y).toBeGreaterThan(5)
  })
})
