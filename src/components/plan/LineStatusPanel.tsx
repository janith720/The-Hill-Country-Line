import { lineStatus } from '@/data/lineStatus'
import type { LineSectionState, Localized } from '@/data/types'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { formatIsoDate, STATE_LABELS, stationName } from '@/lib/status'
import { titleLang } from '../station/Sources'
import { StaleNotice } from './StaleNotice'

/** Fill `{key}` in each language with that language's value. */
const fillEach = (template: Localized, key: string, value: Localized): Localized => ({
  en: template.en.replace(`{${key}}`, value.en),
  si: template.si.replace(`{${key}}`, value.si),
})

/** The state icon: a tick in a circle, a bar across a circle, or half a circle. Always next to the word. */
function StateIcon({ state }: { state: LineSectionState }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="plan-state-icon">
      <circle cx="10" cy="10" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      {state === 'running' && (
        <path d="M6 10.4 8.8 13 14 7.4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {state === 'closed' && <path d="M5.6 10h8.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
      {state === 'limited' && <path d="M10 1.8a8.2 8.2 0 0 1 0 16.4Z" fill="currentColor" />}
    </svg>
  )
}

/**
 * Line status first (PROMPT.md §11), from src/data/lineStatus.ts: each section along a thin brass line with its state
 * in words and an icon (never colour alone), the date it was last checked, a warning if that is more than 14 days ago
 * (worked out after mount), the note and the sources.
 */
export function LineStatusPanel() {
  const checked = formatIsoDate(lineStatus.checkedOn)
  return (
    <section id="status" aria-labelledby="status-h" className="plan-status">
      <h2 id="status-h" className="station-h2">
        <T value={ui.plan.statusTitle} />
      </h2>
      <T as="p" value={ui.plan.statusIntro} className="plan-status-intro" />
      <p className="plan-checked" data-testid="last-checked">
        <T value={fillEach(ui.plan.lastChecked, 'date', checked)} />
      </p>
      <StaleNotice checkedOn={lineStatus.checkedOn} />

      <T as="p" value={ui.plan.diagram} id="plan-line-label" className="sr-only" />
      <ol className="plan-line" aria-labelledby="plan-line-label">
        {lineStatus.sections.map((s, i) => {
          const ride = s.from === 'Nanu Oya' && s.to === 'Badulla'
          const last = i === lineStatus.sections.length - 1
          return (
            <li key={`${s.from}-${s.to}`} className="plan-sec" data-state={s.state} data-last={last ? 'true' : undefined}>
              <p className="plan-sec-stop" aria-hidden="true">
                <T value={stationName(s.from)} />
              </p>
              <div className="plan-sec-body">
                <p className="sr-only">
                  <T value={fillEach(fillEach(ui.plan.section, 'from', stationName(s.from)), 'to', stationName(s.to))} />
                </p>
                <p className="plan-sec-state">
                  <StateIcon state={s.state} />
                  <T value={STATE_LABELS[s.state]} as="strong" />
                </p>
                {ride && <T as="p" value={ui.plan.thisRide} className="plan-sec-ride" />}
              </div>
              {last && (
                <p className="plan-sec-stop plan-sec-stop--end" aria-hidden="true">
                  <T value={stationName(s.to)} />
                </p>
              )}
            </li>
          )
        })}
      </ol>

      <T as="p" value={lineStatus.note} className="plan-note" />

      <h3 className="station-h3 plan-sources-h">
        <T value={ui.plan.statusSources} />
      </h3>
      <ul className="plan-sources">
        {lineStatus.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener" lang={titleLang(s.title)}>
              {s.title}
            </a>{' '}
            <T value={ui.station.newTab} className="sr-only" />
          </li>
        ))}
      </ul>
    </section>
  )
}
