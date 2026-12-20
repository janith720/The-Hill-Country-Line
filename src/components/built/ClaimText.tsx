'use client'

import { sourceById } from '@/data/sources'
import type { Claim } from '@/data/types'
import { ui } from '@/data/ui'
import { T, useT } from '@/lib/i18n'
import { fillTemplate } from '@/lib/text'
import { ClaimBadge } from '../station/ClaimBadge'

/**
 * One claim as a paragraph (PROMPT.md §4): its text, a Disputed or Legend badge where it is not a plain fact, its
 * attribution if it must be attributed, and, with `footnotes`, numbered links to its sources in the chapter's source
 * list (`{anchorPrefix}-{id}`; `order` gives each source's number).
 */
export function ClaimText({
  claim,
  footnotes,
}: {
  claim: Claim
  footnotes?: { order: readonly string[]; anchorPrefix: string }
}) {
  const t = useT()
  const notes = footnotes ? claim.sources.filter((id) => footnotes.order.includes(id) && sourceById(id)) : []
  return (
    <>
      <p className="built-claim">
        <T value={claim.text} />
        {claim.kind !== 'fact' && (
          <>
            {' '}
            <ClaimBadge claim={claim} />
          </>
        )}
        {notes.length > 0 && (
          <sup className="built-fn">
            {notes.map((id, i) => {
              const n = footnotes!.order.indexOf(id) + 1
              return (
                <span key={id}>
                  {i > 0 && <span aria-hidden="true">,</span>}
                  <a
                    href={`#${footnotes!.anchorPrefix}-${id}`}
                    aria-label={t(fillTemplate(ui.built.footnote, { n, title: sourceById(id)!.title }))}
                  >
                    {n}
                  </a>
                </span>
              )
            })}
          </sup>
        )}
      </p>
      {claim.attribution && (
        <p className="station-attribution">
          <span aria-hidden="true">— </span>
          <T value={claim.attribution} />
        </p>
      )}
    </>
  )
}
