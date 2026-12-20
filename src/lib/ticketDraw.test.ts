import { describe, expect, it } from 'vitest'
import { stampArt } from './stampArt'
import {
  drawTicket,
  fitSize,
  type Rect,
  type TextSlot,
  type TicketCtx,
  type TicketData,
  type TicketFonts,
  ticketLayout,
  TICKET_SIZES,
  type TicketSize,
} from './ticketDraw'

const fonts: TicketFonts = { display: 'Display', sans: 'Sans', sinhala: 'Sinhala', tamil: 'Tamil' }

/** A recording stand-in for a 2D context: text is 0.55em wide per character. */
function fakeCtx() {
  const calls: { op: string; args: unknown[]; font?: string; fillStyle?: unknown }[] = []
  const state = {
    fillStyle: '' as unknown,
    strokeStyle: '' as unknown,
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    font: '10px sans-serif',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    letterSpacing: '0px',
  }
  const record = (op: string) => (...args: unknown[]) => {
    calls.push({ op, args, font: state.font, fillStyle: state.fillStyle })
  }
  const ctx = Object.assign(state, {
    save: record('save'),
    restore: record('restore'),
    translate: record('translate'),
    rotate: record('rotate'),
    scale: record('scale'),
    beginPath: record('beginPath'),
    moveTo: record('moveTo'),
    lineTo: record('lineTo'),
    arc: record('arc'),
    roundRect: record('roundRect'),
    closePath: record('closePath'),
    fill: record('fill'),
    stroke: record('stroke'),
    fillRect: record('fillRect'),
    fillText: record('fillText'),
    setLineDash: record('setLineDash'),
    measureText: (text: string) => {
      const size = Number(/(\d+)px/.exec(state.font)?.[1] ?? 10)
      return { width: text.length * size * 0.55 } as TextMetrics
    },
  })
  return { ctx: ctx as unknown as TicketCtx, calls }
}

const data = (over: Partial<TicketData> = {}): TicketData => ({
  header: 'Udarata · The Hill Country Line',
  headerSi: 'උඩරට දුම්රිය මග',
  routeEn: 'Nanu Oya → Badulla',
  routeSi: 'නානුඔය → බදුල්ල',
  routeTa: 'நானுஓயா → பதுளை',
  nameLabel: 'Name',
  name: 'Ayesha',
  dateLabel: 'Made on',
  date: '20 December 2026',
  souvenirEn: 'Souvenir · not valid for travel',
  souvenirSi: 'සිහිවටනයක් · ගමන් කරන්න වලංගු නැහැ',
  footer: 'Udarata: The Hill Country Line',
  stamps: stampArt.map((a, i) => ({ slug: a.slug, name: a.slug, collected: i < 3 })),
  ...over,
})

const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h

describe('ticket layout', () => {
  for (const size of ['story', 'square'] as TicketSize[]) {
    describe(size, () => {
      const l = ticketLayout(size)

      it('has the exact PNG size', () => {
        expect([l.width, l.height]).toEqual([TICKET_SIZES[size].width, TICKET_SIZES[size].height])
        expect(size === 'story' ? [1080, 1920] : [1080, 1080]).toEqual([l.width, l.height])
      })

      it('keeps the card inside the image with a margin', () => {
        expect(l.card.x).toBeGreaterThanOrEqual(40)
        expect(l.card.y).toBeGreaterThanOrEqual(40)
        expect(l.card.x + l.card.w).toBeLessThanOrEqual(l.width - 40)
        expect(l.card.y + l.card.h).toBeLessThanOrEqual(l.height - 40)
      })

      it('places five stamps fully inside the card, inside its inner rule, without overlapping', () => {
        expect(l.stamps).toHaveLength(5)
        for (const s of l.stamps) {
          expect(s.cx - s.r).toBeGreaterThan(l.card.x + l.inset)
          expect(s.cx + s.r).toBeLessThan(l.card.x + l.card.w - l.inset)
          expect(s.cy - s.r).toBeGreaterThan(l.card.y + l.inset)
          expect(s.cy + s.r).toBeLessThan(l.card.y + l.card.h - l.inset)
        }
        for (let i = 0; i < 5; i++) {
          for (let j = i + 1; j < 5; j++) {
            const a = l.stamps[i]!
            const b = l.stamps[j]!
            expect(Math.hypot(a.cx - b.cx, a.cy - b.cy), `stamps ${i} and ${j}`).toBeGreaterThan(a.r + b.r)
          }
        }
      })

      it('keeps every card text line inside the card, in top-to-bottom order, clear of the stamps', () => {
        const order: TextSlot[] = [l.header, l.headerSi, l.routeEn, l.routeSi, l.routeTa, l.nameLabel, l.name]
        for (let i = 1; i < order.length; i++) expect(order[i]!.y).toBeGreaterThan(order[i - 1]!.y)
        const all = [...order, l.dateLabel, l.date, l.souvenirEn, l.souvenirSi]
        for (const s of all) {
          expect(inside(l.card, s.x, s.y)).toBe(true)
          const half = s.align === 'center' ? s.maxWidth / 2 : 0
          expect(s.x - half).toBeGreaterThanOrEqual(l.card.x + l.inset)
          expect(s.x + (s.align === 'center' ? half : s.maxWidth)).toBeLessThanOrEqual(l.card.x + l.card.w - l.inset)
        }
        const top = Math.min(...l.stamps.map((s) => s.cy - s.r))
        const bottom = Math.max(...l.stamps.map((s) => s.cy + s.r))
        expect(l.date.y).toBeLessThan(top)
        expect(l.souvenirEn.y - l.souvenirEn.size).toBeGreaterThan(bottom)
      })
    })
  }

  it('the story footer sits below the card', () => {
    const l = ticketLayout('story')
    expect(l.footer!.y).toBeGreaterThan(l.card.y + l.card.h)
    expect(l.footer!.y).toBeLessThan(l.height)
  })
})

