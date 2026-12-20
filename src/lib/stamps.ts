'use client'

import { useSyncExternalStore } from 'react'
import { stopSlugs } from '@/data/line'

/**
 * Collected station stamps for the souvenir ticket (PROMPT.md §12), kept in localStorage. Read after mount only: the
 * server snapshot is always empty, so the first client render matches the server (§19).
 */

const STAMPS_KEY = 'udarata:stamps'
const NAME_KEY = 'udarata:ticket-name'

export const STAMP_TOTAL = stopSlugs.length

const EMPTY: readonly string[] = Object.freeze([])

/** Known stop slugs from a stored value, in route order, without duplicates. Anything malformed reads as empty. */
export function parseStamps(raw: string | null): readonly string[] {
  if (!raw) return EMPTY
  try {
    const v: unknown = JSON.parse(raw)
    if (!Array.isArray(v)) return EMPTY
    const set = new Set(v.filter((x): x is string => typeof x === 'string'))
    return stopSlugs.filter((s) => set.has(s))
  } catch {
    return EMPTY
  }
}

/** `stamps` plus `slug` in route order; the same array when nothing changes (unknown slug or already collected). */
export function addStamp(stamps: readonly string[], slug: string): readonly string[] {
  if (stamps.includes(slug) || !(stopSlugs as readonly string[]).includes(slug)) return stamps
  const set = new Set([...stamps, slug])
  return stopSlugs.filter((s) => set.has(s))
}

let cache: readonly string[] | null = null
const listeners = new Set<() => void>()

function read(): readonly string[] {
  try {
    return parseStamps(localStorage.getItem(STAMPS_KEY))
  } catch {
    return EMPTY
  }
}

function emit() {
  for (const l of listeners) l()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STAMPS_KEY && e.key !== null) return
    cache = read()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const getSnapshot = () => (cache ??= read())
const getServerSnapshot = () => EMPTY

/** Collect the stamp for a stop. Safe to call repeatedly. */
export function collect(slug: string) {
  const before = getSnapshot()
  const next = addStamp(before, slug)
  if (next === before) return
  cache = next
  try {
    localStorage.setItem(STAMPS_KEY, JSON.stringify(next))
  } catch {
    // Storage unavailable: the stamp lasts for this visit only.
  }
  emit()
}

/** Clear every stamp. */
export function reset() {
  cache = EMPTY
  try {
    localStorage.removeItem(STAMPS_KEY)
  } catch {
    // Nothing stored to clear.
  }
  emit()
}

/** The collected stamps (empty on the server and during hydration) and their count. */
export function useStamps(): { stamps: readonly string[]; count: number; total: number } {
  const stamps = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return { stamps, count: stamps.length, total: STAMP_TOTAL }
}

export const TICKET_NAME_MAX = 24

/** Control characters, and the bidi overrides and isolates that could flip the printed text. Joiners stay (Sinhala). */
const UNSAFE = /[\p{Cc}\u202A-\u202E\u2066-\u2069]/gu

const graphemes = (s: string): string[] => {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), (g) => g.segment)
  }
  return Array.from(s)
}

/**
 * The name as typed, made safe while typing: no control or bidi-override characters, runs of spaces folded to one, no
 * leading space, and at most 24 characters (whole letters, so a Sinhala letter and its vowel sign stay together).
 * A trailing space is kept so the visitor can type the next word.
 */
export function cleanTicketNameInput(raw: string): string {
  const s = raw.replace(/\s+/gu, ' ').replace(UNSAFE, '').replace(/ {2,}/g, ' ').replace(/^ /, '')
  const g = graphemes(s)
  return g.length > TICKET_NAME_MAX ? g.slice(0, TICKET_NAME_MAX).join('') : s
}

/** The name as stored and printed: cleaned as above, then trimmed. */
export const sanitizeTicketName = (raw: string): string => cleanTicketNameInput(raw).trim()

let nameCache: string | null = null
const nameListeners = new Set<() => void>()

function readName(): string {
  try {
    return sanitizeTicketName(localStorage.getItem(NAME_KEY) ?? '')
  } catch {
    return ''
  }
}

function subscribeName(listener: () => void) {
  nameListeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key !== NAME_KEY && e.key !== null) return
    nameCache = readName()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    nameListeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** The name printed on the ticket, or '' if none. Call after mount only. */
export const getTicketName = (): string => (nameCache ??= readName())

/** The stored ticket name ('' on the server and during hydration). */
export const useTicketName = (): string => useSyncExternalStore(subscribeName, getTicketName, () => '')

/** Save the name (sanitised); an empty name removes it. */
export function setTicketName(name: string) {
  const clean = sanitizeTicketName(name)
  nameCache = clean
  try {
    if (clean) localStorage.setItem(NAME_KEY, clean)
    else localStorage.removeItem(NAME_KEY)
  } catch {
    // Storage unavailable: the name lasts for this visit only.
  }
  for (const l of nameListeners) l()
}

/** "Start again": clear every stamp and the name. */
export function resetTicket() {
  reset()
  setTicketName('')
}
