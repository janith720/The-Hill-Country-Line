import { ornamentDiamonds } from '@/lib/ticketDraw'
import { STAMP_ART_SCALE, STAMP_ART_SIZE, STAMP_STROKE, STAMP_TILT, stampArtFor, TICKET_COLORS } from '@/lib/stampArt'

const R = 56

/**
 * One postmark on the page, the same geometry as `drawStamp` in src/lib/ticketDraw.ts (radius 56 in a 120 box): a
 * double ring, the drawing from stampArt.ts and the station name across the bottom. Collected: inked and tilted.
 * Not collected: a faint dashed outline. Decorative; the state is given in text by the caller.
 */
export function StampMark({ slug, name, collected }: { slug: string; name: string; collected: boolean }) {
  const art = stampArtFor(slug)
  const color = collected ? TICKET_COLORS.stamp : TICKET_COLORS.faint
  const tilt = collected ? (STAMP_TILT[slug as keyof typeof STAMP_TILT] ?? 0) : 0
  const sc = (R * STAMP_ART_SCALE) / STAMP_ART_SIZE
  return (
    <svg viewBox="-60 -60 120 120" className="stamp-mark" aria-hidden="true" focusable="false" data-collected={collected}>
      <g transform={`rotate(${tilt})`} opacity={collected ? 0.9 : 1} stroke={color} fill="none">
        <circle r={R} strokeWidth={R * 0.045} strokeDasharray={collected ? undefined : `${R * 0.09} ${R * 0.07}`} />
        <circle r={R * 0.86} strokeWidth={R * 0.02} />
        {art && (
          <g
            transform={`translate(${-(STAMP_ART_SIZE / 2) * sc} ${-(STAMP_ART_SIZE / 2) * sc - R * 0.14}) scale(${sc})`}
            strokeWidth={STAMP_STROKE}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {art.paths.map((p, i) => (
              <path key={i} d={p.d} fill={p.fill ? color : 'none'} />
            ))}
          </g>
        )}
        <text
          y={R * 0.62}
          textAnchor="middle"
          fill={color}
          stroke="none"
          className="stamp-mark-name"
          fontSize={Math.round(R * 0.17)}
          letterSpacing={Math.round(R * 0.02)}
        >
          {name.toUpperCase()}
        </text>
      </g>
    </svg>
  )
}

/** The row of diamonds on the ticket: an ornament that looks a little like a serial, but is not a number. */
export function TicketOrnament() {
  const s = 4
  return (
    <svg viewBox="-60 -8 120 16" className="ticket-ornament" aria-hidden="true" focusable="false">
      <g stroke={TICKET_COLORS.brass} fill="none" strokeWidth="1.2">
        <path d={`M${-s * 12} 0H${-s * 9}M${s * 9} 0H${s * 12}`} />
        {ornamentDiamonds(0, 0, s).map((d, i) => (
          <path
            key={i}
            d={`M${d.x} ${d.y - d.s}L${d.x + d.s} ${d.y}L${d.x} ${d.y + d.s}L${d.x - d.s} ${d.y}Z`}
            fill={d.filled ? TICKET_COLORS.brass : 'none'}
          />
        ))}
      </g>
    </svg>
  )
}
