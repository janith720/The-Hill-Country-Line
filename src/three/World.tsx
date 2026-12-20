'use client'

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Vector3, type PerspectiveCamera } from 'three'
import { getRideSnapshot, ride } from '@/lib/rideStore'
import { sampleAt } from '@/lib/track'
import { CAMERA_KEYS, createShot, outsideShot } from './cameras'
import { createBirds } from './kit/birds'
import { KeepOut } from './kit/keepout'
import { createBridge } from './kit/bridge'
import { createLand } from './kit/land'
import { liveTheme } from './kit/liveTheme'
import { createStructures } from './kit/structures'
import { terrainHeight } from './kit/terrain'
import { createTunnels } from './kit/tunnels'
import { createVegetation } from './kit/vegetation'
import { createWeather } from './kit/weather'
import type { FrameCtx, WorldPart } from './kit/world'

/**
 * The low-poly world around the line (PROMPT.md §7): land, tunnels, the Nine Arch Bridge, stations and houses,
 * plants, birds and weather. Built once at mount (the height field is shared by everything placed on it), updated
 * in one frame callback after the camera and theme, and disposed on unmount.
 */

const ctx: FrameCtx = {
  t: 0,
  dt: 0,
  camera: null as unknown as PerspectiveCamera,
  trainU: 0,
  theme: liveTheme,
  night: 0,
  low: false,
  calm: false,
  snap: true,
}

/**
 * Keep trees and houses out of the authored shots' sightlines (PROMPT.md §6 Cameras: terrain and scenery never block
 * the train): along the line from each held camera to the train, wherever the line runs low over the ground, for
 * both wide and tall screens.
 */
function keepSightlinesClear(keep: KeepOut) {
  const shot = createShot()
  const mid = new Vector3()
  const keys = CAMERA_KEYS
  const us: number[] = []
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i]!
    if (k.chase) continue
    const next = keys[i + 1]
    const held = next && !next.chase && JSON.stringify(next.pos) === JSON.stringify(k.pos)
    const end = held ? next.u : k.u
    for (let u = k.u; u <= end + 1e-9; u += 0.004) us.push(u)
  }
  for (const aspect of [1.6, 0.46]) {
    for (const u of us) {
      outsideShot(u, aspect, shot)
      if (shot.cut !== 0) continue
      sampleAt(u, mid)
      const dx = mid.x - shot.pos.x
      const dz = mid.z - shot.pos.z
      const len = Math.hypot(dx, dz)
      for (let t = 0; t < len - 5; t += 3) {
        const k = t / len
        const x = shot.pos.x + dx * k
        const z = shot.pos.z + dz * k
        const y = shot.pos.y + (mid.y + 1 - shot.pos.y) * k
        if (y - terrainHeight(x, z) < 9) keep.add(x, z, t < 6 ? 5 : 3.2)
      }
    }
  }
}

export function World() {
  const parts = useMemo<WorldPart[]>(() => {
    const keepOut = new KeepOut()
    keepSightlinesClear(keepOut)
    const structures = createStructures(keepOut)
    return [createLand(), createTunnels(), createBridge(), structures, createVegetation(keepOut), createBirds(), createWeather()]
  }, [])

  useEffect(
    () => () => {
      for (const p of parts) p.dispose()
    },
    [parts],
  )

  useFrame((state, delta) => {
    const snap = getRideSnapshot()
    ctx.t = state.clock.elapsedTime
    ctx.dt = Math.min(delta, 0.05)
    ctx.camera = state.camera as PerspectiveCamera
    ctx.trainU = ride.trainU
    ctx.night = ride.nightMix
    ctx.low = snap.quality === 'low'
    ctx.calm = snap.calm
    ctx.snap = ride.snap
    for (const p of parts) p.update?.(ctx)
  }, -0.8)

  return (
    <>
      {parts.map((p, i) => (
        <primitive key={i} object={p.object} />
      ))}
    </>
  )
}
