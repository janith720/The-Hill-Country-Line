'use client'

import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, MeshLambertMaterial, Vector3 } from 'three'
import {
  builtLive,
  LOOP_STATION_U,
  LOOP_TRAIN_CARS,
  LOOP_TRAIN_HALF_U,
  LOOP_TUNNEL,
  LOOP_U,
  loopTrainU,
  trainInTunnel,
} from '@/lib/builtModels'
import { sampleAt, TRACK_LENGTH } from '@/lib/track'
import { TriBuilder } from '../kit/geom'
import { ModelTrain } from '../kit/modelTrain'
import { FitView } from '../kit/FitView'
import { PageCanvas } from '../kit/PageCanvas'
import { buildStationGeometry } from '../kit/structures'
import { buildTrackGeometry } from '../kit/track'
import { addPortal, addTunnelTube } from '../kit/tunnels'
import { buildLoopHill, LOOP_BOUNDS, loopPortals } from './loopHill'

/**
 * The Demodara loop on a cut-away hill (/how-it-was-built, chapter 1): the ride's own track along curve nodes 20-31,
 * the station on top, the brick tunnel beneath it, and a short train that the page's slider runs round the loop.
 * While any of the train is in the tunnel the hill fades (opacity eased) so you can watch it pass under the station.
 * Rotatable, rendered on demand.
 */

const TARGET = new Vector3((LOOP_BOUNDS.x0 + LOOP_BOUNDS.x1) / 2, 3, (LOOP_BOUNDS.z0 + LOOP_BOUNDS.z1) / 2 + 2)
const CLEAR = 0.16
const TUBE_CLEAR = 0.3

function Loop({ calm }: { calm: boolean }) {
  const invalidate = useThree((s) => s.invalidate)
  const parts = useMemo(() => {
    const solid = new TriBuilder()
    // The brick tube is its own mesh so it can clear with the hill; otherwise it hides the train beneath the station.
    const tube = new TriBuilder()
    addTunnelTube(tube, LOOP_TUNNEL[0], LOOP_TUNNEL[1])
    for (const m of loopPortals()) addPortal(solid, m, 5.6)
    solid.add(buildTrackGeometry(LOOP_U[0], LOOP_U[1]))
    solid.add(buildStationGeometry(LOOP_STATION_U, true))
    return {
      solid: solid.build(),
      solidMat: new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide }),
      tube: tube.build(),
      tubeMat: new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide, transparent: true }),
      hill: buildLoopHill(),
      hillMat: new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide, transparent: true }),
    }
  }, [])
  useEffect(
    () => () => {
      parts.solid.dispose()
      parts.solidMat.dispose()
      parts.tube.dispose()
      parts.tubeMat.dispose()
      parts.hill.dispose()
      parts.hillMat.dispose()
    },
    [parts],
  )

  useEffect(() => {
    builtLive.invalidate = invalidate
    builtLive.mounted = 'loop'
    builtLive.frames = 0
    invalidate()
    return () => {
      if (builtLive.mounted === 'loop') {
        builtLive.invalidate = null
        builtLive.mounted = null
      }
    }
  }, [invalidate])

  const pose = useMemo(
    () => (d: number, pos: Vector3, tan: Vector3) => {
      const u = loopTrainU(builtLive.loopT, LOOP_U[0] + LOOP_TRAIN_HALF_U, LOOP_U[1] - LOOP_TRAIN_HALF_U)
      sampleAt(u + d / TRACK_LENGTH, pos, tan)
    },
    [],
  )

  // The hill clears while the train is in the tunnel: eased, or at once in calm mode.
  const res = useRef(parts)
  useFrame((_, dt) => {
    const mat = res.current.hillMat
    const u = loopTrainU(builtLive.loopT, LOOP_U[0] + LOOP_TRAIN_HALF_U, LOOP_U[1] - LOOP_TRAIN_HALF_U)
    const inside = trainInTunnel(u, LOOP_TRAIN_HALF_U, LOOP_TUNNEL[0], LOOP_TUNNEL[1])
    const target = inside ? CLEAR : 1
    const next = calm ? target : mat.opacity + (target - mat.opacity) * (1 - Math.exp(-Math.min(dt, 0.1) * 5))
    const settled = Math.abs(next - target) < 0.004
    mat.opacity = settled ? target : next
    mat.depthWrite = mat.opacity > 0.99
    // The tube follows the hill, clearing a little less so the tunnel still reads as brick around the train.
    const tubeMat = res.current.tubeMat
    tubeMat.opacity = TUBE_CLEAR + ((mat.opacity - CLEAR) / (1 - CLEAR)) * (1 - TUBE_CLEAR)
    tubeMat.depthWrite = tubeMat.opacity > 0.99
    builtLive.hillOpacity = mat.opacity
    builtLive.inTunnel = inside
    builtLive.frames++
    if (!settled) invalidate()
  })

  return (
    <group>
      <mesh geometry={parts.solid} material={parts.solidMat} />
      <ModelTrain cars={LOOP_TRAIN_CARS} pose={pose} />
      <mesh geometry={parts.tube} material={parts.tubeMat} renderOrder={1} />
      <mesh geometry={parts.hill} material={parts.hillMat} renderOrder={2} />
    </group>
  )
}

const VIEW_DIR = [-62, 72, 82] as const

export default function LoopModel({ orbit, touch, calm }: { orbit: boolean; touch: boolean; calm: boolean }) {
  return (
    <PageCanvas camera={{ fov: 35, near: 1, far: 800, position: [TARGET.x - 62, 72, TARGET.z + 84] }}>
      <hemisphereLight args={['#f4efe0', '#4a5a40', 1.25]} />
      <directionalLight position={[-60, 90, 50]} intensity={1.6} color="#fff3d8" />
      <Loop calm={calm} />
      {orbit && (
        <OrbitControls
          target={TARGET}
          enableDamping={!calm}
          dampingFactor={0.08}
          enablePan={false}
          enableZoom={!touch}
          minDistance={70}
          maxDistance={260}
          minPolarAngle={0.2}
          maxPolarAngle={1.35}
          rotateSpeed={0.5}
        />
      )}
      <FitView target={TARGET} dir={VIEW_DIR} distance={112} />
    </PageCanvas>
  )
}
