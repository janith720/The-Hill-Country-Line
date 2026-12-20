'use client'

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import {
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  SpotLight,
  Vector3,
} from 'three'
import { getRideServerSnapshot, getRideSnapshot, ride, subscribeRide } from '@/lib/rideStore'
import { sampleAt, TRACK_LENGTH } from '@/lib/track'
import { box, merge, prism } from './geom'
import { liveTheme } from './liveTheme'

/**
 * The train (PROMPT.md §7): a low-poly diesel locomotive and five carriages, deep blue with a cream band, no logos or
 * wording. About 3 m to the unit, so a car is 6 units long. Each car has two bogies placed on the curve separately
 * (by arc length); the body sits at their midpoint, oriented along front - rear with the fixed world up.
 * The train's midpoint is at ride.trainU. Car-local axes: x right, y up, -z forward; rail head at y = 0.
 */

export const CAR_LENGTH = 6
export const CAR_GAP = 0.5
export const CAR_COUNT = 6 // loco + 5 carriages
export const BOGIE_OFFSET = 2.1 // bogie centre from car centre
const GAUGE_HALF = 0.28
export const TRAIN_LENGTH = CAR_COUNT * CAR_LENGTH + (CAR_COUNT - 1) * CAR_GAP

/** Distance (units, + toward the front) from the train midpoint to the centre of car i (0 = loco). */
export const carOffset = (i: number) => TRAIN_LENGTH / 2 - CAR_LENGTH / 2 - i * (CAR_LENGTH + CAR_GAP)

const BLUE = '#1f3a6b'
const CREAM = '#f3ead6'
const DARK = '#23262a'
const ROOF = '#5d646b'

/** World matrices of each car body this frame (car 0 is the loco). Read by the camera rig. Written in place. */
export const trainPose = {
  cars: Array.from({ length: CAR_COUNT }, () => new Matrix4()),
  /** Car index that hides its own windows (the one the camera is inside), or -1. */
  hideWindowsOf: -1,
}

export function carriageGeometry() {
  const profile = [
    [-0.5, 0.36],
    [0.5, 0.36],
    [0.5, 1.28],
    [0.43, 1.45],
    [0.22, 1.55],
    [-0.22, 1.55],
    [-0.43, 1.45],
    [-0.5, 1.28],
  ] as const
  const L = CAR_LENGTH - 0.2
  const body = merge([
    prism(profile, L, BLUE),
    box(1.02, 0.36, L + 0.02, 0, 1.0, 0, CREAM),
    box(0.5, 0.06, L - 0.2, 0, 1.57, 0, ROOF),
    box(0.86, 0.16, L - 0.6, 0, 0.3, 0, DARK),
    box(0.56, 0.95, 0.3, 0, 0.9, -L / 2 - 0.1, DARK),
    box(0.56, 0.95, 0.3, 0, 0.9, L / 2 + 0.1, DARK),
  ])
  const wins: BufferGeometry[] = []
  const n = 7
  for (let k = 0; k < n; k++) {
    const z = -L / 2 + 0.75 + (k * (L - 1.5)) / (n - 1)
    wins.push(box(1.05, 0.24, 0.42, 0, 1.0, z, '#ffffff'))
  }
  return { body, windows: merge(wins) }
}

export function locoGeometry() {
  const body = merge([
    box(0.95, 0.26, 5.9, 0, 0.48, 0, DARK), // frame
    box(0.78, 0.85, 4.0, 0, 1.03, 0.8, BLUE), // long hood
    box(1.0, 1.05, 1.4, 0, 1.13, -1.9, BLUE), // cab
    box(0.78, 0.6, 0.36, 0, 0.9, -2.78, BLUE), // short nose
    box(0.8, 0.14, 4.02, 0, 1.05, 0.8, CREAM),
    box(1.02, 0.14, 1.42, 0, 1.05, -1.9, CREAM),
    box(0.8, 0.14, 0.38, 0, 1.05, -2.78, CREAM),
    box(1.06, 0.07, 1.5, 0, 1.69, -1.9, ROOF),
    box(0.6, 0.05, 3.9, 0, 1.47, 0.8, ROOF),
    box(0.22, 0.14, 0.34, 0, 1.54, 1.2, DARK), // exhaust stack
    box(0.98, 0.26, 0.14, 0, 0.42, -3.0, DARK), // pilot
    box(0.98, 0.26, 0.14, 0, 0.42, 3.0, DARK),
  ])
  const windows = merge([
    box(1.04, 0.3, 0.55, 0, 1.36, -1.95, '#ffffff'), // cab side windows
    box(0.82, 0.3, 0.04, 0, 1.36, -2.61, '#ffffff'), // windscreen
    box(0.2, 0.14, 0.05, 0, 0.95, -2.97, '#ffffff'), // headlamp
  ])
  return { body, windows }
}

