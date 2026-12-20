'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { roundElevation, roundKm } from '@/data/line'
import type { Localized } from '@/data/types'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { mapStationById } from '@/lib/mapGeo'
import { useMapSelection } from '@/lib/mapStore'
import { formatInt } from '@/lib/rideHud'
import { fillTemplate } from '@/lib/text'
import { SignPlate } from '../StationSign'

/**
 * The selected station on /map (PROMPT.md §9): its name on an enamel plate (Sinhala, Tamil where known, English), its
 * height and distance, one line of text (a stop's tagline, or a neutral line for the others) and, for the five stops,
 * "Ride from here" and "Step off here".
 */
export function StationPanel({ taglines }: { taglines: Record<string, Localized> }) {
  const id = useMapSelection()
  const st = mapStationById(id)
  if (!st) return null
  const line =
    st.kind === 'stop' && st.slug ? taglines[st.slug] : st.kind === 'pass' ? ui.map.passLine : st.spur ? ui.map.spurLine : ui.map.laterLine

  return (
    <section className="map-panel" aria-labelledby="map-panel-name" data-testid="map-panel" data-station={st.id}>
      <T as="p" value={ui.map.selected} className="map-panel-label" />
      <div className="map-panel-plate">
        <SignPlate name={st.name} heading="h2" id="map-panel-name" />
      </div>
      <dl className="map-panel-figures">
        <div>
          <dt>
            <T value={ui.map.height} />
          </dt>
          <dd>
            <T value={fillTemplate(ui.map.metres, { n: formatInt(roundElevation(st.elevation)) })} />
          </dd>
        </div>
        <div>
          <dt>
            <T value={ui.map.distance} />
          </dt>
          <dd>
            {st.km === null ? (
              <T value={ui.map.branch} />
            ) : (
              <T value={fillTemplate(ui.map.km, { n: formatInt(roundKm(st.km)) })} />
            )}
          </dd>
        </div>
      </dl>
      {line && <T as="p" value={line} className="map-panel-line" />}
      {st.kind === 'stop' && st.slug && (
        <p className="map-panel-actions">
          <Link href={{ pathname: '/', hash: st.slug }} scroll={false} className="btn-primary">
            <T value={ui.map.rideFrom} />
          </Link>
          <Link href={`/station/${st.slug}` as Route} className="btn-outline">
            <T value={ui.sign.stepOff} />
          </Link>
        </p>
      )}
    </section>
  )
}
