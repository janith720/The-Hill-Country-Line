'use client'

import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, Color, DoubleSide, Group, MeshLambertMaterial, Vector3 } from 'three'
import { assemblyStages, builtLive } from '@/lib/builtModels'
import { bridgeLayout, bridgeParts, type BridgePlacement } from '../kit/bridge'
import { TriBuilder } from '../kit/geom'
import { ModelTrain, modelTrainLength } from '../kit/modelTrain'
import { fbm } from '../kit/noise'
import { FitView } from '../kit/FitView'
import { PageCanvas } from '../kit/PageCanvas'
import { GAUGE } from '../kit/track'

/**
 * The Nine Arch Bridge, assembling itself with scroll (/how-it-was-built, chapter 2): the kit's bridge (nine arches on
 * tapered piers, deck and parapets) on a gentle curve over a ravine cut from a block of land. Scroll progress, written
 * by the page into `builtLive.bridgeP`, raises the piers, lowers the arches and then the deck into place, and brings a
 * train across. In calm mode or with reduced motion the page sets the progress to 1: fully assembled.
 */

const { length: LEN } = bridgeLayout()
const R = 140
const DEPTH = 8.4
const APPROACH = 22
const HALF_W = 17
const TRAIN_CARS = 3

/** The bridge on an arc of radius R, centred at the origin; s runs along the deck, x to the right, y up. */
function arcPoint(s: number, x: number, y: number, out: Vector3) {
  const th = (s - LEN / 2) / R
  const sin = Math.sin(th)
  const cos = Math.cos(th)
  return out.set(R * sin - sin * x, y, R * (1 - cos) + cos * x)
}

/** Ground under the line at s, relative to the rail head: a ravine between the abutments, level beyond them. */
function groundAt(s: number, x = 0): number {
  const t = Math.min(1, Math.max(0, s / LEN))
  const valley = s <= 0 || s >= LEN ? 0 : Math.pow(Math.sin(Math.PI * t), 0.75)
  const beyond = s < 0 ? -s : s > LEN ? s - LEN : 0
  return -0.62 - DEPTH * valley + 0.05 * beyond + 0.012 * x * x * (1 - valley) + fbm(s * 0.15, x * 0.15, 3, 3) * 0.5
}

const placement: BridgePlacement = { length: LEN, P: arcPoint, ground: (s) => groundAt(s) }

function buildLand(): BufferGeometry {
  const tb = new TriBuilder()
  const step = 1.2
  const ns = Math.round((LEN + 2 * APPROACH) / step)
  const nx = Math.round((2 * HALF_W) / step)
  const base = -DEPTH - 3.5
  const pt = (i: number, j: number) => {
    const s = -APPROACH + i * step
    const x = -HALF_W + j * step
    return arcPoint(s, x, Math.max(base + 0.5, groundAt(s, x)), new Vector3())
  }
  const grass = new Color('#6f8f4e')
  const grassHi = new Color('#86995f')
  const earth = new Color('#7a5a3e')
  const c = new Color()
  for (let i = 0; i < ns; i++) {
    for (let j = 0; j < nx; j++) {
      const a = pt(i, j)
      const b = pt(i + 1, j)
      const d = pt(i + 1, j + 1)
      const e = pt(i, j + 1)
      const y = (a.y + b.y + d.y + e.y) / 4
      c.copy(grass).lerp(grassHi, Math.min(1, Math.max(0, (y + DEPTH) / DEPTH)))
      // The bed of the line beyond the abutments.
      const s = -APPROACH + (i + 0.5) * step
      const x = -HALF_W + (j + 0.5) * step
      if ((s < 1.6 || s > LEN - 1.6) && Math.abs(x) < 2.2) c.set('#8a7f6e')
      tb.quad(a, b, d, e, c)
    }
  }
  // Earth edges round the block: a slab of even thickness under the ground (not a box down to one flat base, whose
  // tall walls filled the frame), and its underside.
  const SKIN = 1.6
  const under = (p: Vector3) => new Vector3(p.x, p.y - SKIN, p.z)
  const wall = (pts: Vector3[]) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const p = pts[k]!
      const q = pts[k + 1]!
      tb.quad(under(p), under(q), q, p, earth)
    }
  }
  for (let i = 0; i < ns; i++) {
    for (let j = 0; j < nx; j++) tb.quad(under(pt(i, j)), under(pt(i, j + 1)), under(pt(i + 1, j + 1)), under(pt(i + 1, j)), earth)
  }
  wall(Array.from({ length: ns + 1 }, (_, i) => pt(i, 0)))
  wall(Array.from({ length: ns + 1 }, (_, i) => pt(i, nx)))
  wall(Array.from({ length: nx + 1 }, (_, j) => pt(0, j)))
  wall(Array.from({ length: nx + 1 }, (_, j) => pt(ns, j)))
  return tb.build()
}

