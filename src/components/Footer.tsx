import Link from 'next/link'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { HideOnRide } from './HideOnRide'

/**
 * The site footer (PROMPT.md §3): About, the independence statement and a corrections link. On the ride it is rendered
 * by the page at the end of the scroll track (`ride`) and only shows after Badulla; the layout's copy hides on "/".
 */
export function Footer({ ride = false }: { ride?: boolean }) {
  const footer = (
    <footer
      className={
        ride
          ? 'ride-footer text-cream'
          : 'border-t border-brass/50 bg-surface px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 text-text-soft sm:px-8'
      }
    >
      <div
        className={`mx-auto flex max-w-[90rem] flex-col sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 ${ride ? 'gap-0 sm:text-sm' : 'gap-2 text-sm'}`}
      >
        <T as="p" value={ui.footer.independent} className="m-0" />
        <div className="flex flex-wrap gap-x-5">
          <Link
            href="/about"
            className={`inline-flex min-h-11 items-center underline decoration-brass underline-offset-4 ${ride ? 'hover:text-brass' : 'hover:text-text'}`}
          >
            <T value={ui.footer.about} />
          </Link>
          <Link
            href={{ pathname: '/about', hash: 'corrections' }}
            className={`inline-flex min-h-11 items-center underline decoration-brass underline-offset-4 ${ride ? 'hover:text-brass' : 'hover:text-text'}`}
          >
            <T value={ui.footer.corrections} />
          </Link>
        </div>
      </div>
    </footer>
  )
  return ride ? footer : <HideOnRide>{footer}</HideOnRide>
}