describe('fitSize', () => {
  const s: TextSlot = { x: 0, y: 0, size: 60, weight: 600, role: 'display', align: 'center', maxWidth: 400, color: 'ink' }

  it('keeps the full size when the text fits', () => {
    const { ctx } = fakeCtx()
    expect(fitSize(ctx, 'Ayesha', s, fonts)).toBe(60) // 6 × 33 = 198
  })

  it('shrinks long text, but not below 60% of the size', () => {
    const { ctx } = fakeCtx()
    const size = fitSize(ctx, 'A'.repeat(14), s, fonts) // 14 × 0.55 × size <= 400 → size <= 51.9
    expect(size).toBeLessThanOrEqual(51)
    expect(size).toBeGreaterThan(46)
    expect(fitSize(ctx, 'A'.repeat(200), s, fonts)).toBe(36)
  })
})

describe('drawTicket', () => {
  const texts = (calls: ReturnType<typeof fakeCtx>['calls']) => calls.filter((c) => c.op === 'fillText').map((c) => c.args[0])

  it('prints the route in three scripts, the name, the date and "not valid for travel" in both languages', () => {
    const { ctx, calls } = fakeCtx()
    drawTicket(ctx, ticketLayout('story'), data(), fonts, (d) => ({ d }) as unknown as Path2D)
    const t = texts(calls)
    expect(t).toContain('Nanu Oya → Badulla')
    expect(t).toContain('නානුඔය → බදුල්ල')
    expect(t).toContain('நானுஓயா → பதுளை')
    expect(t).toContain('Ayesha')
    expect(t).toContain('20 December 2026')
    expect(t).toContain('SOUVENIR · NOT VALID FOR TRAVEL')
    expect(t).toContain('සිහිවටනයක් · ගමන් කරන්න වලංගු නැහැ')
    expect(t.join(' ')).not.toMatch(/fare|class|\d{5,}/i)
  })

  it('draws the Tamil line in the Tamil font and the Sinhala notice in the Sinhala font', () => {
    const { ctx, calls } = fakeCtx()
    drawTicket(ctx, ticketLayout('square'), data(), fonts, (d) => ({ d }) as unknown as Path2D)
    const ta = calls.find((c) => c.op === 'fillText' && c.args[0] === 'நானுஓயா → பதுளை')
    expect(ta?.font).toMatch(/Tamil$/)
    const si = calls.find((c) => c.op === 'fillText' && c.args[0] === 'සිහිවටනයක් · ගමන් කරන්න වලංගු නැහැ')
    expect(si?.font).toMatch(/Sinhala$/)
  })

  it('draws every stamp from the shared path data, tilting only the collected ones', () => {
    const { ctx, calls } = fakeCtx()
    const made: string[] = []
    drawTicket(ctx, ticketLayout('story'), data(), fonts, (d) => {
      made.push(d)
      return { d } as unknown as Path2D
    })
    expect(made).toEqual(stampArt.flatMap((a) => a.paths.map((p) => p.d)))
    expect(calls.filter((c) => c.op === 'rotate')).toHaveLength(3)
  })

  it('draws Sinhala and Tamil with no letter-spacing, and English labels tracked', () => {
    const { ctx, calls } = fakeCtx()
    const spacing: Record<string, string> = {}
    const orig = ctx.fillText.bind(ctx)
    ctx.fillText = (text: string, x: number, y: number, w?: number) => {
      spacing[text] = ctx.letterSpacing ?? ''
      orig(text, x, y, w)
    }
    drawTicket(ctx, ticketLayout('story'), data({ nameLabel: 'නම' }), fonts, (d) => ({ d }) as unknown as Path2D)
    expect(spacing['නම']).toBe('0px')
    expect(spacing['நானுஓயா → பதுளை']).toBe('0px')
    expect(spacing['MADE ON']).toBe('4px')
    expect(calls.length).toBeGreaterThan(0)
  })

  it('leaves the name blank when there is none, and keeps save/restore balanced', () => {
    const { ctx, calls } = fakeCtx()
    drawTicket(ctx, ticketLayout('square'), data({ name: '' }), fonts, (d) => ({ d }) as unknown as Path2D)
    expect(texts(calls)).not.toContain('')
    expect(calls.filter((c) => c.op === 'save').length).toBe(calls.filter((c) => c.op === 'restore').length)
  })
})
