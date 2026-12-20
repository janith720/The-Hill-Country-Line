import { ImageResponse } from 'next/og'
import { site } from '@/data/site'
import { C, HillsAndTrain, OG_SIZE } from '@/lib/ogArt'

export const alt = 'Udarata: The Hill Country Line. A scroll-driven 3D train ride from Nanu Oya to Badulla.'
export const size = OG_SIZE
export const contentType = 'image/png'

/**
 * The site's Open Graph image (PROMPT.md §15): the name, one line, a drawn hill with the train on the brass line.
 * English only, in ImageResponse's default font: it does not shape Sinhala or Tamil reliably.
 */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          padding: '72px 80px',
          background: `linear-gradient(180deg, #0b1416 0%, ${C.night} 55%, #13241f 100%)`,
          color: C.cream,
        }}
      >
        <div style={{ display: 'flex', width: 120, height: 4, background: C.brass, marginBottom: 36 }} />
        <div style={{ display: 'flex', fontSize: 76, lineHeight: 1.08, letterSpacing: -1 }}>Udarata</div>
        <div style={{ display: 'flex', fontSize: 52, lineHeight: 1.15, marginTop: 6 }}>{site.siteName.en.replace('Udarata: ', '')}</div>
        <div style={{ display: 'flex', fontSize: 30, lineHeight: 1.4, marginTop: 28, color: C.soft, maxWidth: 820 }}>
          A scroll-driven 3D train ride through Sri Lanka’s hill country, from Nanu Oya to Badulla.
        </div>
        <HillsAndTrain />
      </div>
    ),
    { ...size },
  )
}
