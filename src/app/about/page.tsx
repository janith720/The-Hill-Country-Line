import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ClaimBadge } from '@/components/station/ClaimBadge'
import { titleLang } from '@/components/station/Sources'
import { about, FONT_LICENSE, fontCredits, softwareCredits, sourceGroups } from '@/data/about'
import { builtChapters } from '@/data/built'
import { roundKm, stationBySlug } from '@/data/line'
import { site } from '@/data/site'
import { SITE_OG_IMAGE } from '@/lib/seo'
import { sourceById, sources } from '@/data/sources'
import type { Localized } from '@/data/types'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { fillTemplate } from '@/lib/text'

const title = 'About · Udarata'
const description =
  'Why Udarata exists, what is real and what is stylised, how facts, disputes and legends are marked, every source, the credits, and how to send a correction.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/about' },
  openGraph: { type: 'website', url: '/about', title, description, siteName: site.siteName.en, images: [SITE_OG_IMAGE] },
  twitter: { card: 'summary_large_image', title, description },
}

/** Something that looks like an email address. */
const EMAIL = /[^\s/@]+@[^\s/@]+\.[a-z]{2,}/i

const rideKm = roundKm(stationBySlug('badulla')!.km - stationBySlug('nanu-oya')!.km)

/** Two real examples of the badges, taken from the How It Was Built data. */
const disputedExample = builtChapters.find((c) => c.id === 'nine-arches')?.body?.find((c) => c.kind === 'disputed')
const legendExample = builtChapters.find((c) => c.id === 'loop')?.legend

/** Every source not in a group, so none is ever left off the page. */
const grouped = new Set(sourceGroups.flatMap((g) => g.ids as string[]))
const ungrouped = Object.keys(sources).filter((id) => !grouped.has(id))
const groups: { title: Localized; ids: string[] }[] = [
  ...sourceGroups,
  ...(ungrouped.length ? [{ title: { en: 'Other sources', si: 'වෙනත් මූලාශ්\u200Dර' }, ids: ungrouped }] : []),
]

function ExternalLink({ href, children, lang }: { href: string; children: ReactNode; lang?: string }) {
  return (
    <>
      <a href={href} target="_blank" rel="noopener" lang={lang}>
        {children}
      </a>{' '}
      <T value={ui.station.newTab} className="sr-only" />
    </>
  )
}

/**
 * About (PROMPT.md §13). Personal details come from src/data/site.ts and every empty one is hidden: no author line,
 * contact link, code link or social links until they are filled in. No email address is ever shown.
 */
