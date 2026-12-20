'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { ui } from '@/data/ui'
import { useActiveModel, type ModelId } from '@/lib/activeModel'
import { builtLive } from '@/lib/builtModels'
import { T } from '@/lib/i18n'
import { useReducedMotion } from '@/lib/motion'
import { getRideServerSnapshot, getRideSnapshot, subscribeRide } from '@/lib/rideStore'
import { useCanvasReady } from '@/lib/useCanvasReady'

// three.js arrives only with these chunks, after first paint (PROMPT.md §7).
const LoopModel = dynamic(() => import('@/three/built/LoopModel'), { ssr: false })
const BridgeModel = dynamic(() => import('@/three/built/BridgeModel'), { ssr: false })

/**
 * A model figure on /how-it-was-built. The page has one canvas at a time: only the figure most in view mounts its
 * model (src/lib/activeModel.ts); the other is an empty frame until it is scrolled to. Without WebGL the figure is a
 * short note, and the text beside it tells the same story. On touch screens the model only turns while "Turn the
 * model" is on, so a swipe over it still scrolls the page.
 */
export function ModelFigure({
  id,
  label,
  hint,
  children,
}: {
  id: ModelId
  label: string
  hint: ReactNode
  children?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const ready = useCanvasReady()
  const active = useActiveModel(id, ref)
  const reduced = useReducedMotion()
  const { calm } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)
  const [orbitOn, setOrbitOn] = useState(false)
  const orbit = ready ? !ready.touch || orbitOn : false
  const Model = id === 'loop' ? LoopModel : BridgeModel

  // A small debug hook for tests: the live values the models read and write.
  useEffect(() => {
    ;(window as Window & { __built?: typeof builtLive }).__built = builtLive
  }, [])

  return (
    <figure className="built-figure" aria-label={label}>
      {ready && !ready.webgl ? (
        <T as="p" value={ui.built.noWebgl} className="map-view-note--static" />
      ) : (
        <div ref={ref} className="built-view" data-model={id} data-active={active} aria-hidden="true">
          {ready?.webgl && active && <Model orbit={orbit} touch={ready.touch} calm={calm || reduced} />}
          {!ready && <T as="p" value={ui.built.loading} className="map-view-note" />}
        </div>
      )}
      {children}
      <figcaption className="map-figcaption">
        {hint}
        {ready?.webgl && ready.touch && (
          <button type="button" className="map-orbit-toggle" aria-pressed={orbitOn} onClick={() => setOrbitOn((v) => !v)}>
            <T value={ui.built.orbit} />
          </button>
        )}
      </figcaption>
    </figure>
  )
}
