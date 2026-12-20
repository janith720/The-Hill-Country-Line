'use client'

import { ui } from '@/data/ui'
import { setLang, useLang, useT, type Lang } from '@/lib/i18n'

const OPTIONS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'si', label: 'සිංහල' },
]

/** English / සිංහල, a two-option toggle. Each label is written in its own language. */
export function LangSwitch({ dark }: { dark: boolean }) {
  const lang = useLang()
  const t = useT()
  return (
    <div role="group" aria-label={t(ui.language)} className="flex items-center">
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          lang={o.id}
          aria-pressed={lang === o.id}
          onClick={() => setLang(o.id)}
          className={`min-h-11 rounded-md px-2 text-sm leading-none sm:px-2.5 ${
            dark
              ? 'text-cream/75 hover:text-cream aria-pressed:text-cream aria-pressed:underline'
              : 'text-text-soft hover:text-text aria-pressed:text-text aria-pressed:underline'
          } decoration-brass decoration-2 underline-offset-[6px]`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
