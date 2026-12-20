import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { StationPage } from '@/components/station/StationPage'
import { stopCoordinates } from '@/data/geo'
import { stopSlugs, type StopSlug } from '@/data/line'
import { site } from '@/data/site'
import { stationContentBySlug, stations } from '@/data/stations'
import type { Station } from '@/data/types'

/** The five stops are prerendered; any other slug is turned away (src/proxy.ts answers it with a real 404). */
export function generateStaticParams() {
  return stations.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: PageProps<'/station/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const st = stationContentBySlug(slug)
  if (!st) return {}
  const title = `${st.name.en} · Udarata`
  const description = st.tagline.en
  const url = `/station/${st.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, title, description, siteName: site.siteName.en },
    twitter: { card: 'summary_large_image', title, description },
  }
}

/** TrainStation structured data (PROMPT.md §15). */
function stationJsonLd(st: Station) {
  const geo = (stopSlugs as readonly string[]).includes(st.slug) ? stopCoordinates[st.slug as StopSlug] : undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'TrainStation',
    name: st.name.en,
    alternateName: [st.name.si, st.name.ta].filter(Boolean),
    description: st.tagline.en,
    url: new URL(`/station/${st.slug}`, site.siteUrl || 'http://localhost:3000').toString(),
    address: { '@type': 'PostalAddress', addressCountry: 'LK' },
    ...(geo && { geo: { '@type': 'GeoCoordinates', latitude: geo.lat, longitude: geo.lon } }),
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Elevation', value: st.elevation, unitCode: 'MTR', unitText: 'm' },
      { '@type': 'PropertyValue', name: 'Distance from Colombo Fort', value: st.km, unitCode: 'KMT', unitText: 'km' },
    ],
  }
}

async function StationContent({ params }: { params: PageProps<'/station/[slug]'>['params'] }) {
  const { slug } = await params
  const st = stationContentBySlug(slug)
  if (!st) notFound()
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(stationJsonLd(st)).replace(/</g, '\\u003c') }}
      />
      <StationPage station={st} />
    </>
  )
}

/**
 * Station pages (PROMPT.md §8). `params` is read inside a Suspense boundary, as Cache Components requires; the five
 * stops are prerendered, so the fallback only ever shows for a slug the proxy has not already turned away.
 */
export default function StationRoute({ params }: PageProps<'/station/[slug]'>) {
  return (
    <Suspense fallback={<main id="main" tabIndex={-1} className="min-h-svh bg-surface" />}>
      <StationContent params={params} />
    </Suspense>
  )
}
