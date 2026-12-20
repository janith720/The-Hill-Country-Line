import { describe, expect, it } from 'vitest'
import { THEME_KEYS } from '../themes'
import {
  clicksPerSecond,
  createMix,
  crossedHorn,
  HORN_U,
  jointsPerSecond,
  JOINTS_PER_UNIT,
  MAX_JOINTS_PER_SECOND,
  rumbleLevel,
  soundMix,
  STANDING_SPEED,
} from './mix'

describe('wheel clicks follow the real speed (PROMPT.md §10)', () => {
  it('is silent when standing', () => {
    expect(jointsPerSecond(0)).toBe(0)
    expect(jointsPerSecond(STANDING_SPEED * 0.9)).toBe(0)
    expect(jointsPerSecond(Number.NaN)).toBe(0)
  })

  it('is proportional to speed, in either direction', () => {
    expect(jointsPerSecond(10)).toBeCloseTo(10 * JOINTS_PER_UNIT)
    expect(jointsPerSecond(20)).toBeCloseTo(2 * jointsPerSecond(10))
    expect(jointsPerSecond(-10)).toBe(jointsPerSecond(10))
  })

  it('is capped, so a flick never buzzes', () => {
    expect(jointsPerSecond(1000)).toBe(MAX_JOINTS_PER_SECOND)
  })

  it('clicks in pairs: two per joint', () => {
    expect(clicksPerSecond(12)).toBeCloseTo(2 * jointsPerSecond(12))
  })
})

describe('the mix', () => {
  it('rumbles faintly when standing and grows with speed', () => {
    expect(rumbleLevel(0)).toBeGreaterThan(0)
    expect(rumbleLevel(0)).toBeLessThan(0.3)
    expect(rumbleLevel(20)).toBeGreaterThan(rumbleLevel(5))
    expect(rumbleLevel(500)).toBeCloseTo(1)
  })

  it('rains in the cloud section only, and is muffled in the tunnel', () => {
    const m = createMix()
    const cloud = THEME_KEYS.find((k) => k.id === 'cloud')!.u
    expect(soundMix(cloud, 0, 0, m).rain).toBeCloseTo(1)
    expect(soundMix(0.35, 0, 0, m).rain).toBe(0)
    const tunnel = THEME_KEYS.filter((k) => k.id === 'tunnel')
    const mid = (tunnel[0]!.u + tunnel[1]!.u) / 2
    const inside = soundMix(mid, 10, 0, m)
    expect(inside.tunnel).toBeCloseTo(1)
    expect(inside.wind).toBe(0)
    expect(inside.rumble).toBeGreaterThan(rumbleLevel(10))
  })

  it('has more wind on the ridges, crickets at dusk and at night', () => {
    const m = createMix()
    const ridge = soundMix(0.3, 0, 0, m).wind
    const mist = soundMix(0.02, 0, 0, m).wind
    expect(ridge).toBeGreaterThan(mist)
    expect(soundMix(0.02, 0, 0, m).crickets).toBe(0)
    expect(soundMix(0.02, 0, 1, m).crickets).toBe(1)
    expect(soundMix(1, 0, 0, m).crickets).toBe(1)
  })

  it('sounds the horn once, going forward past the bridge approach', () => {
    expect(crossedHorn(HORN_U - 0.001, HORN_U + 0.001)).toBe(true)
    expect(crossedHorn(HORN_U + 0.001, HORN_U - 0.001)).toBe(false)
    expect(crossedHorn(0.2, 0.3)).toBe(false)
  })
})
