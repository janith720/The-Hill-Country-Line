import { STAMP_ART_SCALE, STAMP_ART_SIZE, STAMP_STROKE, STAMP_TILT, stampArt, TICKET_COLORS } from './stampArt'

/**
 * The souvenir ticket as a PNG (PROMPT.md §12), drawn on a plain 2D canvas: the layout maths and the drawing are
 * pure, taking any CanvasRenderingContext2D-like object, so they can be unit tested without a browser. The design
 * follows the ticket on the page (src/components/ticket/Ticket.tsx): a buff card with rounded corners, an inner rule,
 * the route in three scripts, the name and the date the ticket was made, a row of diamonds (an ornament, not a
 * number), the five stamps and "Souvenir · not valid for travel". Fixed colours, so it looks the same in light and
 * dark mode. No logo, crest, barcode, QR code, fare or class.
 */

export type TicketSize = 'story' | 'square'

export const TICKET_SIZES: Record<TicketSize, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
}

export type Rect = { x: number; y: number; w: number; h: number }
export type FontRole = 'display' | 'sans' | 'sinhala' | 'tamil'

/** One line of text: its baseline position, alignment, font and the width it must fit in. */
export type TextSlot = {
  x: number
  y: number
  size: number
  weight: number
  role: FontRole
  align: 'left' | 'center'
  maxWidth: number
  color: 'ink' | 'soft' | 'cream'
  caps?: boolean
  tracking?: number
}

export type StampSlot = { cx: number; cy: number; r: number }

export type TicketLayout = {
  width: number
  height: number
  card: Rect & { r: number }
  /** Inset of the inner rule from the card edge. */
  inset: number
  header: TextSlot
  headerSi: TextSlot
  ornamentY: number
  routeEn: TextSlot
  routeSi: TextSlot
  routeTa: TextSlot
  nameLabel: TextSlot
  name: TextSlot
  nameLine: { x1: number; x2: number; y: number }
  dateLabel: TextSlot
  date: TextSlot
  stamps: StampSlot[]
  souvenirEn: TextSlot
  souvenirSi: TextSlot
  /** Brass rules across the card. */
  rules: { x1: number; x2: number; y: number; double?: boolean }[]
  /** Story only: the site name under the card. */
  footer?: TextSlot
}

const slot = (s: Partial<TextSlot> & Pick<TextSlot, 'x' | 'y' | 'size' | 'maxWidth'>): TextSlot => ({
  weight: 400,
  role: 'sans',
  align: 'center',
  color: 'ink',
  ...s,
})

