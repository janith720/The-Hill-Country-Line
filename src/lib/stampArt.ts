import type { StopSlug } from '@/data/line'

/**
 * The five souvenir stamps (PROMPT.md §12): small original drawings, one per stop, as SVG path data in a 64 × 64 box.
 * The same strings feed the page's inline SVG (`<path d>`) and the PNG download (`new Path2D(d)`), so both show the
 * same drawing. Strokes are round-capped; `fill` marks the few solid shapes.
 */

export type StampPath = { d: string; fill?: boolean }
export type StampArt = { slug: StopSlug; motif: string; paths: readonly StampPath[] }

/** The drawing box. */
export const STAMP_ART_SIZE = 64
/** The drawing's width as a share of the stamp's radius (the same on the page and in the PNG). */
export const STAMP_ART_SCALE = 1.15
/** Stroke width in drawing units. */
export const STAMP_STROKE = 2.6

export const stampArt: readonly StampArt[] = [
  {
    // A tea leaf with its bud, for the tea country around Nanu Oya.
    slug: 'nanu-oya',
    motif: 'tea leaf',
    paths: [
      { d: 'M30 56C15 47 13 28 30 12C45 28 45 47 30 56Z' },
      { d: 'M30 56V20M30 44L22 36M30 35L23 28M30 44L38 36M30 35L37 28' },
      { d: 'M30 56C32 59 35 60 38 60' },
      { d: 'M44 22C44 14 48 9 53 7C54 13 51 19 44 22Z' },
    ],
  },
  {
    // A cloud over two lines of mist, for Pattipola, the highest station.
    slug: 'pattipola',
    motif: 'cloud',
    paths: [
      { d: 'M17 40C10 40 8 30 15 27C15 19 24 15 30 20C33 12 46 12 48 22C55 22 58 30 54 35C53 38 50 40 47 40Z' },
      { d: 'M10 48H38M44 48H54M16 55H48' },
    ],
  },
  {
    // Three arches of a viaduct on its piers, for the Nine Arch Bridge near Ella.
    slug: 'ella',
    motif: 'arch',
    paths: [
      { d: 'M5 22H59M5 27H59' },
      { d: 'M8 27V54M56 27V54' },
      { d: 'M8 54V40A8 8 0 0 1 24 40V54M24 40A8 8 0 0 1 40 40V54M40 40A8 8 0 0 1 56 40' },
      { d: 'M3 54H61' },
    ],
  },
  {
    // The line circling down and passing beneath itself, for the Demodara loop.
    slug: 'demodara',
    motif: 'loop',
    paths: [
      { d: 'M4 24H38C51 24 58 34 55 44C51 54 35 58 25 52C17 47 16 37 23 31' },
      { d: 'M23 31L27.5 27M32 22.5L40 15C42.5 12.5 45 11 49 11H60' },
      { d: 'M9 20V28M15 20V28M44 7V15M50 7V15' },
    ],
  },
  {
    // A railway hand lamp, for Badulla at the end of the line.
    slug: 'badulla',
    motif: 'lamp',
    paths: [
      { d: 'M28 15V11A4 4 0 0 1 36 11V15' },
      { d: 'M24 21H40L37 15H27Z' },
      { d: 'M22 21H42V46H22Z' },
      { d: 'M26.5 21V46M37.5 21V46' },
      { d: 'M32 27C28.5 32 29 38 32 40C35 38 35.5 32 32 27Z', fill: true },
      { d: 'M19 46H45V52H19Z' },
    ],
  },
]

export const stampArtFor = (slug: string): StampArt | undefined => stampArt.find((s) => s.slug === slug)

/** A small fixed tilt per stamp (degrees), so inked stamps look pressed by hand. Deterministic: same every render. */
export const STAMP_TILT: Readonly<Record<StopSlug, number>> = {
  'nanu-oya': -7,
  pattipola: 5,
  ella: -3,
  demodara: 8,
  badulla: -5,
}

/** Ticket colours, the same in light and dark mode (PROMPT.md §14): buff card, ink, brass, stamp ink. */
export const TICKET_COLORS = {
  backdrop: '#0f1a1c',
  cream: '#f3ead6',
  card: '#f1e3c2',
  cardEdge: '#d8c49a',
  ink: '#1b2422',
  inkSoft: '#4d5a55',
  brass: '#b9862b',
  brassLight: '#d9a441',
  stamp: '#2f4a7a',
  faint: 'rgba(27, 36, 34, 0.28)',
} as const
