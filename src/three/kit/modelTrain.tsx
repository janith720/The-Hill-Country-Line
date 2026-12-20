'use client'

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3, type BufferGeometry } from 'three'
import { BOGIE_OFFSET, CAR_GAP, CAR_LENGTH, carriageGeometry, locoGeometry } from './train'

/**
 * A short train for the engineering models (the loop and the bridge): the ride's own loco and carriages from the kit,
 * placed by a `pose` function rather than the ride store. `pose(d, pos, tan)` writes the rail-head position and unit
 * tangent at `d` units from the train's midpoint (+ toward the front). Each car sits between its two bogie points with
 * the fixed world up, as on the ride. No allocation in the frame loop.
 */

const UP = new Vector3(0, 1, 0)
const pF = new Vector3()
const pR = new Vector3()
const tF = new Vector3()
const tR = new Vector3()
const mid = new Vector3()
const fwd = new Vector3()
const right = new Vector3()
const up = new Vector3()
const back = new Vector3()
const basis = new Matrix4()
const q = new Quaternion()
const SCALE = new Vector3(1, 1, 1)

export const modelTrainLength = (cars: number) => cars * CAR_LENGTH + (cars - 1) * CAR_GAP

export function ModelTrain({
  cars = 3,
  pose,
  scale = 1,
}: {
  cars?: number
  pose: (d: number, pos: Vector3, tan: Vector3) => void
  scale?: number
}) {
  const geo = useMemo(() => ({ car: carriageGeometry(), loco: locoGeometry() }), [])
  const mats = useMemo(
    () => ({
      body: new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05, flatShading: true }),
      windows: new MeshStandardMaterial({
        color: new Color('#2b2419'),
        emissive: new Color('#ffc778'),
        emissiveIntensity: 0.35,
        roughness: 0.4,
        flatShading: true,
      }),
    }),
    [],
  )
  useEffect(
    () => () => {
      for (const g of [geo.car.body, geo.car.windows, geo.loco.body, geo.loco.windows] as BufferGeometry[]) g.dispose()
      mats.body.dispose()
      mats.windows.dispose()
    },
    [geo, mats],
  )

  const group = useRef<Group>(null)
  const poseRef = useRef(pose)
  useEffect(() => {
    poseRef.current = pose
  }, [pose])

  useFrame(() => {
    const g = group.current
    if (!g) return
    const total = modelTrainLength(cars) * scale
    for (let i = 0; i < cars; i++) {
      const d = total / 2 - (CAR_LENGTH * scale) / 2 - i * (CAR_LENGTH + CAR_GAP) * scale
      poseRef.current(d + BOGIE_OFFSET * scale, pF, tF)
      poseRef.current(d - BOGIE_OFFSET * scale, pR, tR)
      mid.addVectors(pF, pR).multiplyScalar(0.5)
      fwd.subVectors(pF, pR)
      if (fwd.lengthSq() < 1e-10) fwd.copy(tF)
      fwd.normalize()
      right.crossVectors(fwd, UP)
      if (right.lengthSq() < 1e-10) right.set(1, 0, 0)
      right.normalize()
      up.crossVectors(right, fwd).normalize()
      back.copy(fwd).negate()
      basis.makeBasis(right, up, back)
      q.setFromRotationMatrix(basis)
      // Each car is two meshes (body, windows): children 2i and 2i + 1.
      for (let k = 0; k < 2; k++) {
        const m = g.children[i * 2 + k] as Mesh | undefined
        if (!m) continue
        m.matrix.compose(mid, q, SCALE.setScalar(scale))
        m.matrixWorldNeedsUpdate = true
      }
    }
  }, -1)

  return (
    <group ref={group}>
      {Array.from({ length: cars }, (_, i) => {
        const part = i === 0 ? geo.loco : geo.car
        return [
          <mesh key={`b${i}`} geometry={part.body} material={mats.body} matrixAutoUpdate={false} frustumCulled={false} />,
          <mesh key={`w${i}`} geometry={part.windows} material={mats.windows} matrixAutoUpdate={false} frustumCulled={false} />,
        ]
      })}
    </group>
  )
}