/** Where everything goes, for one of the two PNG sizes. */
export function ticketLayout(size: TicketSize): TicketLayout {
  const { width, height } = TICKET_SIZES[size]
  if (size === 'story') {
    const card = { x: 90, y: 150, w: 900, h: 1600, r: 40 }
    const cx = card.x + card.w / 2
    const inner = card.w - 160
    const y = (dy: number) => card.y + dy
    const r = 112
    const gapX = 250
    return {
      width,
      height,
      card,
      inset: 22,
      header: slot({ x: cx, y: y(112), size: 30, weight: 600, maxWidth: inner, caps: true, tracking: 6 }),
      headerSi: slot({ x: cx, y: y(170), size: 38, weight: 600, role: 'display', maxWidth: inner }),
      ornamentY: y(236),
      routeEn: slot({ x: cx, y: y(352), size: 80, weight: 700, role: 'display', maxWidth: inner }),
      routeSi: slot({ x: cx, y: y(450), size: 66, weight: 700, role: 'display', maxWidth: inner }),
      routeTa: slot({ x: cx, y: y(530), size: 44, weight: 600, role: 'tamil', maxWidth: inner }),
      nameLabel: slot({ x: cx, y: y(646), size: 26, weight: 600, color: 'soft', maxWidth: inner, caps: true, tracking: 4 }),
      name: slot({ x: cx, y: y(722), size: 60, weight: 600, role: 'display', maxWidth: inner }),
      nameLine: { x1: card.x + 150, x2: card.x + card.w - 150, y: y(746) },
      dateLabel: slot({ x: cx, y: y(818), size: 26, weight: 600, color: 'soft', maxWidth: inner, caps: true, tracking: 4 }),
      date: slot({ x: cx, y: y(880), size: 44, weight: 600, role: 'display', maxWidth: inner }),
      stamps: [
        { cx: cx - gapX, cy: y(1060), r },
        { cx, cy: y(1060), r },
        { cx: cx + gapX, cy: y(1060), r },
        { cx: cx - gapX / 2, cy: y(1300), r },
        { cx: cx + gapX / 2, cy: y(1300), r },
      ],
      souvenirEn: slot({ x: cx, y: y(1494), size: 34, weight: 700, maxWidth: inner, caps: true, tracking: 3 }),
      souvenirSi: slot({ x: cx, y: y(1546), size: 32, weight: 600, role: 'sinhala', maxWidth: inner }),
      rules: [
        { x1: card.x + 60, x2: card.x + card.w - 60, y: y(200), double: true },
        { x1: card.x + 60, x2: card.x + card.w - 60, y: y(590) },
        { x1: card.x + 60, x2: card.x + card.w - 60, y: y(1440), double: true },
      ],
      footer: slot({ x: cx, y: 1842, size: 30, weight: 500, maxWidth: inner, tracking: 2, color: 'cream' }),
    }
  }
  const card = { x: 60, y: 60, w: 960, h: 960, r: 36 }
  const cx = card.x + card.w / 2
  const inner = card.w - 120
  const y = (dy: number) => card.y + dy
  const r = 78
  const step = 172
  const half = (card.w - 120) / 4
  return {
    width,
    height,
    card,
    inset: 20,
    header: slot({ x: cx, y: y(78), size: 26, weight: 600, maxWidth: inner, caps: true, tracking: 5 }),
    headerSi: slot({ x: cx, y: y(124), size: 30, weight: 600, role: 'display', maxWidth: inner }),
    // Clear of the double rule above (y 148) and the route below; drawn at the story ticket's size.
    ornamentY: y(186),
    routeEn: slot({ x: cx, y: y(262), size: 64, weight: 700, role: 'display', maxWidth: inner }),
    routeSi: slot({ x: cx, y: y(336), size: 52, weight: 700, role: 'display', maxWidth: inner }),
    routeTa: slot({ x: cx, y: y(396), size: 36, weight: 600, role: 'tamil', maxWidth: inner }),
    nameLabel: slot({ x: cx - half, y: y(472), size: 22, weight: 600, color: 'soft', maxWidth: half * 2 - 40, caps: true, tracking: 3 }),
    name: slot({ x: cx - half, y: y(530), size: 44, weight: 600, role: 'display', maxWidth: half * 2 - 40 }),
    nameLine: { x1: card.x + 80, x2: cx - 20, y: y(550) },
    dateLabel: slot({ x: cx + half, y: y(472), size: 22, weight: 600, color: 'soft', maxWidth: half * 2 - 40, caps: true, tracking: 3 }),
    date: slot({ x: cx + half, y: y(530), size: 40, weight: 600, role: 'display', maxWidth: half * 2 - 40 }),
    stamps: [-2, -1, 0, 1, 2].map((i) => ({ cx: cx + i * step, cy: y(682), r })),
    souvenirEn: slot({ x: cx, y: y(852), size: 28, weight: 700, maxWidth: inner, caps: true, tracking: 3 }),
    souvenirSi: slot({ x: cx, y: y(900), size: 26, weight: 600, role: 'sinhala', maxWidth: inner }),
    rules: [
      { x1: card.x + 50, x2: card.x + card.w - 50, y: y(148), double: true },
      { x1: card.x + 50, x2: card.x + card.w - 50, y: y(428) },
      { x1: card.x + 50, x2: card.x + card.w - 50, y: y(800), double: true },
    ],
  }
}

/** The words on the ticket, already in the chosen language. Stamp names are in route order. */
export type TicketData = {
  header: string
  headerSi: string
  routeEn: string
  routeSi: string
  routeTa: string
  nameLabel: string
  name: string
  dateLabel: string
  date: string
  souvenirEn: string
  souvenirSi: string
  footer: string
  stamps: { slug: string; name: string; collected: boolean }[]
}

/** CSS font-family lists for each role (read from the next/font CSS variables in the browser). */
export type TicketFonts = Record<FontRole, string>

