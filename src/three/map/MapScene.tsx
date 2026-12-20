'use client'

import { Line, OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  Color,
  DoubleSide,
  MeshLambertMaterial,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
  type Group,
} from 'three'
import { elevationToY, mapStationById, mapStations, profileStations, stationPoint, type MapStation } from '@/lib/mapGeo'
import { getMapSelection, selectMapStation, useMapSelection } from '@/lib/mapStore'
import { PageCanvas } from '../kit/PageCanvas'
import { buildRelief, reliefHeight, routeCurve, routePoints } from './relief'

/**
 * The /map 3D view (PROMPT.md §9): the relief, the v1 section as a brass tube with clickable station markers, the
 * Colombo-Nanu Oya part as a faint dashed line labelled "Coming later" (Kandy a short spur off Peradeniya Junction),
 * and a brass pin on the selected station, shared with the elevation profile. Gentle orbit with damping, limited
 * polar angle and zoom. Rendered on demand. The canvas is decorative (aria-hidden); everything is also in the page.
 */

const BRASS = '#d9a441'
const v1 = profileStations.filter((s) => s.kind !== 'later')
const later = [...profileStations.filter((s) => s.kind === 'later'), profileStations.find((s) => s.id === 'nanu-oya')!]
const spur = [mapStationById('peradeniya-junction')!, mapStationById('kandy')!]

/** Where a marker sits: on the land at the station (never below the route). */
function markerPoint(s: MapStation): Vector3 {
  const p = stationPoint(s)
  return new Vector3(p.x, Math.max(p.y, elevationToY(reliefHeight(p.x, p.z))), p.z)
}

const TARGET = (() => {
  const t = new Vector3()
  for (const s of v1) t.add(markerPoint(s))
  return t.divideScalar(v1.length).add(new Vector3(-4, 0, 0))
})()

function Relief() {
  const { geometry, material } = useMemo(
    () => ({
      geometry: buildRelief(),
      material: new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide }),
    }),
    [],
  )
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )
  return <mesh geometry={geometry} material={material} />
}

function Routes() {
  const tube = useMemo(() => {
    const pts = routePoints(v1, 0.16)
    return {
      geometry: new TubeGeometry(routeCurve(pts), pts.length * 2, 0.16, 5, false),
      material: new MeshStandardMaterial({
        color: BRASS,
        emissive: new Color(BRASS),
        emissiveIntensity: 0.35,
        roughness: 0.45,
        metalness: 0.3,
        flatShading: true,
      }),
    }
  }, [])
  const laterPts = useMemo(() => routePoints(later, 0.3, 1), [])
  const spurPts = useMemo(() => routePoints(spur, 0.3, 0.5), [])
  useEffect(
    () => () => {
      tube.geometry.dispose()
      tube.material.dispose()
    },
    [tube],
  )
  return (
    <group>
      <mesh geometry={tube.geometry} material={tube.material} />
      {[laterPts, spurPts].map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color="#f3ead6"
          lineWidth={2}
          dashed
          dashSize={1.4}
          gapSize={1}
          transparent
          opacity={0.85}
        />
      ))}
    </group>
  )
}

