import type { Localized } from '@/data/types'

/** Site languages (PROMPT.md §5). Plain helpers, safe on the server and the client. */
export type Lang = 'en' | 'si'
/** A language a single string can be shown in (Tamil for station names). */
export type TextLang = Lang | 'ta'

/** The string for `lang`, falling back to English where a translation is missing, and the language it is in. */
export function pick(value: Localized, lang: TextLang): { text: string; lang: TextLang } {
  if (lang === 'si' && value.si) return { text: value.si, lang: 'si' }
  if (lang === 'ta' && value.ta) return { text: value.ta, lang: 'ta' }
  return { text: value.en, lang: 'en' }
}

/** Replace `{key}` placeholders in every language of a template. */
export function fillTemplate(template: Localized, values: Record<string, string | number>): Localized {
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m))
  const out: Localized = { en: fill(template.en), si: fill(template.si) }
  if (template.ta !== undefined) out.ta = fill(template.ta)
  return out
}