/** The parts of CanvasRenderingContext2D the drawing uses. */
export type TicketCtx = Pick<
  CanvasRenderingContext2D,
  | 'fillStyle'
  | 'strokeStyle'
  | 'lineWidth'
  | 'lineCap'
  | 'lineJoin'
  | 'font'
  | 'textAlign'
  | 'textBaseline'
  | 'globalAlpha'
  | 'save'
  | 'restore'
  | 'translate'
  | 'rotate'
  | 'scale'
  | 'beginPath'
  | 'moveTo'
  | 'lineTo'
  | 'arc'
  | 'roundRect'
  | 'closePath'
  | 'fill'
  | 'stroke'
  | 'fillRect'
  | 'fillText'
  | 'measureText'
  | 'setLineDash'
> & { letterSpacing?: string }

/** Turns SVG path data into something `fill`/`stroke` accept (a Path2D in the browser). */
export type MakePath = (d: string) => Path2D

/** A CSS font shorthand. */
export const fontString = (s: Pick<TextSlot, 'weight' | 'size' | 'role'>, fonts: TicketFonts, size = s.size): string =>
  `${s.weight} ${size}px ${fonts[s.role]}`

/** The largest size, from `s.size` down to 60% of it, at which `text` fits `s.maxWidth`. */
export function fitSize(ctx: Pick<TicketCtx, 'font' | 'measureText'>, text: string, s: TextSlot, fonts: TicketFonts): number {
  const min = Math.round(s.size * 0.6)
  for (let size = s.size; size > min; size -= 2) {
    ctx.font = fontString(s, fonts, size)
    if (ctx.measureText(text).width <= s.maxWidth) return size
  }
  return min
}

/** Sinhala or Tamil: letter-spacing would pull their letters and vowel signs apart, so they get none. */
export const isIndic = (text: string): boolean => /[\u0B80-\u0BFF\u0D80-\u0DFF]/.test(text)

function drawText(ctx: TicketCtx, text: string, s: TextSlot, fonts: TicketFonts) {
  if (!text) return
  const shown = s.caps ? text.toUpperCase() : text
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = `${isIndic(shown) ? 0 : (s.tracking ?? 0)}px`
  const size = fitSize(ctx, shown, s, fonts)
  ctx.font = fontString(s, fonts, size)
  ctx.fillStyle = s.color === 'soft' ? TICKET_COLORS.inkSoft : s.color === 'cream' ? TICKET_COLORS.cream : TICKET_COLORS.ink
  ctx.textAlign = s.align
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(shown, s.x, s.y, s.maxWidth)
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '0px'
}

function line(ctx: TicketCtx, x1: number, y: number, x2: number, width: number, color: string) {
  ctx.beginPath()
  ctx.moveTo(x1, y)
  ctx.lineTo(x2, y)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

/** Seven small diamonds, alternately filled and open: a serial-like ornament that is not a number. */
export function ornamentDiamonds(cx: number, y: number, size: number): { x: number; y: number; s: number; filled: boolean }[] {
  return [-3, -2, -1, 0, 1, 2, 3].map((i) => ({ x: cx + i * size * 2.6, y, s: i === 0 ? size * 1.4 : size, filled: i % 2 === 0 }))
}

function drawOrnament(ctx: TicketCtx, cx: number, y: number, size: number) {
  ctx.lineWidth = 2
  ctx.strokeStyle = TICKET_COLORS.brass
  ctx.fillStyle = TICKET_COLORS.brass
  for (const d of ornamentDiamonds(cx, y, size)) {
    ctx.beginPath()
    ctx.moveTo(d.x, d.y - d.s)
    ctx.lineTo(d.x + d.s, d.y)
    ctx.lineTo(d.x, d.y + d.s)
    ctx.lineTo(d.x - d.s, d.y)
    ctx.closePath()
    if (d.filled) ctx.fill()
    else ctx.stroke()
  }
  line(ctx, cx - size * 12, y, cx - size * 9, 2, TICKET_COLORS.brass)
  line(ctx, cx + size * 9, y, cx + size * 12, 2, TICKET_COLORS.brass)
}

/**
 * One postmark: a double ring with the drawing in the middle and the station name across the bottom. Collected
 * stamps are inked and tilted; the rest are faint dashed outlines.
 */
export function drawStamp(
  ctx: TicketCtx,
  slot: StampSlot,
  stamp: TicketData['stamps'][number],
  fonts: TicketFonts,
  makePath: MakePath,
) {
  const art = stampArt.find((a) => a.slug === stamp.slug)
  const color = stamp.collected ? TICKET_COLORS.stamp : TICKET_COLORS.faint
  const { r } = slot
  ctx.save()
  ctx.translate(slot.cx, slot.cy)
  if (stamp.collected) ctx.rotate(((STAMP_TILT[stamp.slug as keyof typeof STAMP_TILT] ?? 0) * Math.PI) / 180)
  ctx.globalAlpha = stamp.collected ? 0.9 : 1
  ctx.strokeStyle = color
  ctx.fillStyle = color

  ctx.setLineDash(stamp.collected ? [] : [r * 0.09, r * 0.07])
  ctx.lineWidth = r * 0.045
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.lineWidth = r * 0.02
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2)
  ctx.stroke()

  if (art) {
    const sc = (r * STAMP_ART_SCALE) / STAMP_ART_SIZE
    ctx.save()
    ctx.translate(-(STAMP_ART_SIZE / 2) * sc, -(STAMP_ART_SIZE / 2) * sc - r * 0.14)
    ctx.scale(sc, sc)
    ctx.lineWidth = STAMP_STROKE
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const p of art.paths) {
      const path = makePath(p.d)
      if (p.fill) ctx.fill(path)
      ctx.stroke(path)
    }
    ctx.restore()
  }

  const nameSlot: TextSlot = slot2(r)
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = `${Math.round(r * 0.02)}px`
  const label = stamp.name.toUpperCase()
  const size = fitSize(ctx, label, nameSlot, fonts)
  ctx.font = fontString(nameSlot, fonts, size)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(label, 0, nameSlot.y, nameSlot.maxWidth)
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '0px'
  ctx.restore()
}

