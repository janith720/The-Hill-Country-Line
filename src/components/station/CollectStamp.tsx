'use client'

import { useEffect } from 'react'
import { collect } from '@/lib/stamps'

/** Visiting a station page collects its stamp (PROMPT.md §8, §12), after mount. Renders nothing. */
export function CollectStamp({ slug }: { slug: string }) {
  useEffect(() => {
    collect(slug)
  }, [slug])
  return null
}
