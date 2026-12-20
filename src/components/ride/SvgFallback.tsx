'use client'

import { useLayoutEffect, useRef } from 'react'
import { sToU, uToS } from '@/lib/pacing'
import { readScrollProgress } from '@/lib/rideNav'
import { getRideSnapshot, ride } from '@/lib/rideStore'
import { createTheme, lerpTheme, themeValuesAtU, type RGB } from '@/lib/themes'

/**
 * The ride without WebGL (PROMPT.md §7 Loading and fallback): illustrated hill layers in the current theme's colours,
 * a sky gradient, stars at night, and a train standing on its line. The land moves gently with scroll (parallax by
 * s, off in calm mode); the colours follow the theme by s and the Night train. Everything else on the ride is DOM and
 * works as usual. Contains no three.js. Written straight to the DOM from a rAF loop that only works when s or the
 * night blend changed.
 */

const W = 2200
const LAYERS = [
  { base: 300, amp: 70, k: 0.12, f: 0.22, seed: 3 },
  { base: 345, amp: 58, k: 0.25, f: 0.4, seed: 11 },
  { base: 390, amp: 46, k: 0.42, f: 0.58, seed: 23 },
  { base: 432, amp: 32, k: 0.62, f: 0.78, seed: 37 },
] as const
/** How far (viewBox units) the nearest layer moves over the whole ride. */
const SHIFT = 1200
const TRACK_Y = 470
/** Scene units per unit of u (the curve is about 1000 units long; track.ts holds the exact length but imports three). */
const TRACK_UNITS = 1000

/** A smooth ridge line from a few summed sines (deterministic, built once). */
function ridgePath(base: number, amp: number, seed: number): string {
  const pts: string[] = []
  for (let x = 0; x <= W; x += 20) {
    const y =
      base -
      amp *
        (0.55 * Math.sin(x / (170 + seed * 3) + seed) +
          0.3 * Math.sin(x / (73 + seed) + seed * 1.7) +
          0.15 * Math.sin(x / (31 + seed * 0.5) + seed * 2.3))
    pts.push(`${x} ${y.toFixed(1)}`)
  }
  return `M0 600 L${pts.join(' L')} L${W} 600 Z`
}

const PATHS = LAYERS.map((l) => ridgePath(l.base, l.amp, l.seed))
const BANK = `M0 600 L0 ${TRACK_Y + 4} ${Array.from({ length: 23 }, (_, i) => `L${i * 100} ${TRACK_Y + 4 + (i % 2) * 3}`).join(' ')} L${W} ${TRACK_Y + 4} L${W} 600 Z`
const SLEEPERS = Array.from({ length: Math.floor(W / 16) }, (_, i) => `M${i * 16} ${TRACK_Y + 0.5}v4`).join('')
/** Gently curved bands across the ground below the art, widening toward the viewer (contour rows of tea). */
const GROUND_ROWS = Array.from({ length: 9 }, (_, i) => {
  const y0 = 8 + i * i * 4.6
  const h = 3 + i * 2.2
  const xs = Array.from({ length: 11 }, (_, k) => k * 100)
  const top = xs.map((x, k) => `${x} ${(y0 + 6 * Math.sin(k * 0.9 + i)).toFixed(1)}`)
  const bottom = xs.map((x, k) => `${x} ${(y0 + h + 6 * Math.sin(k * 0.9 + 0.4 + i)).toFixed(1)}`).reverse()
  return `M${top.join(' L')} L${bottom.join(' L')} Z`
})
const frac = (v: number) => v - Math.floor(v)
const STARS = Array.from({ length: 52 }, (_, i) => ({
  x: frac(Math.sin(i * 12.9898 + 1) * 43758.5453) * 1000,
  y: 16 + frac(Math.sin(i * 78.233 + 2) * 12543.1) * 250,
  r: i % 6 === 0 ? 1.5 : 0.9,
}))

const day = createTheme()
const night = createTheme()
const mixed = createTheme()
/** Land colour before haze: a dark tea green. */
const LAND: RGB = [0.16, 0.27, 0.19]

const css = (c: RGB) => `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)})`
const mix = (a: RGB, b: RGB, t: number, out: RGB): RGB => {
  out[0] = a[0] + (b[0] - a[0]) * t
  out[1] = a[1] + (b[1] - a[1]) * t
  out[2] = a[2] + (b[2] - a[2]) * t
  return out
}
const scratch: RGB = [0, 0, 0]
const land: RGB = [0, 0, 0]