/** The station name's slot inside a stamp of radius r, relative to its centre. */
const slot2 = (r: number): TextSlot =>
  slot({ x: 0, y: r * 0.62, size: Math.round(r * 0.17), weight: 700, maxWidth: r * 1.3 })

/** Draw the whole ticket into a canvas of the layout's size. */
export function drawTicket(ctx: TicketCtx, layout: TicketLayout, data: TicketData, fonts: TicketFonts, makePath: MakePath) {
  const { card, inset } = layout
  ctx.save()
  ctx.fillStyle = TICKET_COLORS.backdrop
  ctx.fillRect(0, 0, layout.width, layout.height)

  // The card, with a soft shadow line and an inner rule like the edge of a printed card ticket.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'
  ctx.beginPath()
  ctx.roundRect(card.x + 6, card.y + 10, card.w, card.h, card.r)
  ctx.fill()
  ctx.fillStyle = TICKET_COLORS.card
  ctx.beginPath()
  ctx.roundRect(card.x, card.y, card.w, card.h, card.r)
  ctx.fill()
  ctx.strokeStyle = TICKET_COLORS.cardEdge
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(card.x + inset, card.y + inset, card.w - inset * 2, card.h - inset * 2, Math.max(4, card.r - inset))
  ctx.stroke()

  for (const r of layout.rules) {
    line(ctx, r.x1, r.y, r.x2, 3, TICKET_COLORS.brass)
    if (r.double) line(ctx, r.x1, r.y + 8, r.x2, 1.5, TICKET_COLORS.brass)
  }
  drawOrnament(ctx, card.x + card.w / 2, layout.ornamentY, 9)

  drawText(ctx, data.header, layout.header, fonts)
  drawText(ctx, data.headerSi, layout.headerSi, fonts)
  drawText(ctx, data.routeEn, layout.routeEn, fonts)
  drawText(ctx, data.routeSi, layout.routeSi, fonts)
  drawText(ctx, data.routeTa, layout.routeTa, fonts)
  drawText(ctx, data.nameLabel, layout.nameLabel, fonts)
  drawText(ctx, data.name, layout.name, fonts)
  ctx.setLineDash([2, 8])
  ctx.lineCap = 'round'
  line(ctx, layout.nameLine.x1, layout.nameLine.y, layout.nameLine.x2, 3, TICKET_COLORS.inkSoft)
  ctx.setLineDash([])
  drawText(ctx, data.dateLabel, layout.dateLabel, fonts)
  drawText(ctx, data.date, layout.date, fonts)

  layout.stamps.forEach((s, i) => {
    const stamp = data.stamps[i]
    if (stamp) drawStamp(ctx, s, stamp, fonts, makePath)
  })

  drawText(ctx, data.souvenirEn, layout.souvenirEn, fonts)
  drawText(ctx, data.souvenirSi, layout.souvenirSi, fonts)

  if (layout.footer) drawText(ctx, data.footer, layout.footer, fonts)
  ctx.restore()
}
