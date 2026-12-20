'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { Component, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { stationBySlug } from '@/data/line'
import { initRideSettings } from '@/lib/rideSettings'
import { getRideServerSnapshot, getRideSnapshot, setFallback, subscribeRide } from '@/lib/rideStore'
import { hasWebGL } from '@/lib/webgl'

// three.js and R3F live only in this chunk, which is requested after first paint (PROMPT.md §7 One canvas).
const SceneHost = dynamic(() => import('./SceneHost'), { ssr: false })
// The no-WebGL ride (no three.js), loaded only when needed.
const SvgFallback = dynamic(() => import('./ride/SvgFallback'), { ssr: false })

/** Any error while loading or running the 3D scene hands the ride to the SVG fallback instead of breaking the page. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    setFallback(true)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * Mounts the one persistent ride canvas from the root layout. It shows on "/" and stays alive on "/station/*" with
 * the train parked at that stop; on every other route it unmounts, so there is never a second WebGL context. Without
 * WebGL, or once the context is lost, the SVG fallback takes its place for the rest of the visit (station pages
 * included). Also applies the stored ride settings (Night train, Calm) once after mount, on whichever page the visit
 * starts.
 */
export function SceneHostLoader() {
  const pathname = usePathname()
  const [painted, setPainted] = useState(false)
  const { fallback } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)

  useEffect(() => {
    initRideSettings()
    // After first paint: two animation frames, with a timeout in case the tab starts hidden.
    const go = () => {
      if (!hasWebGL()) setFallback(true)
      setPainted(true)
    }
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(go)
    })
    const timer = window.setTimeout(go, 300)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [])

  // Only real stops park the train; an unknown slug (the not-found page) gets no scene.
  const station = pathname.startsWith('/station/') ? stationBySlug(pathname.split('/')[2] ?? '') : undefined
  const show = pathname === '/' || station !== undefined
  if (!painted || !show) return null

  const parkedU = station ? station.u : null
  if (fallback) return <SvgFallback parkedU={parkedU} />
  return (
    <SceneBoundary>
      <SceneHost parkedU={parkedU} onContextLost={() => setFallback(true)} />
    </SceneBoundary>
  )
}