export function bogieGeometry() {
  return merge([
    box(0.8, 0.16, 1.8, 0, 0.3, 0, DARK),
    box(0.07, 0.3, 0.3, -GAUGE_HALF, 0.15, -0.55, '#3a3d40'),
    box(0.07, 0.3, 0.3, GAUGE_HALF, 0.15, -0.55, '#3a3d40'),
    box(0.07, 0.3, 0.3, -GAUGE_HALF, 0.15, 0.55, '#3a3d40'),
    box(0.07, 0.3, 0.3, GAUGE_HALF, 0.15, 0.55, '#3a3d40'),
  ])
}
/** Car (index) the Window and Doorway views sit in, and their car-local camera placements. */
export const CABIN = {
  window: { car: 2, pos: [-0.22, 1.06, 0.1] as const, look: [3, 0.92, -0.9] as const, fov: 55 },
  doorway: { car: 3, pos: [0.22, 1.02, -2.3] as const, look: [3, 0.8, -4.6] as const, fov: 62 },
}

const WALL = '#d6ccb4'
const WOOD = '#4a3424'
const FLOOR = '#3b3530'

/** Inside the carriage, round the big right-hand window (car-local). The opening is z -0.55..0.55, y 0.82..1.3. */
function windowCabinGeometry() {
  return merge([
    box(0.04, 0.46, 3.0, 0.46, 0.59, 0, WALL),
    box(0.04, 0.3, 3.0, 0.46, 1.45, 0, WALL),
    box(0.04, 0.48, 0.95, 0.46, 1.06, -1.025, WALL),
    box(0.04, 0.48, 0.95, 0.46, 1.06, 1.025, WALL),
    box(0.16, 0.04, 1.2, 0.4, 0.81, 0, WOOD), // sill
    box(0.05, 0.05, 1.2, 0.45, 1.31, 0, WOOD),
    box(0.05, 0.54, 0.05, 0.45, 1.06, -0.565, WOOD),
    box(0.05, 0.54, 0.05, 0.45, 1.06, 0.565, WOOD),
    box(0.04, 1.2, 3.0, -0.46, 0.95, 0, WALL),
    box(0.96, 0.04, 3.0, 0, 1.52, 0, '#efe7d3'),
    box(0.96, 0.04, 3.0, 0, 0.38, 0, FLOOR),
    box(0.4, 0.1, 0.5, 0.2, 0.6, 0.75, '#7a2f2a'), // seat
    box(0.4, 0.1, 0.5, 0.2, 0.6, -0.75, '#7a2f2a'),
  ])
}

/** The open door at the front-right of a carriage (car-local): opening z -2.82..-2.18, y 0.4..1.48. */
function doorCabinGeometry() {
  return merge([
    box(0.07, 1.16, 0.08, 0.48, 0.94, -2.86, WOOD),
    box(0.07, 1.16, 0.08, 0.48, 0.94, -2.14, WOOD),
    box(0.08, 0.08, 0.8, 0.48, 1.52, -2.5, WOOD),
    box(0.04, 0.2, 0.8, 0.47, 1.66, -2.5, WALL),
    box(0.3, 0.05, 0.72, 0.4, 0.36, -2.5, '#555'), // step
    box(0.04, 1.3, 1.9, 0.47, 0.95, -1.15, WALL),
    box(0.9, 1.3, 0.04, -0.05, 0.95, -2.92, WALL),
    box(0.96, 0.04, 1.9, 0, 1.55, -2.0, '#efe7d3'),
    box(0.96, 0.04, 1.9, 0, 0.36, -2.0, FLOOR),
    box(0.03, 0.5, 0.03, 0.42, 1.05, -2.2, '#b8a46a'), // grab rail
  ])
}

