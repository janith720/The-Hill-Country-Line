import { NextResponse, type NextRequest } from 'next/server'
import { stopSlugs } from '@/data/line'

const KNOWN = new Set<string>(stopSlugs.map((s) => `/station/${s}`))

/**
 * Unknown station slugs get a real 404 status. With Cache Components the station page sends its prerendered shell
 * before `notFound()` can run, which fixes the status at 200 (Next docs: loading.js "Status codes"), so the slug is
 * checked here, before rendering, and an unknown one is rewritten to a path no route matches: the root not-found page,
 * served with 404. The URL in the address bar stays as typed.
 */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, '')
  if (KNOWN.has(path)) return NextResponse.next()
  // A known stop's generated Open Graph image (/station/ella/opengraph-image, maybe with a suffix).
  const image = path.match(/^(\/station\/[^/]+)\/opengraph-image[^/]*$/)
  if (image && KNOWN.has(image[1]!)) return NextResponse.next()
  return NextResponse.rewrite(new URL('/_station-not-found', request.url))
}

export const config = {
  matcher: '/station/:path*',
}
