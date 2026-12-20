import { describe, expect, it } from 'vitest'
import { stationCoordinates } from '@/data/geo'
import { kandySpur, lineStations } from '@/data/line'
import {
  centroid,
  createProfileScale,
  elevationToY,
  mapStations,
  nearestByKm,
  profileStations,
  project,
  stationPoint,
  stepStation,
} from './mapGeo'

describe('map stations', () => {
  it('lists every §4 station once, with Kandy after Peradeniya Junction, each with coordinates', () => {
    expect(mapStations).toHaveLength(lineStations.length + 1)
    const ids = mapStations.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids[ids.indexOf('peradeniya-junction') + 1]).toBe(kandySpur.id)
    for (const id of ids) expect(stationCoordinates[id], id).toBeDefined()
    expect(mapStations.filter((s) => s.kind === 'stop').map((s) => s.slug)).toEqual([
      'nanu-oya',
      'pattipola',
      'ella',
      'demodara',
      'badulla',
    ])
    expect(mapStations.find((s) => s.id === 'hatton')?.kind).toBe('later')
    expect(mapStations.find((s) => s.id === 'kandy')?.km).toBeNull()
  })

  it('the profile has the main line in km order, without the spur', () => {
    expect(profileStations.some((s) => s.spur)).toBe(false)
    for (let i = 1; i < profileStations.length; i++) expect(profileStations[i]!.km).toBeGreaterThan(profileStations[i - 1]!.km)
  })
})

describe('projection', () => {
  const origin = { lat: 7, lon: 80.8 }

  it('puts the origin at 0 and north at -z', () => {
    expect(project(origin, origin)).toEqual({ x: 0, z: -0 })
    expect(project({ lat: 7.1, lon: 80.8 }, origin).z).toBeCloseTo(-11.0574, 3)
    expect(project({ lat: 7, lon: 80.9 }, origin).x).toBeCloseTo(11.132 * Math.cos((7 * Math.PI) / 180), 3)
  })

  it('keeps real distances to within 1% (Nanu Oya to Badulla, about 37 km apart)', () => {
    const a = stationCoordinates['nanu-oya']!
    const b = stationCoordinates.badulla!
    const pa = project(a, origin)
    const pb = project(b, origin)
    // Haversine distance for comparison.
    const R = 6371
    const rad = (d: number) => (d * Math.PI) / 180
    const h =
      Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2
    const great = 2 * R * Math.asin(Math.sqrt(h))
    expect(Math.hypot(pb.x - pa.x, pb.z - pa.z) / great).toBeCloseTo(1, 2)
  })

  it('centroid is the mean, and heights are exaggerated three times', () => {
    expect(centroid([{ lat: 6, lon: 80 }, { lat: 8, lon: 82 }])).toEqual({ lat: 7, lon: 81 })
    expect(elevationToY(1000)).toBe(3)
    expect(stationPoint({ id: 'pattipola', elevation: 1897.56 }).y).toBeCloseTo(5.69268, 4)
  })
})

describe('profile scales', () => {
  const sc = createProfileScale(1000, 400)

  it('maps 0 km and 0 m to the plot corner and the ends of the axes to its edges', () => {
    expect(sc.x(0)).toBe(sc.left)
    expect(sc.x(sc.kmMax)).toBeCloseTo(1000 - sc.right, 6)
    expect(sc.y(0)).toBe(400 - sc.bottom)
    expect(sc.y(sc.elevMax)).toBe(sc.top)
  })

  it('widens after Nanu Oya, monotonically, and inverts', () => {
    expect(sc.x(sc.breakKm)).toBeCloseTo(sc.left + sc.breakShare * (1000 - sc.left - sc.right), 6)
    let prev = -Infinity
    for (let k = 0; k <= sc.kmMax; k += 0.5) {
      expect(sc.x(k)).toBeGreaterThan(prev)
      prev = sc.x(k)
      expect(sc.kmAtX(sc.x(k))).toBeCloseTo(k, 6)
    }
    // A km after the break takes more room than one before it.
    expect(sc.x(250) - sc.x(249)).toBeGreaterThan(sc.x(100) - sc.x(99))
    expect(sc.kmAtX(-50)).toBe(0)
    expect(sc.kmAtX(5000)).toBe(sc.kmMax)
  })

  it('picks the nearest station and steps along the profile, clamped at the ends', () => {
    expect(nearestByKm(profileStations, 271.2).id).toBe('ella')
    expect(nearestByKm(profileStations, 0).id).toBe('colombo-fort')
    expect(stepStation(profileStations, 'nanu-oya', 1).id).toBe('perakumpura')
    expect(stepStation(profileStations, 'nanu-oya', -1).id).toBe('talawakelle')
    expect(stepStation(profileStations, 'badulla', 1).id).toBe('badulla')
    expect(stepStation(profileStations, 'colombo-fort', -3).id).toBe('colombo-fort')
  })
})
