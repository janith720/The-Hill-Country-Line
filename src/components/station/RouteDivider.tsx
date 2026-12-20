import type { CSSProperties } from 'react'
import { stationBySlug } from '@/data/line'
import { profilePath, profileX, profileY } from '@/lib/rideHud'

const VIEW_W = 1000
const VIEW_H = 100
const PATH = profilePath(VIEW_W, VIEW_H)

/**
 * The section divider on station pages (PROMPT.md §14): the thin brass route line, drawn as the real elevation profile
 * of the line from Nanu Oya to Badulla, with this station's marker in its place. Decorative; the figures are in the
 * sign.
 */
export function RouteDivider({ slug }: { slug: string }) {
  const st = stationBySlug(slug)
  const marker = st ? ({ '--x': profileX(st.km), '--y': profileY(st.elevation) } as CSSProperties) : undefined
  return (
    <div className="route-divider" aria-hidden="true">
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" focusable="false">
        <path d={PATH} fill="none" stroke="var(--line)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {marker && <span className="route-divider-marker" style={marker} />}
    </div>
  )
}
