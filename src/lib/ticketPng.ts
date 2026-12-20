import { drawTicket, type TicketData, type TicketFonts, ticketLayout, type TicketSize } from './ticketDraw'

/**
 * Browser side of the ticket download (PROMPT.md §12): wait for the real fonts, then draw on a fresh offscreen 2D
 * canvas (never the WebGL one) and encode a PNG. Without the waits, Sinhala and Tamil would be drawn in a fallback
 * font, or not shaped at all.
 */

export const TICKET_FILE: Record<TicketSize, string> = {
  story: 'udarata-ticket-story.png',
  square: 'udarata-ticket-square.png',
}

/** The generated next/font family list behind a CSS variable, e.g. `'Yaldevi', 'Yaldevi Fallback'`. */
function cssFamily(variable: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
  return v || fallback
}

/** The first family in a list, for document.fonts.load (one face at a time). */
const firstFamily = (list: string) => list.split(',')[0]!.trim()

export function ticketFonts(): TicketFonts {
  const yaldevi = cssFamily('--font-yaldevi', 'Yaldevi')
  const geist = cssFamily('--font-geist', 'Geist')
  const sinhala = cssFamily('--font-noto-sinhala', '"Noto Sans Sinhala"')
  const tamil = cssFamily('--font-noto-tamil', '"Noto Sans Tamil"')
  return {
    display: `${yaldevi}, ${sinhala}, ${tamil}, sans-serif`,
    sans: `${geist}, ${sinhala}, ${tamil}, sans-serif`,
    sinhala: `${sinhala}, ${yaldevi}, sans-serif`,
    tamil: `${tamil}, sans-serif`,
  }
}

/** Load every face the ticket uses, with the actual strings drawn in it, then wait for the font set to settle. */
export async function loadTicketFonts(data: TicketData): Promise<void> {
  if (!('fonts' in document)) return
  const yaldevi = firstFamily(cssFamily('--font-yaldevi', 'Yaldevi'))
  const geist = firstFamily(cssFamily('--font-geist', 'Geist'))
  const sinhala = firstFamily(cssFamily('--font-noto-sinhala', '"Noto Sans Sinhala"'))
  const tamil = firstFamily(cssFamily('--font-noto-tamil', '"Noto Sans Tamil"'))
  const display = [data.routeEn, data.routeSi, data.headerSi, data.name, data.date].filter(Boolean).join(' ')
  const labels = [data.header, data.nameLabel, data.dateLabel, data.souvenirEn, data.footer, ...data.stamps.map((s) => s.name)]
    .join(' ')
    .toUpperCase()
  const siText = [data.souvenirSi, data.headerSi, data.routeSi, data.nameLabel, data.dateLabel, data.name, data.date].join(' ')
  const loads = [
    document.fonts.load(`700 64px ${yaldevi}`, display),
    document.fonts.load(`600 48px ${yaldevi}`, display),
    document.fonts.load(`700 32px ${geist}`, labels),
    document.fonts.load(`600 26px ${geist}`, labels),
    document.fonts.load(`500 30px ${geist}`, data.footer),
    document.fonts.load(`600 32px ${sinhala}`, siText),
    document.fonts.load(`700 32px ${sinhala}`, siText),
    document.fonts.load(`600 44px ${tamil}`, data.routeTa),
  ]
  await Promise.allSettled(loads)
  await document.fonts.ready
}

/** Draw the ticket at one of the two sizes and encode it as a PNG. */
export async function renderTicketPng(size: TicketSize, data: TicketData): Promise<Blob> {
  await loadTicketFonts(data)
  const layout = ticketLayout(size)
  const canvas = document.createElement('canvas')
  canvas.width = layout.width
  canvas.height = layout.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')
  drawTicket(ctx, layout, data, ticketFonts(), (d) => new Path2D(d))
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  canvas.width = 0
  canvas.height = 0
  if (!blob) throw new Error('PNG encoding failed')
  return blob
}

/** Save a blob under a file name through a temporary link. */
export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

let shareFiles: boolean | null = null

/** True where the Web Share API can share PNG files (checked once). */
export function canShareFiles(): boolean {
  if (shareFiles !== null) return shareFiles
  try {
    const file = new File([new Uint8Array(1)], 'ticket.png', { type: 'image/png' })
    shareFiles = typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  } catch {
    shareFiles = false
  }
  return shareFiles
}
