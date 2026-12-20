'use client'

import { useEffect, useRef, type MouseEvent, type RefObject } from 'react'
import { altitudeAt, coolerThanSeaLevel, kmAt, nextStopAt, roundElevation, roundKm, stopStations } from '@/data/line'
import { ui } from '@/data/ui'
import { withBase } from '@/lib/basePath'
import { T, useLang, useT } from '@/lib/i18n'
import { pick } from '@/lib/text'
import { formatInt, profilePath, profilePointAtU, profileX, profileY } from '@/lib/rideHud'
import { scrollToStop } from '@/lib/rideNav'
import { ride } from '@/lib/rideStore'

const VIEW_W = 1000
const VIEW_H = 100
const PATH = profilePath(VIEW_W, VIEW_H)
const AREA = `${PATH} L${VIEW_W} ${VIEW_H} L0 ${VIEW_H} Z`

/** Stops closer than this (fraction of the profile width) get narrower tap targets on phones. */
const CLOSE_X = 0.12

const STOPS = stopStations.map((st, i, all) => {
  const x = profileX(st.km)
  const near = (o: (typeof all)[number] | undefined) => o !== undefined && Math.abs(profileX(o.km) - x) < CLOSE_X
  return {
    slug: st.slug ?? st.id,
    name: st.name,
    u: st.u,
    x,
    y: profileY(st.elevation),
    elevation: roundElevation(st.elevation),
    close: near(all[i - 1]) || near(all[i + 1]),
  }
})

/** Values at u = 0, rendered on the server so the strip reads before (or without) JavaScript. */
const INITIAL = {
  alt: formatInt(roundElevation(altitudeAt(0))),
  km: formatInt(roundKm(kmAt(0))),
  cool: String(coolerThanSeaLevel(altitudeAt(0))),
  next: nextStopAt(0)?.name.en ?? '',
}

/**
 * The instrument strip (PROMPT.md §6 On screen): the elevation profile of the v1 line from the real figures, drawn as
 * the thin brass route line, each stop a real link, a small train marker, and the altitude, distance from Colombo, next
 * station and an estimated temperature difference. Everything fast is written to the DOM from a rAF loop, never React
 * state. The figures come from line.ts by the train's u, never from scene coordinates.
 */
