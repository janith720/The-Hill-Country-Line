import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Cache Components (PPR by default). partialPrefetching must be set explicitly
  // alongside it, or Next 16.5 logs a warning.
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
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
