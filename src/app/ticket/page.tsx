import type { Metadata } from 'next'
import Link from 'next/link'
import { TicketPanel } from '@/components/ticket/TicketPanel'
import { site } from '@/data/site'
import { SITE_OG_IMAGE } from '@/lib/seo'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'

const title = 'My Ticket · Udarata'
const description =
  'A souvenir ticket from Nanu Oya to Badulla, with a stamp for each station you stepped off at. Add your name and download it for a story or as a square. Not valid for travel.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/ticket' },
  openGraph: { type: 'website', url: '/ticket', title, description, siteName: site.siteName.en, images: [SITE_OG_IMAGE] },
  twitter: { card: 'summary_large_image', title, description },
}

/**
 * My Ticket (PROMPT.md §12). The card and its controls are a client component: stamps, name and date are read after
 * mount, so the server render is the blank card.
 */
export default function TicketPage() {
  return (
    <main id="main" tabIndex={-1} className="reading-page ticket-page">
      <header className="reading-intro">
        <h1 className="reading-h1">
          <T value={ui.ticket.title} />
        </h1>
        <T as="p" value={ui.ticket.lede} className="reading-lede" />
      </header>

      <TicketPanel />

      <nav aria-labelledby="ticket-next-label" className="reading-column reading-next">
        <T as="p" value={ui.nextStep} id="ticket-next-label" className="sr-only" />
        <Link href="/plan" className="btn-primary">
          <T value={ui.ticket.next} />
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
            <path d="M1 6h14M10 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </Link>
      </nav>
    </main>
  )
}
