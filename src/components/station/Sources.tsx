import { sourceById } from '@/data/sources'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { fillTemplate } from '@/lib/text'

/** The script a source title is written in, so Sinhala and Tamil titles get their `lang` (fonts, line height). */
export const titleLang = (title: string): 'si' | 'ta' | undefined =>
  /[\u0D80-\u0DFF]/.test(title) ? 'si' : /[\u0B80-\u0BFF]/.test(title) ? 'ta' : undefined

/** Known source ids only, in order, without duplicates. */
export const knownSourceIds = (ids: readonly string[]): string[] =>
  [...new Set(ids)].filter((id) => sourceById(id) !== undefined)

/**
 * A collapsed list of sources (PROMPT.md §8), each an external link opening in a new tab. Used at the end of station
 * pages and of each chapter on /how-it-was-built. With `anchorPrefix`, each item gets the id `{prefix}-{sourceId}`, so
 * footnote links can point at it (browsers open the details for a fragment inside it).
 */
export function Sources({ ids, anchorPrefix }: { ids: readonly string[]; anchorPrefix?: string }) {
  const list = knownSourceIds(ids)
  return (
    <details className="station-sources">
      <summary>
        <T value={fillTemplate(ui.station.sources, { n: list.length })} />
      </summary>
      <ol>
        {list.map((id) => {
          const src = sourceById(id)!
          return (
            <li key={id} id={anchorPrefix ? `${anchorPrefix}-${id}` : undefined}>
              <a href={src.url} target="_blank" rel="noopener" lang={titleLang(src.title)}>
                {src.title}
              </a>{' '}
              <T value={ui.station.newTab} className="sr-only" />
            </li>
          )
        })}
      </ol>
    </details>
  )
}
