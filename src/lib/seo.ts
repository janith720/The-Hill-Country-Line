import { site } from '@/data/site'
import { stations } from '@/data/stations'

/**
 * The site's public URL, without a trailing slash: `site.siteUrl`; else, in the GitHub Pages build, PAGES_SITE_URL
 * (next.config.ts, which may include the repo sub-path); else http://localhost:3000 until one is set (PROMPT.md §15).
 */
export const siteBase = (): string =>
  (site.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')

/** The absolute URL of a page path such as `/station/ella`, with a trailing slash when the build uses them. */
export function pageUrl(path: string, base = siteBase()): string {
  if (path === '/') return `${base}/`
  return process.env.NEXT_PUBLIC_TRAILING_SLASH === 'true' ? `${base}${path}/` : `${base}${path}`
}

/** Every page in the sitemap, in reading order: the ride, the five stations, then the other pages. */
export const SITEMAP_PATHS: readonly string[] = [
  '/',
  ...stations.map((s) => `/station/${s.slug}`),
  '/map',
  '/how-it-was-built',
  '/plan',
  '/ticket',
  '/about',
]

export type SitemapEntry = { url: string; changeFrequency: 'monthly' | 'weekly'; priority: number }

/** Absolute sitemap entries. No `lastModified`: with Cache Components a `new Date()` would make it per request. */
export function sitemapEntries(base = siteBase()): SitemapEntry[] {
  return SITEMAP_PATHS.map((p) => ({
    url: pageUrl(p, base),
    // The line status on /plan changes most often.
    changeFrequency: p === '/plan' ? 'weekly' : 'monthly',
    priority: p === '/' ? 1 : p.startsWith('/station/') ? 0.8 : 0.6,
  }))
}

/**
 * The site's generated Open Graph image (src/app/opengraph-image.tsx), for pages that set their own `openGraph`:
 * a child `openGraph` without `images` would otherwise drop the inherited image.
 */
export const SITE_OG_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'Udarata: The Hill Country Line. A scroll-driven 3D train ride from Nanu Oya to Badulla.',
}
