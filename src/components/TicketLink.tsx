'use client'

import Link from 'next/link'
import { ui } from '@/data/ui'
import { useT } from '@/lib/i18n'
import { fillTemplate } from '@/lib/text'
import { useStamps } from '@/lib/stamps'

/** The ticket icon in the header with the stamps collected so far ("3/5"). */
export function TicketLink({ dark }: { dark: boolean }) {
  const { count, total } = useStamps()
  const t = useT()
  return (
    <Link
      href="/ticket"
      aria-label={t(fillTemplate(ui.ticketLabel, { n: count }))}
      className={`flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-1.5 text-sm tabular-nums ${
        dark ? 'text-cream hover:text-brass' : 'text-text hover:text-accent-text'
      }`}
    >
      <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true" className="shrink-0">
        <path
          d="M2 2h22v4.2a2.8 2.8 0 0 0 0 5.6V16H2v-4.2a2.8 2.8 0 0 0 0-5.6Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M17 3.5v11" stroke="var(--brass)" strokeWidth="1.5" strokeDasharray="1.6 1.8" />
      </svg>
      <span data-testid="stamp-count" aria-hidden="true">
        {count}/{total}
      </span>
    </Link>
  )
}
