'use client'

import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { getRideServerSnapshot, getRideSnapshot, ride, setParked, setQuality, subscribeRide } from '@/lib/rideStore'
import { calmVeil, RideScene } from '@/three/RideScene'

/** Frames per second when nothing is moving. */
const IDLE_FPS = 2

/**
 * Render on demand (PROMPT.md §7 Performance budget): every animation frame while the spring, camera or theme is
 * settling (ride.activeUntil) or something changed (ride.dirty), a slow idle rate otherwise, nothing while hidden.
 */
function FrameScheduler() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let raf = 0
    let lastIdle = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (document.hidden) return
      if (ride.dirty || now < ride.activeUntil || now - lastIdle > 1000 / IDLE_FPS) {
        lastIdle = now
        invalidate()
      }
    }
    raf = requestAnimationFrame(tick)
    const onVisible = () => {
      if (!document.hidden) {
        ride.dirty = true
        invalidate()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [invalidate])
  return null
}

function guessQuality(): 'high' | 'low' {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency ?? 4
  const memory = nav.deviceMemory ?? 8
  const coarse = window.matchMedia('(pointer: coarse)').matches
  // A coarse pointer on a small screen is a phone: start low and let the frame-time monitor raise it.
  const small = Math.min(window.screen.width, window.screen.height) < 600
  return cores <= 4 || memory <= 4 || (coarse && (small || cores <= 6)) ? 'low' : 'high'
}

/**
 * The one persistent ride canvas (PROMPT.md §7 One canvas): fixed, full-screen, behind the page at z-index -1 and
 * hidden from assistive tech. `parkedU` parks the train at a station (station routes); null lets scroll drive it.
 * A lost WebGL context (while mounted) calls `onContextLost`, which hands the ride to the SVG fallback. Above the
 * canvas sits the calm-mode veil, faded by the camera rig between fixed views.
 */
export default function SceneHost({ parkedU, onContextLost }: { parkedU: number | null; onContextLost: () => void }) {
  const { quality } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)
  const veilRef = useRef<HTMLDivElement>(null)
  /** False once unmounting starts: R3F's own teardown loses the context on purpose, which is not a failure. */
  const alive = useRef(true)
  const lostRef = useRef(onContextLost)

  useLayoutEffect(() => {
    lostRef.current = onContextLost
  })

  useLayoutEffect(() => {
    alive.current = true
    calmVeil.el = veilRef.current
    return () => {
      alive.current = false
      calmVeil.el = null
    }
  }, [])

  useEffect(() => {
    setQuality(guessQuality())
  }, [])

  useEffect(() => {
    setParked(parkedU)
    if (parkedU !== null) {
      ride.trainU = parkedU
      ride.trainV = 0
    }
    // A fresh mount (or a route change) must not ease in from stale values.
    ride.snap = true
    ride.dirty = true
  }, [parkedU])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-1">
      <Canvas
        frameloop="demand"
        dpr={quality === 'low' ? 1 : [1, 1.5]}
        flat
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 45, near: 0.3, far: 3000, position: [0, 45, 20] }}
        style={{ position: 'absolute', inset: 0 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            if (!alive.current) return
            e.preventDefault()
            lostRef.current()
          })
        }}
      >
        <FrameScheduler />
        <RideScene />
      </Canvas>
      <div ref={veilRef} className="calm-veil" />
    </div>
  )
}
