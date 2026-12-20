'use client'

import { useSyncExternalStore } from 'react'
import type { Localized } from '@/data/types'
import { T } from '@/lib/i18n'
import { getRideServerSnapshot, getRideSnapshot, subscribeRide } from '@/lib/rideStore'

/**
 * One caption's text in the site language, swapped for its night version on the Night train. The swap happens at the
 * store subscriber (a low-rate snapshot), never per frame. The server and first render always show the day text.
 */
export function CaptionText({ text, nightText, className }: { text: Localized; nightText?: Localized; className?: string }) {
  const night = useSyncExternalStore(subscribeRide, isNightSnapshot, isNightServerSnapshot)
  return <T as="p" value={night && nightText ? nightText : text} className={className} />
}

const isNightSnapshot = () => getRideSnapshot().night > 0.5
const isNightServerSnapshot = () => getRideServerSnapshot().night > 0.5
