/**
 * Shared drawing for the generated images (Open Graph and the Apple touch icon): the brand colours, the brass arch
 * and a simple hill with a train on the brass line. Plain JSX with inline styles, as ImageResponse needs.
 */

export const OG_SIZE = { width: 1200, height: 630 }

export const C = {
  night: '#0f1a1c',
  pine: '#1d3331',
  cream: '#f3ead6',
  ink: '#1b2422',
  brass: '#d9a441',
  soft: '#b9c2b6',
} as const

/** The favicon's arch (one span of a bridge), in a 32-unit box. */
export const ARCH_PATH = 'M4 8h24v4h-1.5v14h-6v-6.5a4.5 4.5 0 0 0-9 0V26h-6V12H4z'

/** Layered hills, the brass line and a small train, across the foot of a 1200 x 630 image. */
export function HillsAndTrain({ trainX = 720 }: { trainX?: number }) {
  return (
    <svg width="1200" height="260" viewBox="0 0 1200 260" style={{ position: 'absolute', left: 0, bottom: 0 }}>
      <path d="M0 260 L0 120 C 160 60, 300 40, 460 90 S 760 150, 900 80 S 1120 40, 1200 70 L1200 260 Z" fill="#17282a" />
      <path d="M0 260 L0 170 C 200 120, 380 110, 560 150 S 900 190, 1200 130 L1200 260 Z" fill={C.pine} />
      <path d="M0 196 C 260 186, 520 192, 760 186 S 1060 180, 1200 184" fill="none" stroke={C.brass} strokeWidth="3" />
      <g transform={`translate(${trainX} 163)`}>
        <rect x="0" y="0" width="64" height="26" rx="5" fill={C.cream} opacity="0.75" />
        <rect x="70" y="0" width="64" height="26" rx="5" fill={C.cream} opacity="0.85" />
        <rect x="140" y="-1" width="62" height="27" rx="5" fill={C.cream} />
        <rect x="0" y="15" width="202" height="3" fill={C.brass} />
      </g>
    </svg>
  )
}
