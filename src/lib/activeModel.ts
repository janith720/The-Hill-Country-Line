'use client'

import { useEffect, useSyncExternalStore, type RefObject } from 'react'

/**
 * Which 3D model on /how-it-was-built may hold the page's one canvas (PROMPT.md §7 One canvas): the figure most in
 * view. Each figure reports how much of it is visible; only the winner mounts its model, so the loop and the bridge
 * never hold a WebGL context at the same time. A model stays active until another figure is more in view.
 */

export type ModelId = 'loop' | 'bridge'

const ratios = new Map<ModelId, number>()
let active: ModelId | null = null
const listeners = new Set<() => void>()

function update() {
  let best: ModelId | null = null
  let bestR = 0
  for (const [id, r] of ratios) {
    if (r > bestR) {
      best = id
      bestR = r
    }
  }
  if (best && best !== active) {
    active = best
    for (const l of listeners) l()
  }
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => void listeners.delete(l)
}

/** Reports the figure's visible share; returns whether its model is the active one. */
export function useActiveModel(id: ModelId, ref: RefObject<Element | null>): boolean {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        ratios.set(id, entry?.isIntersecting ? entry.intersectionRatio : 0)
        update()
      },
      { threshold: [0, 0.05, 0.15, 0.3, 0.5, 0.7, 0.9, 1] },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      ratios.delete(id)
      if (active === id) {
        active = null
        for (const l of listeners) l()
      }
    }
  }, [id, ref])
  const current = useSyncExternalStore(
    subscribe,
    () => active,
    () => null,
  )
  return current === id
}
