import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { TUNNELS } from '@/three/kit/terrain'
import {
  ASSEMBLY_WINDOWS,
  assemblyStages,
  LOOP_STATION_U,
  LOOP_TUNNEL,
  LOOP_U,
  loopPlace,
  loopTrainU,
  sectionProgress,
  trainInTunnel,
} from './builtModels'
import { sampleAt, TRACK_NODES, TRACK_U } from './track'

describe('bridge assembly', () => {
  it('scroll progress runs 0..1 as the figure rises through the screen', () => {
    expect(sectionProgress(1200, 900)).toBe(0)
    expect(sectionProgress(900 * 0.9, 900)).toBe(0)
    expect(sectionProgress(900 * 0.525, 900)).toBeCloseTo(0.5, 6)
    expect(sectionProgress(900 * 0.15, 900)).toBeCloseTo(1, 6)
    expect(sectionProgress(-3000, 900)).toBe(1)
  })

  it('stages run in order, piers then arches then deck then train', () => {
    expect(assemblyStages(0)).toEqual({ piers: 0, arches: 0, deck: 0, train: 0 })
    expect(assemblyStages(1)).toEqual({ piers: 1, arches: 1, deck: 1, train: 1 })
    const mid = assemblyStages(0.4)
    expect(mid.piers).toBe(1)
    expect(mid.arches).toBeGreaterThan(0)
    expect(mid.arches).toBeLessThan(1)
    expect(mid.deck).toBe(0)
    expect(mid.train).toBe(0)
    const late = assemblyStages(0.8)
    expect(late.deck).toBe(1)
    expect(late.train).toBeGreaterThan(0)
    expect(ASSEMBLY_WINDOWS.piers[0]).toBeLessThan(ASSEMBLY_WINDOWS.arches[0])
    expect(ASSEMBLY_WINDOWS.arches[0]).toBeLessThan(ASSEMBLY_WINDOWS.deck[0])
    expect(ASSEMBLY_WINDOWS.deck[0]).toBeLessThan(ASSEMBLY_WINDOWS.train[0])
    // Monotonic in p.
    let prev = assemblyStages(0)
    for (let p = 0.01; p <= 1; p += 0.01) {
      const s = assemblyStages(p)
      for (const k of ['piers', 'arches', 'deck', 'train'] as const) expect(s[k]).toBeGreaterThanOrEqual(prev[k])
      prev = s
    }
  })
})

describe('the loop model', () => {
  it('uses the real curve from node 20 to node 31, the station at node 21 and the ride tunnel', () => {
    const p = new Vector3()
    const near = (u: number, n: number) => {
      sampleAt(u, p)
      const [x, y, z] = TRACK_NODES[n]!
      return Math.hypot(p.x - x, p.y - y, p.z - z)
    }
    expect(near(LOOP_U[0], 20)).toBeLessThan(0.1)
    expect(near(LOOP_U[1], 31)).toBeLessThan(0.1)
    expect(LOOP_STATION_U).toBe(TRACK_U.demodara)
    const demodara = TUNNELS.find((t) => t.id === 'demodara')!
    expect(LOOP_TUNNEL).toEqual([demodara.u0, demodara.u1])
  })

  it('maps the slider linearly and knows when the train is in the tunnel', () => {
    expect(loopTrainU(0, 0.2, 0.4)).toBe(0.2)
    expect(loopTrainU(1, 0.2, 0.4)).toBeCloseTo(0.4, 10)
    expect(loopTrainU(2, 0.2, 0.4)).toBeCloseTo(0.4, 10)
    expect(trainInTunnel(0.5, 0.01, 0.505, 0.6)).toBe(true)
    expect(trainInTunnel(0.49, 0.01, 0.505, 0.6)).toBe(false)
    expect(trainInTunnel(0.62, 0.01, 0.505, 0.6)).toBe(false)
    expect(loopPlace(0)).toBe('station')
    expect(loopPlace(0.4)).toBe('circling')
    expect(loopPlace(0.84)).toBe('tunnel')
    expect(loopPlace(1)).toBe('out')
  })
})
