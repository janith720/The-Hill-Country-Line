import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { BridgeFigure } from '@/components/built/BridgeFigure'
import { ClaimText } from '@/components/built/ClaimText'
import { LoopFigure } from '@/components/built/LoopFigure'
import { Timeline } from '@/components/built/Timeline'
import { ClaimBadge } from '@/components/station/ClaimBadge'
import { knownSourceIds, Sources } from '@/components/station/Sources'
import { builtChapters } from '@/data/built'
import { site } from '@/data/site'
import { SITE_OG_IMAGE } from '@/lib/seo'
import type { BuiltChapter } from '@/data/types'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { fillTemplate } from '@/lib/text'

const title = 'How It Was Built · Udarata'
const description =
  'The Demodara loop that passes under itself, the Nine Arch Bridge, the people who built the hill country line and the people it carried, and how it was cut and repaired after Cyclone Ditwah.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/how-it-was-built' },
  openGraph: { type: 'article', url: '/how-it-was-built', title, description, siteName: site.siteName.en, images: [SITE_OG_IMAGE] },
  twitter: { card: 'summary_large_image', title, description },
}

const chapter = (id: BuiltChapter['id']) => builtChapters.find((c) => c.id === id)!

/** Every source a chapter cites: its own list first, then any its claims add, in order. */
function chapterSources(ch: BuiltChapter): string[] {
  const claims = [
    ...(ch.steps ?? []).map((s) => s.claim),
    ...(ch.records ?? []),
    ...(ch.told ?? []),
    ...(ch.body ?? []),
    ...(ch.legend ? [ch.legend] : []),
  ]
  return knownSourceIds([...ch.sources, ...claims.flatMap((c) => c.sources)])
}

function ChapterHead({ ch, n }: { ch: BuiltChapter; n: number }) {
  return (
    <header className="built-head">
      <T as="p" value={fillTemplate(ui.built.chapter, { n })} className="built-kicker" />
      <h2 id={`${ch.id}-h`} className="built-h2">
        <T value={ch.title} />
      </h2>
      <T as="p" value={ch.lede} className="built-lede" />
    </header>
  )
}

/**
 * How It Was Built (PROMPT.md §9): four chapters from src/data/built.ts and the timeline. A reading page with its own
 * canvas, used by one model at a time (the loop or the bridge, whichever is in view); the ride's canvas is unmounted
 * here. All text is plain HTML, readable before (and without) any 3D.
 */
export default function HowItWasBuiltPage() {
  const loop = chapter('loop')
  const arches = chapter('nine-arches')
  const people = chapter('people')
  const repair = chapter('repair')
  const peopleSources = chapterSources(people)
  const repairSources = chapterSources(repair)
  const datePara = arches.body?.find((c) => c.kind === 'disputed')
  const archesRest = arches.body?.filter((c) => c !== datePara) ?? []

  return (
    <main id="main" tabIndex={-1} className="reading-page built-page">
      <header className="reading-intro">
        <h1 className="reading-h1">
          <T value={ui.built.title} />
        </h1>
        <T as="p" value={ui.built.lede} className="reading-lede" />
      </header>

      {/* 1. The loop that passes under itself */}
      <section id="loop" aria-labelledby="loop-h" className="built-chapter">
        <div className="reading-column">
          <ChapterHead ch={loop} n={1} />
        </div>
        <div className="built-split">
          <LoopFigure />
          <div className="built-text">
            <ol className="built-steps">
              {loop.steps?.map((s, i) => (
                <li key={i}>
                  <T as="h3" value={s.label} className="built-h3" />
                  <ClaimText claim={s.claim} />
                </li>
              ))}
            </ol>
            {loop.body?.map((c, i) => <ClaimText key={i} claim={c} />)}
            {loop.legend && (
              <aside className="built-legend" aria-labelledby="legend-h">
                <h3 id="legend-h" className="built-h3">
                  <T value={ui.built.legendTitle} /> <ClaimBadge claim={loop.legend} />
                </h3>
                <p className="built-claim">
                  <T value={loop.legend.text} />
                </p>
              </aside>
            )}
          </div>
        </div>
        <div className="reading-column">
          <Sources ids={chapterSources(loop)} />
        </div>
      </section>

      {/* 2. Nine arches */}
      <section id="nine-arches" aria-labelledby="nine-arches-h" className="built-chapter">
        <div className="reading-column">
          <ChapterHead ch={arches} n={2} />
        </div>
        <div className="built-split built-split--bridge">
          <BridgeFigure />
          <div className="built-text">
            {datePara && (
              <div className="built-date">
                <p className="built-date-years" aria-hidden="true">
                  1919 <span>/</span> 1921
                </p>
                <ClaimText claim={datePara} />
              </div>
            )}
            <div className="built-columns">
              <div>
                <T as="h3" value={ui.built.records} className="built-h3" />
                {arches.records?.map((c, i) => <ClaimText key={i} claim={c} />)}
              </div>
              <div>
                <T as="h3" value={ui.built.told} className="built-h3" />
                {arches.told?.map((c, i) => <ClaimText key={i} claim={c} />)}
              </div>
            </div>
            {archesRest.map((c, i) => (
              <ClaimText key={i} claim={c} />
            ))}
          </div>
        </div>
        <div className="reading-column">
          <Sources ids={chapterSources(arches)} />
        </div>
      </section>

      {/* 3. The people: typography only */}
      <section id="people" aria-labelledby="people-h" className="built-chapter built-chapter--prose">
        <div className="reading-column">
          <ChapterHead ch={people} n={3} />
          <div className="built-prose">
            {people.body?.map((c, i) => (
              <ClaimText key={i} claim={c} footnotes={{ order: peopleSources, anchorPrefix: 'people-src' }} />
            ))}
          </div>
          <Sources ids={peopleSources} anchorPrefix="people-src" />
        </div>
      </section>

      {/* 4. Cut and repaired */}
      <section id="repair" aria-labelledby="repair-h" className="built-chapter built-chapter--prose">
        <div className="reading-column">
          <ChapterHead ch={repair} n={4} />
          <div className="built-prose">
            {repair.body?.map((c, i) => (
              <ClaimText key={i} claim={c} footnotes={{ order: repairSources, anchorPrefix: 'repair-src' }} />
            ))}
          </div>
          {repair.link && (
            <p className="built-link">
              <Link href={repair.link.href as Route} className="btn-outline">
                <T value={repair.link.label} />
              </Link>
            </p>
          )}
          <Sources ids={repairSources} anchorPrefix="repair-src" />
        </div>
      </section>

      <Timeline />

      <nav aria-label={ui.built.next.en} className="reading-column reading-next">
        <Link href="/plan" className="btn-primary">
          <T value={ui.built.next} />
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
            <path d="M1 6h14M10 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </Link>
      </nav>
    </main>
  )
}
