import type { MetadataRoute } from 'next'
import { sitemapEntries } from '@/lib/seo'

/** sitemap.xml (PROMPT.md §15): all 11 pages, against site.siteUrl or the localhost fallback. */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries()
}
