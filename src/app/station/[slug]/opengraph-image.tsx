import { ImageResponse } from 'next/og'
import { roundElevation, roundKm } from '@/data/line'
import { stationContentBySlug, stations } from '@/data/stations'
import { C, HillsAndTrain, OG_SIZE } from '@/lib/ogArt'

export const alt = 'A station sign on the Udarata hill country ride'
export const size = OG_SIZE
export const contentType = 'image/png'

/** The five stops, prerendered at build time like their pages. */
export function generateStaticParams() {
  return stations.map((s) => ({ slug: s.slug }))
}

const int = new Intl.NumberFormat('en-GB')

/**
 * A station's Open Graph image (PROMPT.md §15): the name on a cream enamel-style plate with its height and distance
 * (from src/data/line.ts), over the hills and the brass line. English only, in ImageResponse's default font: it does
 * not shape Sinhala or Tamil reliably.
 */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const st = stationContentBySlug(slug) ?? stations[0]!
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          paddingTop: 56,
          background: `linear-gradient(180deg, #0b1416 0%, ${C.night} 55%, #13241f 100%)`,
          color: C.ink,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: 760,
            padding: 12,
            borderRadius: 14,
            background: C.cream,
            boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              padding: '26px 36px 24px',
              border: `4px solid ${C.ink}`,
              borderRadius: 6,
            }}
          >
            <div style={{ display: 'flex', fontSize: 96, lineHeight: 1.05, letterSpacing: 4 }}>{st.name.en.toUpperCase()}</div>
            <div style={{ display: 'flex', width: '100%', height: 4, background: C.brass, margin: '20px 0 16px' }} />
            <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.35 }}>
              {`${int.format(roundElevation(st.elevation))} m above sea level`}
            </div>
            <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.35 }}>
              {`${int.format(roundKm(st.km))} km from Colombo Fort`}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', marginTop: 22, fontSize: 28, color: C.cream, letterSpacing: 1 }}>
          Udarata: The Hill Country Line
        </div>
        <HillsAndTrain trainX={860} />
      </div>
    ),
    { ...size },
  )
}
