'use client'

import type { Claim } from '@/data/types'
import { ui } from '@/data/ui'
import { T, useT } from '@/lib/i18n'

/**
 * A small text badge for a claim that is not a plain fact (PROMPT.md §4, §8): "Disputed" or "Legend", with what that
 * means and the claim itself in its title and for screen readers. The word carries the state, never colour alone.
 * Facts get no badge.
 */
export function ClaimBadge({ claim }: { claim: Pick<Claim, 'kind' | 'text'> }) {
  const t = useT()
  if (claim.kind === 'fact') return null
  const label = claim.kind === 'disputed' ? ui.claim.disputed : ui.claim.legend
  const hint = claim.kind === 'disputed' ? ui.claim.disputedHint : ui.claim.legendHint
  return (
    <span className="claim-badge" data-kind={claim.kind} title={`${t(hint)} ${t(claim.text)}`}>
      <T value={label} />
      <span className="sr-only">
        {': '}
        {t(hint)} {t(claim.text)}
      </span>
    </span>
  )
}
