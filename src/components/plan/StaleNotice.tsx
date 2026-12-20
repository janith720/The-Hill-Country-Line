'use client'

import { useSyncExternalStore } from 'react'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { isStale } from '@/lib/time'

const noSubscribe = () => () => {}

/**
 * The stale-status warning (PROMPT.md §11). The age is worked out on the client after hydration, by the visitor's
 * clock (§19): the server snapshot is "not stale", so the server render never shows it and hydration always matches.
 */
export function StaleNotice({ checkedOn }: { checkedOn: string }) {
  const stale = useSyncExternalStore(
    noSubscribe,
    () => isStale(checkedOn, new Date()),
    () => false,
  )
  if (!stale) return null
  return (
    <div className="plan-stale" role="status" data-testid="stale-notice">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="plan-stale-icon">
        <path d="M11 2 21 19H1Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M11 8v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="11" cy="16" r="1.1" fill="currentColor" />
      </svg>
      <p>
        <T value={ui.plan.stale} />{' '}
        <a href="tel:1971" className="plan-stale-call">
          <T value={ui.plan.call} />
        </a>
      </p>
    </div>
  )
}
