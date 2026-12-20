import type { MetadataRoute } from 'next'
import { siteBase } from '@/lib/seo'

/** robots.txt (PROMPT.md §15): everything may be crawled; points at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${siteBase()}/sitemap.xml`,
  }
}
