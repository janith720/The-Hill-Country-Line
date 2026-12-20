import { describe, expect, it } from 'vitest'
import {
  altitudeAt,
  comingLaterStations,
  coolerThanSeaLevel,
  kandySpur,
  kmAt,
  nextStopAt,
  roundElevation,
  roundKm,
  stationAtU,
  stopStations,
  v1Stations,
} from './line'

// PROMPT.md §4, as written.
const TABLE: [string, number, number, boolean][] = [
  ['nanu-oya', 1613.1, 206.9, true],
  ['perakumpura', 1729.81, 211.0, false],
  ['ambewela', 1827.77, 222.96, false],
  ['pattipola', 1897.56, 226.78, true],
  ['ohiya', 1791.77, 231.4, false],
  ['idalgashinna', 1665.85, 240.28, false],
  ['haputale', 1479.57, 247.66, false],
  ['diyatalawa', 1331.4, 252.68, false],
  ['bandarawela', 1225.5, 258.72, false],
  ['kinigama', 1190.55, 261.0, false],
  ['heeloya', 1118.9, 264.84, false],
  ['kitalella', 1091.43, 269.83, false],
  ['ella', 1041.46, 271.03, true],
  ['demodara', 912.5, 278.14, true],
  ['uduwara', 876.95, 282.98, false],
  ['hali-ela', 732.71, 285.92, false],
  ['badulla', 652.43, 291.6, true],
]

describe('line data', () => {
  it('has every §4 station with elevation and km exactly as written', () => {
    expect(v1Stations.map((s) => s.id)).toEqual(TABLE.map((r) => r[0]))
    for (const [id, elev, km, stop] of TABLE) {
      const s = v1Stations.find((x) => x.id === id)!
      expect(s.elevation).toBe(elev)
      expect(s.km).toBe(km)
      expect(s.stop).toBe(stop)
    }
  })

  it('has the "coming later" stations and Kandy as a spur', () => {
    expect(comingLaterStations.map((s) => s.id)).toEqual([
      'colombo-fort',
      'rambukkana',
      'kadugannawa',
      'peradeniya-junction',
      'nawalapitiya',
      'hatton',
      'talawakelle',
    ])
    expect(kandySpur.elevation).toBe(488.41)
    expect(kandySpur.spur).toBe(true)
  })

  it('gives u in increasing order from 0 to 1', () => {
    expect(v1Stations[0]!.u).toBe(0)
    expect(v1Stations.at(-1)!.u).toBe(1)
    for (let i = 1; i < v1Stations.length; i++) expect(v1Stations[i]!.u).toBeGreaterThan(v1Stations[i - 1]!.u)
  })

  it('stops have Sinhala and Tamil names; pass stations have an English name', () => {
    expect(stopStations.map((s) => s.slug)).toEqual(['nanu-oya', 'pattipola', 'ella', 'demodara', 'badulla'])
    for (const s of stopStations) {
      expect(s.name.si).not.toBe('')
      expect(s.name.ta).toBeTruthy()
    }
    for (const s of v1Stations) expect(s.name.en).not.toBe('')
  })
})

describe('altitudeAt / kmAt', () => {
  it('match §4 at each station u', () => {
    for (const s of v1Stations) {
      expect(altitudeAt(s.u)).toBeCloseTo(s.elevation, 6)
      expect(kmAt(s.u)).toBeCloseTo(s.km, 6)
    }
  })

  it('the highest altitude over u in [0,1] is at Pattipola', () => {
    let best = -Infinity
    let bestU = -1
    for (let i = 0; i <= 10_000; i++) {
      const u = i / 10_000
      const a = altitudeAt(u)
      if (a > best) {
        best = a
        bestU = u
      }
    }
    expect(stationAtU(bestU)?.id).toBe('pattipola')
    expect(best).toBeCloseTo(1897.56, 6)
  })

  it('clamps outside 0..1', () => {
    expect(altitudeAt(-0.5)).toBeCloseTo(1613.1)
    expect(kmAt(1.5)).toBeCloseTo(291.6)
  })
})

describe('helpers', () => {
  it('nextStopAt', () => {
    expect(nextStopAt(0)?.slug).toBe('pattipola')
    expect(nextStopAt(0.3)?.slug).toBe('ella')
    expect(nextStopAt(0.6608)?.slug).toBe('badulla')
    expect(nextStopAt(1)).toBeNull()
  })

  it('stationAtU', () => {
    expect(stationAtU(0.5213)?.id).toBe('ella')
    expect(stationAtU(0.55)).toBeNull()
  })

  it('roundings and the cooling estimate', () => {
    expect(roundElevation(1897.56)).toBe(1898)
    expect(roundKm(291.6)).toBe(292)
    expect(coolerThanSeaLevel(1897.56)).toBe(12)
    expect(coolerThanSeaLevel(652.43)).toBe(4)
  })
})
