'use client'

import { useLayoutEffect, useSyncExternalStore } from 'react'
import { ui } from '@/data/ui'
import { useT } from '@/lib/i18n'

/**
 * Light / dark / system for reading pages (PROMPT.md §14). The `<head>` script in the root layout applies the stored
 * choice before paint; this control changes it and re-applies it in a layout effect, because Strict Mode's remount in
 * dev clears attributes set by that script (AGENTS.md). The choice cycles Auto (system) -> Light -> Dark, is remembered
 * in localStorage, follows other tabs, and in Auto keeps `color-scheme` in step with the system setting.
 */

type ReadingTheme = 'system' | 'light' | 'dark'
const KEY = 'udarata:reading-theme'
const ORDER: ReadingTheme[] = ['system', 'light', 'dark']

let current: ReadingTheme | null = null
const listeners = new Set<() => void>()

function readStored(): ReadingTheme {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return
    current = readStored()
    l()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}
const getSnapshot = () => (current ??= readStored())
const getServerSnapshot = (): ReadingTheme => 'system'

function apply(theme: ReadingTheme) {
  const root = document.documentElement
  root.setAttribute('data-theme', theme)
  const scheme =
    theme === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme
  root.style.colorScheme = scheme
}

function store(theme: ReadingTheme) {
  current = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Storage unavailable: the choice lasts for this page only.
  }
  for (const l of listeners) l()
}

export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const t = useT()

  useLayoutEffect(() => {
    apply(theme)
    if (theme !== 'system') return
    // Auto: follow the system setting while the page is open.
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => apply('system')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])

  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length]!
  return (
    <button
      type="button"
      onClick={() => store(next)}
      aria-label={`${t(ui.readingTheme.label)}: ${t(ui.readingTheme[theme])}`}
      className="flex min-h-11 items-center gap-2 rounded-md px-2 text-sm text-text-soft hover:text-text"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {theme === 'system' ? (
          <path d="M9 2a7 7 0 0 1 0 14Z" fill="currentColor" />
        ) : theme === 'dark' ? (
          <circle cx="9" cy="9" r="7" fill="currentColor" />
        ) : null}
      </svg>
      <span aria-hidden="true">{t(ui.readingTheme[theme])}</span>
    </button>
  )
}
