import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { RideCaption } from '@/data/types'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { CaptionText } from './CaptionText'

/**
 * One ride caption (PROMPT.md §6 On screen) as real, server-rendered HTML in the page flow. Each caption is a section
 * placed in the scroll track at its s range; inside, a sticky full-height pin keeps it on screen for that range, so
 * without JavaScript the captions simply scroll by in order. With JavaScript, RideOverlay writes each caption's
 * opacity (`--o`) from the scroll listener so they fade in and out one at a time.
 */
export function CaptionSection({ caption: c }: { caption: RideCaption }) {
  const isTitle = c.id === 'title'
  const isEnd = c.sEnd >= 1
  return (
    <section
      data-caption={c.id}
      data-s0={c.sStart}
      data-s1={c.sEnd}
      className="ride-range"
      style={{ '--s0': c.sStart, '--s1': c.sEnd } as CSSProperties}
    >
      <div className={`ride-pin ride-pin--caption${isEnd ? ' ride-pin--end' : ''}`}>
        <div className="ride-caption">
          {isTitle && c.heading && (
            <h1 className="mb-2 font-display leading-[1.15] sm:mb-3">
              <span lang="si" className="block text-[1.625rem] leading-[1.5] sm:text-[2.75rem]">
                {c.heading.si}
              </span>
              <span lang="en" className="block text-[1.375rem] sm:text-[2.5rem]">
                {c.heading.en}
              </span>
            </h1>
          )}
          <CaptionText text={c.text} nightText={c.nightText} className="ride-caption-text" />
          {isTitle && (
            <p className="mt-3 flex items-center gap-2 text-sm text-cream/80">
              <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true">
                <path d="M7 1v15M1.5 10.5 7 16l5.5-5.5" fill="none" stroke="var(--brass)" strokeWidth="1.5" />
              </svg>
              <T value={ui.scrollHint} />
            </p>
          )}
          {isEnd && (
            <div className="mt-2 border-t border-brass/60 pt-2 min-[421px]:mt-3 min-[421px]:pt-3">
              <T as="h2" value={ui.end.title} className="ride-end-title" />
              <div className="mt-2 flex flex-wrap gap-2 sm:gap-3">
                <Link href="/ticket" className="btn-primary">
                  <T value={ui.end.ticket} />
                </Link>
                <Link href="/plan" className="btn-secondary">
                  <T value={ui.end.plan} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