export function InstrumentStrip() {
  const lang = useLang()
  const t = useT()
  const markerRef = useRef<HTMLDivElement>(null)
  const altRef = useRef<HTMLSpanElement>(null)
  const kmRef = useRef<HTMLSpanElement>(null)
  const coolRef = useRef<HTMLSpanElement>(null)
  const nextRef = useRef<HTMLSpanElement>(null)
  const linksRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const langRef = useRef(lang)

  useEffect(() => {
    langRef.current = lang
  }, [lang])

  useEffect(() => {
    let raf = 0
    // Last written values; NaN / '' force a write (first frame, language change).
    let lastU = Number.NaN
    let lastAlt = Number.NaN
    let lastKm = Number.NaN
    let lastCool = Number.NaN
    let lastNext = '\u0000'
    let lastLang = ''
    let lastCurrent: string | null | undefined
    const pt = { x: 0, y: 0 }
    const links = linksRef.current ? Array.from(linksRef.current.querySelectorAll<HTMLAnchorElement>('a[data-slug]')) : []

    const tick = () => {
      raf = requestAnimationFrame(tick)
      // Before the scene's first frame (or without WebGL) the train is wherever the scroll says.
      const u = ride.frames > 0 || ride.parkedU !== null ? ride.trainU : ride.targetU
      const l = langRef.current
      const langChanged = l !== lastLang
      lastLang = l
      if (u === lastU && !langChanged) return
      lastU = u

      profilePointAtU(u, pt)
      markerRef.current?.style.setProperty('transform', `translate(${(pt.x * 100).toFixed(3)}%, ${(pt.y * 100).toFixed(3)}%)`)

      const alt = roundElevation(altitudeAt(u))
      if (alt !== lastAlt && altRef.current) altRef.current.textContent = formatInt(alt)
      lastAlt = alt
      const km = roundKm(kmAt(u))
      if (km !== lastKm && kmRef.current) kmRef.current.textContent = formatInt(km)
      lastKm = km
      const cool = coolerThanSeaLevel(altitudeAt(u))
      if ((cool !== lastCool || langChanged) && coolRef.current) coolRef.current.textContent = String(cool)
      lastCool = cool

      const next = nextStopAt(u)
      const nextKey = next ? next.id : ''
      if ((nextKey !== lastNext || langChanged) && nextRef.current) {
        const shown = next ? pick(next.name, l) : pick(ui.strip.endOfLine, l)
        nextRef.current.textContent = shown.text
        nextRef.current.lang = shown.lang
      }
      lastNext = nextKey

      const current = STOPS.find((st) => Math.abs(st.u - u) < 0.0015)?.slug ?? null
      if (current !== lastCurrent) {
        lastCurrent = current
        for (const a of links) {
          if (a.dataset.slug === current) a.setAttribute('aria-current', 'location')
          else a.removeAttribute('aria-current')
        }
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Publish the strip's real height (it grows when a long line wraps), so captions and the footer stay above it.
  useEffect(() => {
    const el = navRef.current
    if (!el) return
    const root = document.documentElement
    const ro = new ResizeObserver(() => root.style.setProperty('--strip-total', `${el.offsetHeight}px`))
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty('--strip-total')
    }
  }, [])

  const onStop = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (scrollToStop(slug)) e.preventDefault()
  }

  return (
    <nav ref={navRef} aria-label={t(ui.strip.label)} className="instrument-strip">
      <div className="instrument-strip-inner">
        <div className="strip-profile">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            role="img"
            aria-label={t(ui.strip.profile)}
          >
            <path d={AREA} fill="var(--brass)" opacity="0.08" />
            <path d={PATH} fill="none" stroke="var(--brass)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <div ref={markerRef} className="strip-train" aria-hidden="true">
            <span />
          </div>
          <div ref={linksRef} className="absolute inset-0">
            {STOPS.map((st) => (
              <a
                key={st.slug}
                href={withBase(`/#${st.slug}`)}
                data-slug={st.slug}
                data-close={st.close ? 'true' : undefined}
                data-label={st.y > 0.5 ? 'above' : 'below'}
                onClick={(e) => onStop(e, st.slug)}
                className="strip-stop"
                style={{ left: `${st.x * 100}%`, top: `${st.y * 100}%` }}
              >
                <span className="strip-stop-dot" aria-hidden="true" />
                <span className="strip-stop-name">
                  <T value={st.name} />
                  <span className="sr-only">, {formatInt(st.elevation)} m</span>
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="strip-figures">
          <p className="strip-alt">
            <T value={ui.strip.altitude} className="strip-label" />
            <span className="strip-value">
              <span ref={altRef}>{INITIAL.alt}</span> m
            </span>
          </p>
          <p className="strip-next">
            <T value={ui.strip.next} className="strip-label" />
            <span ref={nextRef} lang="en" className="strip-value strip-value--name">
              {INITIAL.next}
            </span>
          </p>
          <p className="strip-minor">
            <span className="whitespace-nowrap">
              <span ref={kmRef}>{INITIAL.km}</span> km <T value={ui.strip.fromColombo} />
            </span>
            <span aria-hidden="true" className="strip-sep">
              ·
            </span>
            <CoolerText lang={lang} coolRef={coolRef} />
          </p>
        </div>
      </div>
    </nav>
  )
}

/** "about {n}°C cooler than sea level (estimate)", with {n} written by the strip's loop. */
function CoolerText({ lang, coolRef }: { lang: 'en' | 'si'; coolRef: RefObject<HTMLSpanElement | null> }) {
  const shown = pick(ui.strip.cooler, lang)
  const [before, after] = shown.text.split('{n}')
  return (
    <span lang={shown.lang}>
      {before}
      <span ref={coolRef}>{INITIAL.cool}</span>
      {after}
    </span>
  )
}
