import type { ReactNode } from 'react'
import { rideCaptions, stationMoments } from '@/data/ride'
import { CaptionSection } from './Captions'
import { StationMomentSection } from './StationMoment'

type Item = { s: number; order: number; node: ReactNode }

/**
 * Captions and station signs in ride order (by where their s range starts; a sign before a caption that starts with
 * it). Each places itself in the scroll track by s, so the order only matters for reading without JavaScript or CSS
 * and for screen readers: it runs as the ride does.
 */
export function RideTrack() {
  const items: Item[] = [
    ...stationMoments.map((m) => ({ s: m.sStart, order: 0, node: <StationMomentSection key={`m-${m.slug}`} moment={m} /> })),
    ...rideCaptions.map((c) => ({ s: c.sStart, order: 1, node: <CaptionSection key={`c-${c.id}`} caption={c} /> })),
  ]
  items.sort((a, b) => a.s - b.s || a.order - b.order)
  return <>{items.map((i) => i.node)}</>
}
