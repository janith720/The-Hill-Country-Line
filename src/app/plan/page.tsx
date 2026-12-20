import type { Metadata } from 'next'
import Link from 'next/link'
import { LineStatusPanel } from '@/components/plan/LineStatusPanel'
import { knownSourceIds, Sources } from '@/components/station/Sources'
import { planSections } from '@/data/plan'
import { site } from '@/data/site'
import { SITE_OG_IMAGE } from '@/lib/seo'
import type { PlanSection } from '@/data/types'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'

const title = 'Plan Your Trip · Udarata'
const description =
  'Is the hill country line running? The status of each section, when it was last checked, how to reach Nanu Oya, classes, which side to sit on, the best months, seeing the Nine Arch Bridge safely and where to book.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/plan' },
  openGraph: { type: 'website', url: '/plan', title, description, siteName: site.siteName.en, images: [SITE_OG_IMAGE] },
  twitter: { card: 'summary_large_image', title, description },
}

const sectionSources = (sec: PlanSection) => knownSourceIds(sec.items.flatMap((i) => i.sources))

function PlanItems({ sec }: { sec: PlanSection }) {
  return (
    <ul className="plan-items">
      {sec.items.map((item, i) => (
        <li key={i}>
          {item.side && (
            <T as="strong" value={item.side === 'left' ? ui.station.sideLeft : ui.station.sideRight} className="station-side" />
          )}
          <T as="p" value={item.text} />
        </li>
      ))}
    </ul>
  )
}

function Links({ sec }: { sec: PlanSection }) {
  if (!sec.links?.length) return null
  return (
    <p className="plan-links">
      {sec.links.map((l) => {
        const external = l.url.startsWith('http')
        return (
          <a
            key={l.url}
            href={l.url}
            className="btn-outline"
            {...(external ? { target: '_blank', rel: 'noopener' } : {})}
            data-testid={external ? 'booking-link' : 'hotline-link'}
          >
            <T value={l.label} />
            {external && <T value={ui.station.newTab} className="sr-only" />}
          </a>
        )
      })}
    </p>
  )
}

/**
 * Plan Your Trip (PROMPT.md §11): the line status first, then brief, sourced advice from src/data/plan.ts, safety set
 * apart, and the next step. No timetables or fares: the booking site and the 1971 hotline instead.
 */
export default function PlanPage() {
  const safety = planSections.find((s) => s.id === 'safety')
  const rest = planSections.filter((s) => s.id !== 'safety')
  return (
    <main id="main" tabIndex={-1} className="reading-page plan-page">
      <header className="reading-intro">
        <h1 className="reading-h1">
          <T value={ui.plan.title} />
        </h1>
        <T as="p" value={ui.plan.lede} className="reading-lede" />
      </header>

      <div className="reading-column">
        <LineStatusPanel />

        {rest.map((sec) => (
          <section key={sec.id} id={sec.id} aria-labelledby={`${sec.id}-h`} className="station-section plan-section">
            <h2 id={`${sec.id}-h`} className="station-h2">
              <T value={sec.title} />
            </h2>
            <PlanItems sec={sec} />
            <Links sec={sec} />
            {sectionSources(sec).length > 0 && <Sources ids={sectionSources(sec)} />}
          </section>
        ))}

        {safety && (
          <section id="safety" aria-labelledby="safety-h" className="plan-safety">
            <h2 id="safety-h" className="station-h2">
              <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" className="plan-safety-icon">
                <path d="M13 2 23 6v7c0 6-4.4 9.6-10 11C7.4 22.6 3 19 3 13V6Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M8.5 13.2 11.6 16 17.5 9.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <T value={safety.title} />
            </h2>
            <T as="p" value={ui.plan.safetyNote} className="plan-safety-note" />
            <PlanItems sec={safety} />
            <Sources ids={sectionSources(safety)} />
          </section>
        )}
      </div>

      <nav aria-labelledby="plan-next-label" className="reading-column reading-next reading-next--pair">
        <T as="p" value={ui.nextStep} id="plan-next-label" className="sr-only" />
        <Link href="/" className="btn-primary">
          <T value={ui.plan.next} />
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
            <path d="M1 6h14M10 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </Link>
        <Link href="/ticket" className="btn-outline">
          <T value={ui.plan.ticket} />
        </Link>
      </nav>
    </main>
  )
}
