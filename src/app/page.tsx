import type { Metadata } from 'next'
import { Footer } from '@/components/Footer'
import { RideScroll } from '@/components/RideScroll'
import { InstrumentStrip } from '@/components/ride/InstrumentStrip'
import { LoadingOverlay } from '@/components/ride/LoadingOverlay'
import { RideControls } from '@/components/ride/RideControls'
import { RideNotes } from '@/components/ride/RideNotes'
import { RideOverlay } from '@/components/ride/RideOverlay'
import { RideTrack } from '@/components/ride/RideTrack'
import { stopStations } from '@/data/line'
import { site } from '@/data/site'

const title = site.siteName.en
const description = 'An interactive 3D train ride through Sri Lanka’s hill country, from Nanu Oya to Badulla.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', title, description, siteName: site.siteName.en },
  twitter: { card: 'summary_large_image', title, description },
}

/** TouristTrip structured data (PROMPT.md §15): the five stops in ride order. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'TouristTrip',
  name: site.siteName.en,
  alternateName: site.siteName.si,
  description: 'A scroll-driven 3D train ride through Sri Lanka’s hill country, from Nanu Oya to Badulla.',
  touristType: ['Train travellers', 'Sightseeing'],
  itinerary: {
    '@type': 'ItemList',
    numberOfItems: stopStations.length,
    itemListElement: stopStations.map((st, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'TrainStation',
        name: st.name.en,
        alternateName: [st.name.si, st.name.ta].filter(Boolean),
        address: { '@type': 'PostalAddress', addressCountry: 'LK' },
      },
    })),
  },
}

/**
 * The Ride (PROMPT.md §6). A tall scroll track in normal page flow; native scrolling drives the fixed canvas behind
 * it (mounted by the root layout). Captions and station signs are server-rendered sections placed along the track;
 * the instrument strip, controls and footer sit on top. The ride's interface always uses the dark surfaces.
 */
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <main id="main" tabIndex={-1} className="ride-track text-cream">
        <RideScroll />
        <RideTrack />
        <Footer ride />
      </main>
      <div className="ride-corner">
        <RideControls />
        <RideNotes />
      </div>
      <InstrumentStrip />
      <RideOverlay />
      <LoadingOverlay />
    </>
  )
}
