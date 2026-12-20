import type { Metadata } from 'next'
import Link from 'next/link'
import { MapExplorer } from '@/components/map/MapExplorer'
import { StationTable } from '@/components/map/StationTable'
import { sourceById } from '@/data/sources'
import { site } from '@/data/site'
import { SITE_OG_IMAGE } from '@/lib/seo'
import { stations } from '@/data/stations'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'

const title = 'Route Map · Udarata'
const description =
  'The Main Line from Colombo Fort to Badulla in low-poly 3D, with the elevation profile of every station and a table of heights and distances.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/map' },
  openGraph: { type: 'website', url: '/map', title, description, siteName: site.siteName.en, images: [SITE_OG_IMAGE] },
  twitter: { card: 'summary_large_image', title, description },
}

const taglines = Object.fromEntries(stations.map((s) => [s.slug, s.tagline]))
const list = sourceById('wp-list')!

/**
 * The route map (PROMPT.md §9): a reading page with its own canvas (the ride's canvas is unmounted here). The 3D
 * relief arrives after first paint; the profile, the station panel and the table are plain HTML and SVG, readable
 * without it.
 */
export default function MapPage() {
  return (
    <main id="main" tabIndex={-1} className="reading-page map-page">
      <header className="reading-intro">
        <h1 className="reading-h1">
          <T value={ui.map.title} />
        </h1>
        <T as="p" value={ui.map.lede} className="reading-lede" />
      </header>

      <MapExplorer taglines={taglines} />

      <section aria-labelledby="table-h" className="reading-column map-table-section">
        <h2 id="table-h" className="station-h2">
          <T value={ui.map.tableTitle} />
        </h2>
        <StationTable />
        <p className="map-source-note">
          <T value={ui.map.sourceNote} />{' '}
          <a href={list.url} target="_blank" rel="noopener">
            {list.title}
          </a>
          {' · '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
            <T value={ui.map.osm} />
          </a>
        </p>
      </section>

      <nav aria-label={ui.map.next.en} className="reading-column reading-next">
        <Link href="/" className="btn-primary">
          <T value={ui.map.next} />
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
            <path d="M1 6h14M10 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </Link>
      </nav>
    </main>
  )
}