export default function AboutPage() {
  const socials = [
    { label: 'Instagram', url: site.instagramUrl },
    { label: 'TikTok', url: site.tiktokUrl },
  ].filter((s) => s.url)
  // Never publish an email address: a mailto link (or an address as the label) is not shown.
  const hasContact = Boolean(site.contactUrl) && !/^mailto:/i.test(site.contactUrl) && !EMAIL.test(site.contactUrl)
  const contactLabel = EMAIL.test(site.contactLabel) ? '' : site.contactLabel
  const hasRepo = Boolean(site.repoUrl)

  return (
    <main id="main" tabIndex={-1} className="reading-page about-page">
      <header className="reading-intro">
        <h1 className="reading-h1">
          <T value={about.title} />
        </h1>
        <T as="p" value={about.lede} className="reading-lede" />
      </header>

      <div className="reading-column about-body">
        <section aria-labelledby="why-h" className="station-section">
          <h2 id="why-h" className="station-h2">
            <T value={about.why.title} />
          </h2>
          <div className="station-prose">
            {about.why.body.map((p, i) => (
              <T key={i} as="p" value={p} />
            ))}
          </div>
        </section>

        <section id="real" aria-labelledby="real-h" className="station-section">
          <h2 id="real-h" className="station-h2">
            <T value={about.real.title} />
          </h2>
          <div className="station-prose">
            {about.real.body.map((p, i) => (
              <T key={i} as="p" value={fillTemplate(p, { km: rideKm })} />
            ))}
          </div>
        </section>

        <section id="marks" aria-labelledby="marks-h" className="station-section">
          <h2 id="marks-h" className="station-h2">
            <T value={about.marks.title} />
          </h2>
          <div className="station-prose">
            <T as="p" value={about.marks.facts} />
            <T as="p" value={about.marks.disputed} />
            {disputedExample && (
              <blockquote className="about-example">
                <p>
                  <T value={disputedExample.text} /> <ClaimBadge claim={disputedExample} />
                </p>
              </blockquote>
            )}
            <T as="p" value={about.marks.legend} />
            {legendExample && (
              <blockquote className="about-example">
                <p>
                  <T value={legendExample.text} /> <ClaimBadge claim={legendExample} />
                </p>
              </blockquote>
            )}
            <T as="p" value={about.marks.attributed} />
          </div>
        </section>

        <section id="sources" aria-labelledby="sources-h" className="station-section">
          <h2 id="sources-h" className="station-h2">
            <T value={about.sources.title} />
          </h2>
          <T as="p" value={fillTemplate(about.sources.intro, { n: Object.keys(sources).length })} />
          {groups.map((g) => (
            <div key={g.title.en} className="about-source-group">
              <T as="h3" value={g.title} className="station-h3" />
              <ul className="about-sources">
                {g.ids.map((id) => {
                  const src = sourceById(id)
                  if (!src) return null
                  return (
                    <li key={id}>
                      <ExternalLink href={src.url} lang={titleLang(src.title)}>
                        {src.title}
                      </ExternalLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </section>

        <section id="credits" aria-labelledby="credits-h" className="station-section">
          <h2 id="credits-h" className="station-h2">
            <T value={about.credits.title} />
          </h2>
          {site.authorName && (
            <p data-testid="author">
              <T value={fillTemplate(about.credits.madeBy, { name: site.authorName })} />
            </p>
          )}
          <T as="h3" value={about.credits.fonts} className="station-h3" />
          <ul className="about-credits">
            {fontCredits.map((f) => (
              <li key={f.name}>
                <ExternalLink href={f.url}>{f.name}</ExternalLink>
                <span className="about-credit-meta">
                  <T value={f.use} /> · <span lang="en">{FONT_LICENSE.name}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="about-note">
            <T value={about.credits.fontsNote} />{' '}
            <ExternalLink href={FONT_LICENSE.url}>{FONT_LICENSE.name}</ExternalLink>
          </p>
          <T as="h3" value={about.credits.software} className="station-h3" />
          <T as="p" value={about.credits.softwareNote} className="about-note" />
          <ul className="about-credits">
            {softwareCredits.map((s) => (
              <li key={s.name}>
                <ExternalLink href={s.url}>{s.name}</ExternalLink>
                <span className="about-credit-meta" lang="en">
                  {s.license} License
                </span>
              </li>
            ))}
          </ul>
          <T as="h3" value={about.credits.data} className="station-h3" />
          <p className="about-note">
            <T value={about.credits.dataNote} />{' '}
            <ExternalLink href="https://www.openstreetmap.org/copyright">openstreetmap.org/copyright</ExternalLink>
          </p>
          {(socials.length > 0 || hasRepo) && (
            <>
              <T as="h3" value={about.credits.elsewhere} className="station-h3" />
              <ul className="about-credits" data-testid="elsewhere">
                {hasRepo && (
                  <li>
                    <ExternalLink href={site.repoUrl}>
                      <T value={about.credits.repo} />
                    </ExternalLink>
                  </li>
                )}
                {socials.map((s) => (
                  <li key={s.label}>
                    <ExternalLink href={s.url}>{s.label}</ExternalLink>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section id="independence" aria-labelledby="independence-h" className="station-section">
          <h2 id="independence-h" className="station-h2">
            <T value={about.independence.title} />
          </h2>
          <div className="station-prose">
            <T as="p" value={ui.footer.independent} />
            <T as="p" value={about.independence.body} />
          </div>
        </section>

        <section id="corrections" aria-labelledby="corrections-h" className="station-section about-corrections">
          <h2 id="corrections-h" className="station-h2">
            <T value={about.corrections.title} />
          </h2>
          <div className="station-prose">
            <T as="p" value={about.corrections.intro} />
            {hasContact || hasRepo ? (
              <p className="about-contact">
                {hasContact && (
                  <a href={site.contactUrl} className="btn-outline" data-testid="contact-link">
                    {contactLabel || <T value={about.corrections.contact} />}
                  </a>
                )}
                {hasRepo && (
                  <ExternalLink href={site.repoUrl}>
                    <T value={about.corrections.repo} />
                  </ExternalLink>
                )}
              </p>
            ) : (
              <T as="p" value={about.corrections.noContact} className="about-no-contact" />
            )}
            <T as="p" value={about.corrections.sinhala} />
          </div>
        </section>
      </div>

      <nav aria-labelledby="about-next-label" className="reading-column reading-next">
        <T as="p" value={ui.nextStep} id="about-next-label" className="sr-only" />
        <Link href="/" className="btn-primary">
          <T value={about.next} />
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
            <path d="M1 6h14M10 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </Link>
      </nav>
    </main>
  )
}
