'use client'

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react'
import type { Localized } from '@/data/types'
import { pick, type Lang, type TextLang } from './text'

/**
 * The site language (PROMPT.md §5): English or Sinhala, remembered in localStorage and applied after mount, so the
 * server render and the first client render are always English (§19). Tamil covers station names only in v1.
 */

export type { Lang, TextLang }

const KEY = 'udarata:lang'

let current: Lang | null = null
const listeners = new Set<() => void>()

function readStored(): Lang {
  try {
    return localStorage.getItem(KEY) === 'si' ? 'si' : 'en'
  } catch {
    return 'en'
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return
    current = readStored()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const getSnapshot = (): Lang => (current ??= readStored())
const getServerSnapshot = (): Lang => 'en'

export function setLang(lang: Lang) {
  current = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    // Private mode or storage disabled: the choice lasts for this page only.
  }
  for (const l of listeners) l()
}

const LangContext = createContext<Lang>('en')

/** Holds the language for the whole site and keeps `<html lang>` in step. */
export function LangProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return <LangContext value={lang}>{children}</LangContext>
}

export const useLang = (): Lang => useContext(LangContext)

/** A function that turns a Localized value into a string in the current language (for attributes such as aria-label). */
export function useT(): (value: Localized) => string {
  const lang = useLang()
  return (value) => pick(value, lang).text
}

type TTag = 'span' | 'p' | 'h2' | 'h3' | 'strong' | 'small'

/**
 * Renders a Localized value in the current language (or `lang`, to force one), with the matching `lang` attribute, so
 * Sinhala and Tamil get their fonts and line height (globals.css).
 */
export function T({
  value,
  as: Tag = 'span',
  lang,
  className,
  id,
}: {
  value: Localized
  as?: TTag
  lang?: TextLang
  className?: string
  id?: string
}) {
  const siteLang = useLang()
  const shown = pick(value, lang ?? siteLang)
  return (
    <Tag lang={shown.lang} className={className} id={id}>
      {shown.text}
    </Tag>
  )
}
