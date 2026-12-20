'use client'

import { Canvas, type CanvasProps, type RootState } from '@react-three/fiber'
import { Component, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { WebGLRenderer } from 'three'

/**
 * A reading page's own canvas (/map, /how-it-was-built; PROMPT.md §7 One canvas): render on demand, pixel ratio capped
 * at 1.5, flat colours, hidden from assistive tech.
 *
 * Routes stay alive in React <Activity> under Cache Components, and R3F keeps its renderer through Activity hiding.
 * So when this component is hidden (or unmounted) its layout cleanup releases the WebGL context at once, in the same
 * commit, before a canvas on the next route can make its own: there is never a second live context. When the route is
 * shown again, the canvas is rebuilt with a fresh context.
 */

type Props = Omit<CanvasProps, 'frameloop' | 'flat' | 'children'> & {
  children: ReactNode
  fallback?: ReactNode
}

function release(gl: WebGLRenderer) {
  gl.dispose()
  gl.forceContextLoss()
  // R3F tears the root down later (asynchronously); its own dispose must not touch the context again.
  gl.dispose = () => {}
  gl.forceContextLoss = () => {}
}

class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function PageCanvas({ children, fallback = null, onCreated, gl, dpr = [1, 1.5], ...rest }: Props) {
  const glRef = useRef<WebGLRenderer | null>(null)
  const released = useRef(false)
  const [generation, setGeneration] = useState(0)

  useLayoutEffect(() => {
    let raf = 0
    if (released.current) {
      // Shown again after being hidden (or Strict Mode's replay): build a new canvas and context.
      released.current = false
      raf = requestAnimationFrame(() => setGeneration((g) => g + 1))
    }
    return () => {
      cancelAnimationFrame(raf)
      const r = glRef.current
      glRef.current = null
      if (r) {
        release(r)
        released.current = true
      }
    }
  }, [])

  const created = (state: RootState) => {
    glRef.current = state.gl
    onCreated?.(state)
  }

  return (
    <CanvasBoundary fallback={fallback}>
      <Canvas
        key={generation}
        frameloop="demand"
        flat
        dpr={dpr}
        gl={gl ?? { antialias: true, powerPreference: 'high-performance' }}
        onCreated={created}
        {...rest}
      >
        {children}
      </Canvas>
    </CanvasBoundary>
  )
}
