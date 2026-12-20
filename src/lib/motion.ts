import { useSyncExternalStore } from 'react'

/** True when the visitor asks for reduced motion. False on the server and the first client render. */
const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(l: () => void) {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', l)
  return () => mq.removeEventListener('change', l)
}

export const useReducedMotion = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