function Markers() {
  const invalidate = useThree((s) => s.invalidate)
  const mats = useMemo(
    () => ({
      stop: new MeshStandardMaterial({ color: '#f3ead6', roughness: 0.6, flatShading: true }),
      pass: new MeshStandardMaterial({ color: '#1b2422', roughness: 0.6, flatShading: true }),
      later: new MeshStandardMaterial({ color: '#f3ead6', roughness: 0.8, transparent: true, opacity: 0.7, flatShading: true }),
      hit: new MeshStandardMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    }),
    [],
  )
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])
  const pick = (id: string) => {
    selectMapStation(id)
    invalidate()
  }
  return (
    <group>
      {mapStations.map((s) => {
        const p = markerPoint(s)
        const r = s.kind === 'stop' ? 0.55 : s.kind === 'pass' ? 0.26 : 0.4
        return (
          <group key={s.id} position={p}>
            <mesh position={[0, 0.25, 0]} material={mats[s.kind]}>
              <cylinderGeometry args={[r, r, 0.5, 8]} />
            </mesh>
            <mesh
              name={`hit-${s.id}`}
              position={[0, 0.4, 0]}
              material={mats.hit}
              onClick={(e) => {
                e.stopPropagation()
                pick(s.id)
              }}
              onPointerOver={(e) => {
                e.stopPropagation()
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => {
                document.body.style.cursor = ''
              }}
            >
              <sphereGeometry args={[s.kind === 'pass' ? 0.9 : 1.2, 8, 6]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

const pinTarget = new Vector3()

/** The brass pin over the selected station, easing from one station to the next. */
function SelectedPin({ calm }: { calm: boolean }) {
  const selected = useMapSelection()
  const pin = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  const placed = useRef(false)
  const mat = useMemo(
    () => new MeshStandardMaterial({ color: BRASS, emissive: new Color(BRASS), emissiveIntensity: 0.5, flatShading: true }),
    [],
  )
  useEffect(() => () => mat.dispose(), [mat])
  useEffect(() => {
    invalidate()
  }, [selected, invalidate])

  useFrame((_, dt) => {
    const g = pin.current
    const s = mapStationById(getMapSelection())
    if (!g || !s) return
    const p = stationPoint(s)
    pinTarget.set(p.x, Math.max(p.y, elevationToY(reliefHeight(p.x, p.z))), p.z)
    if (!placed.current || calm) {
      g.position.copy(pinTarget)
      placed.current = true
      return
    }
    const k = 1 - Math.exp(-dt * 6)
    g.position.lerp(pinTarget, k)
    if (g.position.distanceToSquared(pinTarget) > 1e-4) invalidate()
    else g.position.copy(pinTarget)
  })

  return (
    <group ref={pin}>
      <mesh position={[0, 2.1, 0]} rotation={[Math.PI, 0, 0]} material={mat}>
        <coneGeometry args={[0.6, 1.4, 6]} />
      </mesh>
      <mesh position={[0, 0.9, 0]} material={mat}>
        <cylinderGeometry args={[0.07, 0.07, 1.8, 5]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
        <ringGeometry args={[0.8, 1.05, 16]} />
      </mesh>
    </group>
  )
}

type LabelItem = { key: string; text: string; at: Vector3; later?: boolean }

const proj = new Vector3()

/** Screen positions of the labels, reused every frame (no allocation in the loop). */
type LabelSlot = { x: number; y: number; w: number; h: number; shift: number; on: boolean }

/**
 * Moves the DOM labels (siblings of the canvas) to their projected points each rendered frame; no React state. Where
 * two labels would overlap (Ella and Demodara on a phone), the left one hangs left of its point and the right one
 * right of it, so both stay readable.
 */
function LabelTracker({ items, els }: { items: LabelItem[]; els: RefObject<Map<string, HTMLElement>> }) {
  const slotsRef = useRef<LabelSlot[]>([])
  useFrame(({ camera, size }) => {
    const slots = slotsRef.current
    while (slots.length < items.length) slots.push({ x: 0, y: 0, w: 0, h: 0, shift: -0.5, on: false })
    for (let i = 0; i < items.length; i++) {
      const el = els.current.get(items[i]!.key)
      const sl = slots[i]!
      sl.on = !!el
      if (!el) continue
      proj.copy(items[i]!.at).project(camera)
      sl.on = !(proj.z > 1 || proj.x < -1.1 || proj.x > 1.1 || proj.y < -1.1 || proj.y > 1.1)
      sl.x = ((proj.x + 1) / 2) * size.width
      sl.y = ((1 - proj.y) / 2) * size.height
      sl.w = el.offsetWidth
      sl.h = el.offsetHeight
      sl.shift = -0.5
    }
    for (let i = 0; i < items.length; i++) {
      const a = slots[i]!
      if (!a.on) continue
      for (let j = i + 1; j < items.length; j++) {
        const b = slots[j]!
        if (!b.on) continue
        if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && Math.abs(a.y - b.y) < (a.h + b.h) / 2) {
          const aLeft = a.x <= b.x
          a.shift = aLeft ? -1 : 0
          b.shift = aLeft ? 0 : -1
        }
      }
    }
    for (let i = 0; i < items.length; i++) {
      const el = els.current.get(items[i]!.key)
      const sl = slots[i]!
      if (!el) continue
      el.style.visibility = sl.on ? 'visible' : 'hidden'
      // Keep the whole label inside the canvas.
      const left = Math.min(Math.max(sl.x + sl.shift * sl.w, 2), size.width - sl.w - 2)
      el.style.transform = `translate(${left}px, ${sl.y}px) translate(0, -100%)`
    }
  })
  return null
}

/** Fits the v1 section in view for the canvas's aspect, once (and on resize), without fighting the visitor's orbit. */
function FitCamera() {
  const camera = useThree((s) => s.camera)
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height))
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const dist = aspect < 0.9 ? 92 : aspect < 1.3 ? 58 : 44
    // Tall canvases look down more steeply, so the land fills the box instead of showing its near and far edges.
    const dir = (aspect < 0.9 ? new Vector3(-0.1, 0.86, 0.5) : new Vector3(-0.12, 0.62, 0.78)).normalize()
    camera.position.copy(TARGET).addScaledVector(dir, dist)
    camera.lookAt(TARGET)
    camera.updateProjectionMatrix()
    invalidate()
    // A couple more frames, so the DOM labels follow the fitted camera even if the first frame came before it.
    let n = 0
    let raf = requestAnimationFrame(function again() {
      invalidate()
      if (++n < 3) raf = requestAnimationFrame(again)
    })
    return () => cancelAnimationFrame(raf)
  }, [camera, aspect, invalidate])
  return null
}

type MapDebug = {
  frames: number
  drawCalls: number
  triangles: number
  project(id: string): { x: number; y: number } | null
}

/** window.__map for tests: frames rendered, and a marker's position on screen (CSS px in the canvas). */
function Debug() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const dbg = useRef<MapDebug | null>(null)
  useEffect(() => {
    const v = new Vector3()
    const d: MapDebug = {
      frames: 0,
      drawCalls: 0,
      triangles: 0,
      project(id) {
        const s = mapStationById(id)
        if (!s) return null
        v.copy(markerPoint(s))
        v.y += 0.4
        v.project(camera)
        return { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height }
      },
    }
    dbg.current = d
    ;(window as Window & { __map?: MapDebug }).__map = d
    return () => {
      delete (window as Window & { __map?: MapDebug }).__map
    }
  }, [camera, size])
  useFrame(({ gl }) => {
    const d = dbg.current
    if (!d) return
    d.frames++
    d.drawCalls = gl.info.render.calls
    d.triangles = gl.info.render.triangles
  })
  return null
}

export default function MapScene({
  orbit,
  touch,
  calm,
  comingLater,
}: {
  orbit: boolean
  touch: boolean
  calm: boolean
  comingLater: string
}) {
  const labels = useMemo<LabelItem[]>(
    () => [
      ...mapStations
        .filter((s) => s.kind === 'stop')
        .map((s) => ({ key: s.id, text: s.name.en, at: markerPoint(s).add(new Vector3(0, 3.1, 0)) })),
      {
        key: 'later',
        text: comingLater,
        at: markerPoint(mapStationById('talawakelle')!).add(new Vector3(0, 1.2, 0)),
        later: true,
      },
    ],
    [comingLater],
  )
  const els = useRef(new Map<string, HTMLElement>())

  return (
    <div className="map-scene">
      <PageCanvas camera={{ fov: 40, near: 0.5, far: 600, position: [0, 60, 60] }}>
        <hemisphereLight args={['#f4efe0', '#4a5a40', 1.3]} />
        <directionalLight position={[-40, 60, 30]} intensity={1.7} color="#fff3d8" />
        <Relief />
        <Routes />
        <Markers />
        <SelectedPin calm={calm} />
        <LabelTracker items={labels} els={els} />
        <FitCamera />
        <Debug />
        {orbit && (
          <OrbitControls
            target={TARGET}
            enableDamping={!calm}
            dampingFactor={0.08}
            enablePan={false}
            enableZoom={!touch}
            minDistance={22}
            maxDistance={150}
            minPolarAngle={0.25}
            maxPolarAngle={1.2}
            rotateSpeed={0.5}
          />
        )}
      </PageCanvas>
      <div className="map-labels">
        {labels.map((l) => (
          <span
            key={l.key}
            ref={(el) => {
              if (el) els.current.set(l.key, el)
              else els.current.delete(l.key)
            }}
            className={l.later ? 'map-label map-label--later' : 'map-label'}
          >
            {l.text}
          </span>
        ))}
      </div>
    </div>
  )
}
