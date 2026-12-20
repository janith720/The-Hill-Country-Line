'use client'

import { useEffect, useState } from 'react'
import { hasWebGL } from './webgl'

export type CanvasReady = { webgl: boolean; touch: boolean }

/**
 * Null until after first paint (two animation frames, or 300 ms if the tab starts hidden), then whether WebGL is
 * available and whether the main pointer is coarse. Reading pages mount their 3D only once this is set, so their text
 * is painted and readable before any three.js code arrives (PROMPT.md §7).
 */
export function useCanvasReady(): CanvasReady | null {
  const [ready, setReady] = useState<CanvasReady | null>(null)
  useEffect(() => {
    const go = () => setReady((r) => r ?? { webgl: hasWebGL(), touch: window.matchMedia('(pointer: coarse)').matches })
    let raf = requestAnimationFrame(() => (raf = requestAnimationFrame(go)))
    const timer = window.setTimeout(go, 300)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [])
  return ready
}