export default function SvgFallback({ parkedU }: { parkedU: number | null }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const groupRefs = useRef<(SVGGElement | null)[]>([])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const st = { s: -1, night: -1, mix: getRideSnapshot().night, calm: false, lastU: -1, last: performance.now() }

    const paint = () => {
      const u = parkedU ?? sToU(st.s)
      themeValuesAtU(u, false, day)
      themeValuesAtU(u, true, night)
      lerpTheme(day, night, st.mix, mixed)
      root.style.setProperty('--fb-sky-top', css(mixed.skyTop))
      root.style.setProperty('--fb-sky-mid', css(mixed.skyMid))
      root.style.setProperty('--fb-sky-horizon', css(mixed.skyHorizon))
      // Land: dark green lit by the theme's light, hazed toward the fog colour with distance.
      const lit = 0.45 + 0.4 * Math.min(1, mixed.lightIntensity)
      mix(LAND, mixed.lightColor, 0.12, land)
      land[0] *= lit
      land[1] *= lit
      land[2] *= lit
      // Thin fog (the ridges, Ella) hazes the far hills less than medium or dense fog, so they keep their green.
      const haze = Math.min(1, Math.max(0.45, mixed.fogDensity / 0.008))
      for (let i = 0; i < LAYERS.length; i++) {
        root.style.setProperty(`--fb-l${i}`, css(mix(mixed.fogColor, land, 1 - (1 - LAYERS[i]!.f) * haze, scratch)))
      }
      root.style.setProperty('--fb-bank', css(mix(land, [0.03, 0.05, 0.05], 0.35, scratch)))
      root.style.setProperty('--fb-stars', String(Math.min(1, mixed.stars) * st.mix))
      root.style.setProperty('--fb-lamps', String(Math.max(st.mix, mixed.lamps * 0.6)))
      const shift = st.calm ? 0 : (parkedU === null ? st.s : uToS(parkedU)) * SHIFT
      for (let i = 0; i <= LAYERS.length; i++) {
        const k = i < LAYERS.length ? LAYERS[i]!.k : 1
        groupRefs.current[i]?.setAttribute('transform', `translate(${(-shift * k).toFixed(1)} 0)`)
      }
    }

    let raf = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const snap = getRideSnapshot()
      const dt = Math.min(0.1, (now - st.last) / 1000)
      st.last = now
      const s = parkedU === null ? readScrollProgress() : uToS(parkedU)
      // The Night train eases over about 2 s (0.8 s in calm mode), as in the 3D scene.
      let m = st.mix
      if (m !== snap.night) {
        const step = dt / (snap.calm ? 0.8 : 2)
        m = snap.night > m ? Math.min(snap.night, m + step) : Math.max(snap.night, m - step)
      }
      // Keep the store's train position and speed in step, for the strip and the sound.
      const u = parkedU ?? sToU(s)
      if (st.lastU >= 0 && dt > 0) ride.speed = ride.speed * 0.8 + (((u - st.lastU) * TRACK_UNITS) / dt) * 0.2
      if (Math.abs(ride.speed) < 0.05) ride.speed = 0
      st.lastU = u
      ride.trainU = u
      ride.nightMix = m
      if (s === st.s && m === st.mix && snap.calm === st.calm) return
      st.s = s
      st.mix = m
      st.calm = snap.calm
      paint()
    }
    // The first paint is correct before any frame runs (hidden tabs barely run rAF).
    st.s = parkedU === null ? readScrollProgress() : uToS(parkedU)
    st.calm = getRideSnapshot().calm
    paint()
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [parkedU])

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="svg-fallback"
      data-testid="svg-fallback"
      data-parked={parkedU !== null ? 'true' : undefined}
    >
      {/* Below the art on tall screens and station pages: the near slope, in rows of tea, not a flat band. */}
      <div className="svg-fallback-ground">
        <svg viewBox="0 0 1000 400" preserveAspectRatio="none" className="svg-fallback-rows">
          {GROUND_ROWS.map((d, i) => (
            <path key={i} d={d} fill={i % 2 ? '#000' : '#fff'} opacity={i % 2 ? 0.1 : 0.05} />
          ))}
        </svg>
      </div>
      <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" className="svg-fallback-art">
        <g style={{ opacity: 'var(--fb-stars)' }}>
          {STARS.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#f3ead6" />
          ))}
        </g>
        {PATHS.map((d, i) => (
          <g
            key={i}
            ref={(el) => {
              groupRefs.current[i] = el
            }}
          >
            <path d={d} style={{ fill: `var(--fb-l${i})` }} />
          </g>
        ))}
        <g
          ref={(el) => {
            groupRefs.current[LAYERS.length] = el
          }}
        >
          <path d={BANK} style={{ fill: 'var(--fb-bank)' }} />
          <path d={SLEEPERS} stroke="#0b1112" strokeOpacity="0.55" strokeWidth="2" />
          <path d={`M0 ${TRACK_Y + 0.5}H${W}`} stroke="#d9a441" strokeOpacity="0.75" strokeWidth="1.5" />
        </g>
        {/* The train: three carriages and the loco in front (heading right, toward Badulla), right of centre. */}
        <g transform={`translate(470 ${TRACK_Y - 19})`}>
          {[0, 38, 76, 114].map((x, i) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <rect width={i === 3 ? 34 : 35} height="17" rx="3" fill="#18263b" />
              <rect y="9" width={i === 3 ? 34 : 35} height="2.2" fill="#d9a441" opacity="0.8" />
              {i === 3 ? (
                <rect x="23" y="3" width="8" height="4.5" rx="1" fill="#ffd391" style={{ opacity: 'var(--fb-lamps)' }} />
              ) : (
                [4, 13, 22].map((wx) => (
                  <rect key={wx} x={wx} y="3" width="7" height="4.5" rx="1" fill="#ffd391" style={{ opacity: 'var(--fb-lamps)' }} />
                ))
              )}
              <circle cx="7" cy="18" r="2" fill="#0b1112" />
              <circle cx={i === 3 ? 27 : 28} cy="18" r="2" fill="#0b1112" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
