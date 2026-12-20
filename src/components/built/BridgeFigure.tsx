'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { ui } from '@/data/ui'
import { builtLive, sectionProgress } from '@/lib/builtModels'
import { T, useT } from '@/lib/i18n'
import { useReducedMotion } from '@/lib/motion'
import { getRideServerSnapshot, getRideSnapshot, subscribeRide } from '@/lib/rideStore'
import { ModelFigure } from './ModelFigure'

/**
 * Chapter 2's figure: the Nine Arch Bridge, assembling itself as the figure scrolls up the screen. An
 * IntersectionObserver turns a passive scroll listener on while the chapter is near the screen; the listener writes the
 * progress into builtLive (no React state per frame) and asks the canvas for a frame. Calm mode or reduced motion:
 * fully assembled.
 */
export function BridgeFigure() {
  const t = useT()
  const marker = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const { calm } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)
  const still = calm || reduced

  useEffect(() => {
    const figure = marker.current?.closest('figure')
    const section = marker.current?.closest('section')
    if (!figure || !section) return
    const write = () => {
      const r = figure.getBoundingClientRect()
      builtLive.bridgeP = still ? 1 : sectionProgress(r.top, window.innerHeight)
      builtLive.invalidate?.()
    }
    write()
    if (still) return
    let listening = false
    const io = new IntersectionObserver(([entry]) => {
      const on = !!entry?.isIntersecting
      if (on && !listening) window.addEventListener('scroll', write, { passive: true })
      if (!on && listening) window.removeEventListener('scroll', write)
      listening = on
      write()
    })
    io.observe(section)
    window.addEventListener('resize', write)
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', write)
      window.removeEventListener('resize', write)
    }
  }, [still])

  return (
    <ModelFigure id="bridge" label={t(ui.built.bridgeFigure)} hint={<T value={ui.built.bridgeHint} />}>
      <span ref={marker} hidden />
    </ModelFigure>
  )
}