/** Rails and sleepers along the whole block (on the deck and the approaches). */
function buildRails(): BufferGeometry {
  const tb = new TriBuilder()
  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const d = new Vector3()
  const rail = new Color('#5f6368')
  const sleeper = new Color('#5b4a3b')
  const ballast = new Color('#77706a')
  for (let s = -APPROACH; s < LEN + APPROACH - 0.01; s += 0.6) {
    const s1 = s + 0.6
    const onDeck = s >= 0 && s1 <= LEN
    // Ballast ribbon.
    const by = -0.17
    tb.quad(arcPoint(s, -0.75, by, a), arcPoint(s1, -0.75, by, b), arcPoint(s1, 0.75, by, c), arcPoint(s, 0.75, by, d), ballast)
    if (!onDeck) {
      tb.quad(arcPoint(s, -1.3, -0.6, a), arcPoint(s1, -1.3, -0.6, b), arcPoint(s1, -0.75, by, c), arcPoint(s, -0.75, by, d), ballast)
      tb.quad(arcPoint(s, 0.75, by, a), arcPoint(s1, 0.75, by, b), arcPoint(s1, 1.3, -0.6, c), arcPoint(s, 1.3, -0.6, d), ballast)
    }
    for (const x of [-GAUGE / 2, GAUGE / 2]) {
      tb.quad(arcPoint(s, x - 0.03, 0, a), arcPoint(s1, x - 0.03, 0, b), arcPoint(s1, x + 0.03, 0, c), arcPoint(s, x + 0.03, 0, d), rail)
      tb.quad(arcPoint(s, x - 0.03, -0.12, a), arcPoint(s1, x - 0.03, -0.12, b), arcPoint(s1, x - 0.03, 0, c), arcPoint(s, x - 0.03, 0, d), rail)
      tb.quad(arcPoint(s, x + 0.03, 0, a), arcPoint(s1, x + 0.03, 0, b), arcPoint(s1, x + 0.03, -0.12, c), arcPoint(s, x + 0.03, -0.12, d), rail)
    }
    const m = s + 0.3
    tb.quad(arcPoint(m - 0.07, -0.48, -0.13, a), arcPoint(m + 0.07, -0.48, -0.13, b), arcPoint(m + 0.07, 0.48, -0.13, c), arcPoint(m - 0.07, 0.48, -0.13, d), sleeper)
  }
  return tb.build()
}

type Part = { geometry: BufferGeometry; material: MeshLambertMaterial }
const part = (geometry: BufferGeometry, transparent: boolean): Part => ({
  geometry,
  material: new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide, transparent }),
})

