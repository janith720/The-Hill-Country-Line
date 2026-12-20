import { ImageResponse } from 'next/og'
import { ARCH_PATH, C } from '@/lib/ogArt'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** The Apple touch icon (PROMPT.md §15): the favicon's brass arch on night green. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.night }}>
        <svg width="150" height="150" viewBox="0 0 32 32">
          <path d={ARCH_PATH} fill={C.brass} />
        </svg>
      </div>
    ),
    { ...size },
  )
}
