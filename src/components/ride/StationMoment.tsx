import Link from 'next/link'
import type { CSSProperties } from 'react'
import { roundElevation, roundKm, stationBySlug } from '@/data/line'
import type { StationMoment as StationMomentData } from '@/data/types'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { fillTemplate } from '@/lib/text'
import { formatInt } from '@/lib/rideHud'
import { SignPlate } from '../StationSign'

/**
 * A station moment (PROMPT.md §6 On screen): during the stop's dwell window the trilingual enamel sign rises, with
 * height, distance from Colombo, one line of story and "Step off here". Server-rendered in the page flow, like the
 * captions, so they read without JavaScript. Each section carries the stop's `id`, so `/#slug` anchors land in its
 * dwell window (RideScroll then parks the train at the dwell centre). RideOverlay marks the active one (`data-active`)
 * and collects its stamp; CSS does the slow rise, or a plain fade in calm mode.
 */
export function StationMomentSection({ moment: m }: { moment: StationMomentData }) {
  const st = stationBySlug(m.slug)
  if (!st) return null
  const name = st.name
  return (
    <section
      id={m.slug}
      data-moment={m.slug}
      data-s0={m.sStart}
      data-s1={m.sEnd}
      aria-labelledby={`${m.slug}-sign`}
      className="ride-range ride-moment"
      style={{ '--s0': m.sStart, '--s1': m.sEnd } as CSSProperties}
    >
      <div className="ride-pin ride-pin--sign">
        <div className="station-sign">
          <SignPlate name={name} heading="h2" id={`${m.slug}-sign`} />
          <div className="station-sign-body">
            <p className="station-sign-figures">
              <T value={fillTemplate(ui.sign.height, { n: formatInt(roundElevation(st.elevation)) })} />
              <T value={fillTemplate(ui.sign.distance, { n: formatInt(roundKm(st.km)) })} />
            </p>
            <p className="station-sign-figures-short" aria-hidden="true">
              <T value={fillTemplate(ui.sign.short, { h: formatInt(roundElevation(st.elevation)), k: formatInt(roundKm(st.km)) })} />
            </p>
            <T as="p" value={m.line} className="station-sign-line" />
            <Link href={`/station/${m.slug}`} className="station-sign-cta">
              <T value={ui.sign.stepOff} />
              <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
                <path d="M1 6h13M9 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
