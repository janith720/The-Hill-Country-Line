import { describe, expect, it } from 'vitest'
import { stations } from '@/data/stations'
import { siteBase, sitemapEntries, SITEMAP_PATHS } from './seo'

describe('sitemap (PROMPT.md §15)', () => {
  it('lists all 11 pages once', () => {
    expect(SITEMAP_PATHS).toHaveLength(11)
    expect(new Set(SITEMAP_PATHS).size).toBe(11)
    for (const p of ['/', '/map', '/how-it-was-built', '/plan', '/ticket', '/about']) expect(SITEMAP_PATHS).toContain(p)
    for (const s of stations) expect(SITEMAP_PATHS).toContain(`/station/${s.slug}`)
  })

  it('falls back to localhost without a site URL', () => {
    expect(siteBase()).toBe('http://localhost:3000')
  })

  it('makes absolute URLs against the base', () => {
    const e = sitemapEntries('https://example.org')
    expect(e[0]!.url).toBe('https://example.org/')
    expect(e.every((x) => x.url.startsWith('https://example.org/'))).toBe(true)
    expect(e.find((x) => x.url.endsWith('/station/ella'))?.priority).toBe(0.8)
  })
})
