import { timeline } from '@/data/built'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { ClaimBadge } from '../station/ClaimBadge'

/**
 * The history timeline (PROMPT.md §9, §14): an ordered list strung along the thin brass route line, which is the
 * timeline on this page. Each year has its line of text and, where sources disagree, a Disputed badge.
 */
export function Timeline() {
  return (
    <section aria-labelledby="timeline-h" className="built-timeline-section" id="timeline">
      <div className="reading-column">
        <h2 id="timeline-h" className="built-h2">
          <T value={ui.built.timeline} />
        </h2>
      </div>
      <ol className="built-timeline">
        {timeline.map((item) => (
          <li key={item.year} className="built-timeline-item">
            <time dateTime={String(item.year)} className="built-timeline-year">
              {item.year}
            </time>
            <p className="built-timeline-text">
              <T value={item.text} />
              {item.kind !== 'fact' && (
                <>
                  {' '}
                  <ClaimBadge claim={item} />
                </>
              )}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
