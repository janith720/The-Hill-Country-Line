import type { NextConfig } from 'next'

/**
 * GitHub Pages build (`npm run build:pages`, which sets GITHUB_PAGES=true): a static export under the repo's sub-path.
 * Next 16.5 docs, guides/static-exports.md: Cache Components and Partial Prefetching are not supported with
 * `output: 'export'`, nor are the proxy or the default image loader. scripts/build-pages.mjs moves the proxy aside
 * and marks the metadata routes `dynamic = 'force-static'` for the export only.
 * Every other build is unchanged.
 */
const pages = process.env.GITHUB_PAGES === 'true'

/** '/The-Hill-Country-Line' by default; PAGES_BASE_PATH overrides it ('/' or an empty string means no base path). */
const basePath = pages ? (process.env.PAGES_BASE_PATH ?? '/The-Hill-Country-Line').replace(/\/+$/, '') : ''

const pagesConfig: NextConfig = {
  output: 'export',
  // With `output: 'export'` a custom distDir names the export folder instead of the build folder, so it is left
  // alone: the export goes to out/ and build artifacts to .next (next/dist/export/utils.js, getBuildDistDir).
  ...(basePath && { basePath }),
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    // For URLs built by hand (next/link and the router add the base path themselves).
    NEXT_PUBLIC_BASE_PATH: basePath,
    // The site's public URL, used when site.siteUrl is empty (metadataBase, canonical, sitemap, JSON-LD).
    NEXT_PUBLIC_SITE_URL: (process.env.PAGES_SITE_URL ?? '').replace(/\/+$/, ''),
    NEXT_PUBLIC_TRAILING_SLASH: 'true',
  },
}

const nextConfig: NextConfig = {
  // Cache Components (PPR by default). partialPrefetching must be set explicitly
  // alongside it, or Next 16.5 logs a warning.
  cacheComponents: !pages,
  partialPrefetching: !pages,
  typedRoutes: true,
  // NEXT_DIST_DIR only moves the build folder (for a check build next to a running `next start`).
  ...(!pages && process.env.NEXT_DIST_DIR && { distDir: process.env.NEXT_DIST_DIR }),
  ...(pages && pagesConfig),
  turbopack: {
    rules: {
      // Tailwind CSS 4 through its Turbopack loader (Next 16.5 docs: getting-started/css.md).
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
}

export default nextConfig
