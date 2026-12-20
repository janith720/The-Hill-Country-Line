import { useSyncExternalStore } from 'react'

/**
 * The station selected on /map, shared by the elevation profile, the station panel and the 3D relief (PROMPT.md §9):
 * a tiny module-level store with no three.js, so the page can import it before the 3D code arrives. It changes only
 * when the selection does (one station to another), never per frame.
 */

export const DEFAULT_MAP_STATION = 'nanu-oya'

let selected = DEFAULT_MAP_STATION
const listeners = new Set<() => void>()

export function selectMapStation(id: string) {
  if (id === selected) return
  selected = id
  for (const l of listeners) l()
}

export const getMapSelection = () => selected

function subscribe(l: () => void) {
  listeners.add(l)
  return () => void listeners.delete(l)
}

export const useMapSelection = (): string =>
  useSyncExternalStore(subscribe, getMapSelection, () => DEFAULT_MAP_STATION)

export const subscribeMapSelection = subscribe
