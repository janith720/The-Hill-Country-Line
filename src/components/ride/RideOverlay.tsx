'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { stationBySlug } from '@/data/line'
import { stationMoments } from '@/data/ride'
import { ui } from '@/data/ui'
import { useLang } from '@/lib/i18n'
import { fillTemplate, pick } from '@/lib/text'
import { captionOpacity, formatInt, momentAt } from '@/lib/rideHud'
import { readScrollProgress } from '@/lib/rideNav'
import { getRideServerSnapshot, getRideSnapshot, subscribeRide } from '@/lib/rideStore'
import { collect } from '@/lib/stamps'

/** Badulla is reached here: the footer and "End of the line" belong after it. */
const END_S = 0.95

type Ranged = { el: HTMLElement; s0: number; s1: number; o: number }

/**
 * The ride's on-screen conductor. One passive scroll listener (plus resize) reads s and writes straight to the DOM:
 * each caption's opacity (`--o`), the active station sign (`data-active`), and whether the end of the line is reached
 * (`data-end`, which reveals the footer). Station arrivals collect the stamp and are announced once through a single
 * polite live region; altitude changes never are. Renders only that live region.
 */
export function RideOverlay() {
  const liveRef = useRef<HTMLDivElement>(null)
  const lang = useLang()
  const langRef = useRef(lang)
  /** Re-checks which signs would run into their caption; set by the main effect, called on language change. */
  const fitRef = useRef<() => void>(() => {})
  const { calm } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)

  useEffect(() => {
    langRef.current = lang
    // After React has swapped the caption text.
    const raf = requestAnimationFrame(() => fitRef.current())
    return () => cancelAnimationFrame(raf)
  }, [lang])

  useEffect(() => {
    const track = document.querySelector<HTMLElement>('.ride-track')
    if (!track) return
    track.dataset.calm = calm ? 'true' : 'false'
  }, [calm])

  useEffect(() => {
    const track = document.querySelector<HTMLElement>('.ride-track')
    if (!track) return
    const ranged = (sel: string): Ranged[] =>
      Array.from(track.querySelectorAll<HTMLElement>(sel)).map((el) => ({
        el,
        s0: Number(el.dataset.s0),
        s1: Number(el.dataset.s1),
        o: -1,
      }))
    const captions = ranged('[data-caption]')
    const moments = new Map(
      Array.from(track.querySelectorAll<HTMLElement>('[data-moment]')).map((el) => [el.dataset.moment ?? '', el]),
    )

    // From here on, signs wait for their window and captions fade by s (without JS both simply scroll by).
    track.dataset.js = 'true'

    /**
     * Where a sign would run into a caption shown in the same window (short screens, long Sinhala lines), drop the
     * sign's story line (the caption carries the story), and if that is not enough, lift the sign. Measured in layout
     * (offsets within each full-screen pin), so the sign's rise transform does not matter. Low rate: on mount, resize,
     * strip resize and language change.
     */
    const footer = track.querySelector<HTMLElement>('.ride-footer')
    const fit = () => {
      // The end caption keeps clear of the footer above the strip, however tall a wrapped line makes it.
      if (footer) track.style.setProperty('--ride-footer-h', `${footer.offsetHeight}px`)
      for (const m of stationMoments) {
        const sec = moments.get(m.slug)
        const sign = sec?.querySelector<HTMLElement>('.station-sign')
        if (!sec || !sign) continue
        delete sec.dataset.tight
        let captionTop = Number.POSITIVE_INFINITY
        for (const c of captions) {
          if (c.s1 <= m.sStart || c.s0 >= m.sEnd) continue
          const box = c.el.querySelector<HTMLElement>('.ride-caption')
          if (box) captionTop = Math.min(captionTop, box.offsetTop)
        }
        const clashes = () => sign.offsetTop + sign.offsetHeight > captionTop - 8
        // First drop the story line; if it still clashes (very short screens), lift the sign under the controls.
        if (clashes()) sec.dataset.tight = 'line'
        if (clashes()) sec.dataset.tight = 'up'
      }
    }
    fitRef.current = fit
    fit()

    let active: string | null = null
    let first = true
    let end: boolean | null = null

    const update = () => {
      const s = readScrollProgress()

      for (const c of captions) {
        const o = Math.round(captionOpacity(s, c.s0, c.s1) * 1000) / 1000
        if (o === c.o) continue
        c.o = o
        c.el.style.setProperty('--o', String(o))
        c.el.dataset.on = o > 0.02 ? 'true' : 'false'
      }

      const m = momentAt(stationMoments, s)
      const slug = m?.slug ?? null
      if (slug !== active) {
        if (active) moments.get(active)?.removeAttribute('data-active')
        active = slug
        if (slug) {
          moments.get(slug)?.setAttribute('data-active', 'true')
          collect(slug)
          // Announce arrivals only, never on the first read (the page opening at a stop).
          if (!first) announce(slug)
        }
      }

      const atEnd = s > END_S
      if (atEnd !== end) {
        end = atEnd
        track.dataset.end = atEnd ? 'true' : 'false'
      }
      first = false
    }

    const announce = (slug: string) => {
      const st = stationBySlug(slug)
      const el = liveRef.current
      if (!st || !el) return
      const l = langRef.current
      const msg = fillTemplate(ui.arriving, { name: pick(st.name, l).text, n: formatInt(st.elevation) })
      el.textContent = pick(msg, l).text
    }

    const onResize = () => {
      fit()
      update()
    }

    // The strip can grow (a wrapped Sinhala line) and push the captions up: fit again once its new height applies.
    let fitRaf = 0
    const strip = document.querySelector('.instrument-strip')
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(fitRaf)
      fitRaf = requestAnimationFrame(fit)
    })
    if (strip) ro.observe(strip)
    if (footer) ro.observe(footer)

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      fitRef.current = () => {}
      ro.disconnect()
      cancelAnimationFrame(fitRaf)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', onResize)
      delete track.dataset.js
      delete track.dataset.end
      track.style.removeProperty('--ride-footer-h')
    }
  }, [])

  return <div ref={liveRef} role="status" aria-live="polite" aria-atomic="true" className="sr-only" lang={lang} />
}