function Bridge({ calm }: { calm: boolean }) {
  const invalidate = useThree((s) => s.invalidate)
  const built = useMemo(() => {
    const p = bridgeParts(placement)
    return {
      land: part(buildLand(), false),
      piers: part(p.piers, false),
      arches: part(p.arches, true),
      deck: part(p.deck, true),
      rails: part(buildRails(), true),
    }
  }, [])
  useEffect(
    () => () => {
      for (const p of Object.values(built)) {
        p.geometry.dispose()
        p.material.dispose()
      }
    },
    [built],
  )
  const res = useRef(built)
  const piers = useRef<Group>(null)
  const arches = useRef<Group>(null)
  const deck = useRef<Group>(null)
  const train = useRef<Group>(null)
  const shown = useRef(-1)
  const trainS = useRef(0)

  useEffect(() => {
    builtLive.invalidate = invalidate
    builtLive.mounted = 'bridge'
    builtLive.frames = 0
    shown.current = -1
    invalidate()
    return () => {
      if (builtLive.mounted === 'bridge') {
        builtLive.invalidate = null
        builtLive.mounted = null
      }
    }
  }, [invalidate])

  const trainLen = modelTrainLength(TRAIN_CARS)
  const pose = useMemo(
    () => (d: number, pos: Vector3, tan: Vector3) => {
      const s = trainS.current + d
      arcPoint(s, 0, 0, pos)
      const th = (s - LEN / 2) / R
      tan.set(Math.cos(th), 0, Math.sin(th))
    },
    [],
  )

  // The base of the piers, where they rise from: below the deepest ground, inside the slab (1.6 thick).
  const pierBase = -DEPTH - 1.4

  useFrame((_, dt) => {
    const target = builtLive.bridgeP
    const prev = shown.current
    const next = prev < 0 || calm ? target : prev + (target - prev) * (1 - Math.exp(-Math.min(dt, 0.1) * 4))
    const settled = Math.abs(next - target) < 0.002
    const p = settled ? target : next
    shown.current = p
    builtLive.bridgeShown = p
    builtLive.frames++
    const st = assemblyStages(p)
    const r = res.current
    if (piers.current) {
      piers.current.scale.y = Math.max(0.001, st.piers)
      piers.current.visible = st.piers > 0.001
    }
    if (arches.current) {
      arches.current.position.y = (1 - st.arches) * 5
      arches.current.visible = st.arches > 0.001
      r.arches.material.opacity = st.arches
      r.arches.material.depthWrite = st.arches > 0.99
    }
    if (deck.current) {
      deck.current.position.y = (1 - st.deck) * 3
      deck.current.visible = st.deck > 0.001
      r.deck.material.opacity = st.deck
      r.deck.material.depthWrite = st.deck > 0.99
      r.rails.material.opacity = st.deck
      r.rails.material.depthWrite = st.deck > 0.99
    }
    if (train.current) {
      train.current.visible = st.train > 0.001
      trainS.current = -APPROACH + trainLen / 2 + (LEN / 2 + APPROACH - trainLen / 2) * st.train
    }
    if (!settled) invalidate()
  }, -2)

  return (
    <group>
      <mesh geometry={built.land.geometry} material={built.land.material} />
      <group ref={piers} position={[0, pierBase, 0]}>
        <mesh geometry={built.piers.geometry} material={built.piers.material} position={[0, -pierBase, 0]} />
      </group>
      <group ref={arches}>
        <mesh geometry={built.arches.geometry} material={built.arches.material} />
      </group>
      <group ref={deck}>
        <mesh geometry={built.deck.geometry} material={built.deck.material} />
        <mesh geometry={built.rails.geometry} material={built.rails.material} />
      </group>
      <group ref={train}>
        <ModelTrain cars={TRAIN_CARS} pose={pose} />
      </group>
    </group>
  )
}

const TARGET = new Vector3(0, -DEPTH / 2 + 0.5, 1)
/** Tall canvases (phones) aim higher, so the bridge sits in the middle of its box rather than near the top. */
const TARGET_TALL = new Vector3(0, -DEPTH / 2 + 4.5, 1)

// From a little higher than the deck, so the block's near wall is foreshortened and the land fills a tall box.
const VIEW_DIR = [-23, 34, 52] as const

function View({ orbit, touch, calm }: { orbit: boolean; touch: boolean; calm: boolean }) {
  const tall = useThree((s) => s.size.width / Math.max(1, s.size.height) < 0.9)
  const target = tall ? TARGET_TALL : TARGET
  return (
    <>
      {orbit && (
        <OrbitControls
          target={target}
          enableDamping={!calm}
          dampingFactor={0.08}
          enablePan={false}
          enableZoom={!touch}
          minDistance={35}
          maxDistance={130}
          minPolarAngle={0.3}
          maxPolarAngle={1.5}
          rotateSpeed={0.5}
        />
      )}
      <FitView target={target} dir={VIEW_DIR} distance={65} />
    </>
  )
}

export default function BridgeModel({ orbit, touch, calm }: { orbit: boolean; touch: boolean; calm: boolean }) {
  return (
    <PageCanvas camera={{ fov: 35, near: 1, far: 500, position: [TARGET.x - 23, 34, TARGET.z + 52] }}>
      <hemisphereLight args={['#f4efe0', '#4a5a40', 1.25]} />
      <directionalLight position={[-40, 60, 50]} intensity={1.6} color="#fff3d8" />
      <Bridge calm={calm} />
      <View orbit={orbit} touch={touch} calm={calm} />
    </PageCanvas>
  )
}
