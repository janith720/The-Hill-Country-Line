'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Renders its children everywhere except on the ride ("/"), which places its own copy at the end of the track. */
export function HideOnRide({ children }: { children: ReactNode }) {
  return usePathname() === '/' ? null : children
}