// Preallocated scratch for the frame loop (no allocation inside useFrame).
const UP = new Vector3(0, 1, 0)
const Z_AXIS = new Vector3(0, 0, 1)
const ONE = new Vector3(1, 1, 1)
const ZERO = new Vector3(0, 0, 0)
const pF = new Vector3()
const pR = new Vector3()
const tF = new Vector3()
const tR = new Vector3()
const mid = new Vector3()
const fwd = new Vector3()
const right = new Vector3()
const up = new Vector3()
const back = new Vector3()
const basisM = new Matrix4()
const qBody = new Quaternion()
const qRoll = new Quaternion()
const mBogie = new Matrix4()
const mHidden = new Matrix4().compose(ZERO, new Quaternion(), new Vector3(0, 0, 0))

function orient(out: Quaternion, forward: Vector3) {
  right.crossVectors(forward, UP)
  if (right.lengthSq() < 1e-10) right.set(1, 0, 0)
  right.normalize()
  up.crossVectors(right, forward).normalize()
  back.copy(forward).negate()
  basisM.makeBasis(right, up, back)
  return out.setFromRotationMatrix(basisM)
}

export function Train() {
  const geo = useMemo(
    () => ({
      car: carriageGeometry(),
      loco: locoGeometry(),
      bogie: bogieGeometry(),
      windowCabin: windowCabinGeometry(),
      doorCabin: doorCabinGeometry(),
    }),
    [],
  )
  const { view } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)
  const windowCabin = useRef<Mesh>(null)
  const doorCabin = useRef<Mesh>(null)
  const mats = useMemo(
    () => ({
      body: new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05, flatShading: true }),
      windows: new MeshStandardMaterial({
        color: new Color('#2b2419'),
        emissive: new Color('#ffc778'),
        emissiveIntensity: 0.3,
        roughness: 0.4,
        flatShading: true,
      }),
    }),
    [],
  )

  const matsRef = useRef(mats)
  const carBodies = useRef<InstancedMesh>(null)
  const carWindows = useRef<InstancedMesh>(null)
  const bogies = useRef<InstancedMesh>(null)
  const locoBody = useRef<Mesh>(null)
  const locoWindows = useRef<Mesh>(null)
  const lampRig = useRef<Group>(null)
  const lamp = useRef<SpotLight>(null)
  const lampTarget = useMemo(() => new Object3D(), [])

  useEffect(
    () => () => {
      for (const g of [
        geo.car.body,
        geo.car.windows,
        geo.loco.body,
        geo.loco.windows,
        geo.bogie,
        geo.windowCabin,
        geo.doorCabin,
      ])
        g.dispose()
      mats.body.dispose()
      mats.windows.dispose()
    },
    [geo, mats],
  )

  useEffect(() => {
    if (lamp.current) lamp.current.target = lampTarget
  }, [lampTarget])

  useFrame((state) => {
    const cb = carBodies.current
    const cw = carWindows.current
    const bg = bogies.current
    const lb = locoBody.current
    const lw = locoWindows.current
    const rig = lampRig.current
    if (!cb || !cw || !bg || !lb || !lw || !rig) return
    const calm = getRideSnapshot().calm
    const speed = ride.speed
    const t = state.clock.elapsedTime

    for (let i = 0; i < CAR_COUNT; i++) {
      const d = carOffset(i)
      const uF = ride.trainU + (d + BOGIE_OFFSET) / TRACK_LENGTH
      const uR = ride.trainU + (d - BOGIE_OFFSET) / TRACK_LENGTH
      sampleAt(uF, pF, tF)
      sampleAt(uR, pR, tR)
      mid.addVectors(pF, pR).multiplyScalar(0.5)
      fwd.subVectors(pF, pR)
      if (fwd.lengthSq() < 1e-10) fwd.copy(tF)
      fwd.normalize()
      orient(qBody, fwd)

      if (!calm) {
        // Lean out of the bend with lateral acceleration (speed^2 * curvature), plus a small speed-scaled rock.
        const curvature = (tR.z * tF.x - tR.x * tF.z) / (2 * BOGIE_OFFSET)
        const lateral = speed * speed * curvature
        const lean = Math.max(-0.035, Math.min(0.035, lateral * 0.0006))
        const rock = 0.008 * Math.min(Math.abs(speed) / 25, 1) * Math.sin(t * 2.3 + i * 1.7)
        qRoll.setFromAxisAngle(Z_AXIS, lean + rock)
        qBody.multiply(qRoll)
      }
      const m = trainPose.cars[i]!
      m.compose(mid, qBody, ONE)

      if (i === 0) {
        lb.matrix.copy(m)
        lw.matrix.copy(m)
        lb.matrixWorldNeedsUpdate = true
        lw.matrixWorldNeedsUpdate = true
        rig.matrix.copy(m)
        rig.matrixWorldNeedsUpdate = true
      } else {
        cb.setMatrixAt(i - 1, m)
        cw.setMatrixAt(i - 1, trainPose.hideWindowsOf === i ? mHidden : m)
      }

      // Bogies follow the rails at their own tangent.
      orient(qRoll, tF)
      mBogie.compose(pF, qRoll, ONE)
      bg.setMatrixAt(i * 2, mBogie)
      orient(qRoll, tR)
      mBogie.compose(pR, qRoll, ONE)
      bg.setMatrixAt(i * 2 + 1, mBogie)
    }
    const wc = windowCabin.current
    if (wc?.visible) {
      wc.matrix.copy(trainPose.cars[CABIN.window.car]!)
      wc.matrixWorldNeedsUpdate = true
    }
    const dc = doorCabin.current
    if (dc?.visible) {
      dc.matrix.copy(trainPose.cars[CABIN.doorway.car]!)
      dc.matrixWorldNeedsUpdate = true
    }

    cb.instanceMatrix.needsUpdate = true
    cw.instanceMatrix.needsUpdate = true
    bg.instanceMatrix.needsUpdate = true

    const lamps = liveTheme.lamps
    matsRef.current.windows.emissiveIntensity = 0.25 + lamps * 1.6
    if (lamp.current) lamp.current.intensity = 4 + lamps * 160
  }, -3)

  return (
    <group>
      <instancedMesh
        ref={carBodies}
        args={[geo.car.body, mats.body, CAR_COUNT - 1]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={carWindows}
        args={[geo.car.windows, mats.windows, CAR_COUNT - 1]}
        frustumCulled={false}
      />
      <instancedMesh ref={bogies} args={[geo.bogie, mats.body, CAR_COUNT * 2]} frustumCulled={false} />
      <mesh ref={locoBody} geometry={geo.loco.body} material={mats.body} matrixAutoUpdate={false} frustumCulled={false} />
      <mesh
        ref={locoWindows}
        geometry={geo.loco.windows}
        material={mats.windows}
        matrixAutoUpdate={false}
        frustumCulled={false}
      />
      <mesh
        ref={windowCabin}
        geometry={geo.windowCabin}
        material={mats.body}
        matrixAutoUpdate={false}
        frustumCulled={false}
        visible={view === 'window'}
      />
      <mesh
        ref={doorCabin}
        geometry={geo.doorCabin}
        material={mats.body}
        matrixAutoUpdate={false}
        frustumCulled={false}
        visible={view === 'doorway'}
      />
      <group ref={lampRig} matrixAutoUpdate={false}>
        <spotLight
          ref={lamp}
          position={[0, 0.95, -3.05]}
          angle={0.42}
          penumbra={0.6}
          distance={70}
          decay={1.6}
          color="#ffd9a0"
        />
        <primitive object={lampTarget} position={[0, 0.2, -30]} />
      </group>
    </group>
  )
}
