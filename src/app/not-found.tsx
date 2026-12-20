import type { Metadata } from 'next'
import Link from 'next/link'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'This train doesn’t stop here · Udarata',
  robots: { index: false },
}

/**
 * The styled not-found page (PROMPT.md §3): "This train doesn't stop here" in English and Sinhala on a reading
 * surface, with the way back to the ride.
 */
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="not-found min-h-svh bg-surface px-5 pb-16 pt-28 text-text sm:px-10">
      <div className="mx-auto max-w-[40rem]">
        <div className="station-sign station-sign--page not-found-sign">
          <div className="station-sign-plate">
            <p lang="si" className="station-sign-si">
              {ui.notFound.title.si}
            </p>
            <h1 lang="en" className="station-sign-en not-found-title">
              {ui.notFound.title.en}
            </h1>
          </div>
        </div>
        <div className="my-8 h-px bg-line" aria-hidden="true" />
        <T as="p" value={ui.notFound.body} className="max-w-[60ch] text-text-soft" />
        <p className="mt-8">
          <Link href="/" className="btn-primary">
            <T value={ui.notFound.back} />
          </Link>
        </p>
      </div>
    </main>
  )
}
