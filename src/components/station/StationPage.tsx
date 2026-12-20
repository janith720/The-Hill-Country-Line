import Link from 'next/link'
import type { CSSProperties } from 'react'
import { roundElevation, roundKm } from '@/data/line'
import { stations } from '@/data/stations'
import type { Station } from '@/data/types'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { formatInt } from '@/lib/rideHud'
import { fillTemplate } from '@/lib/text'
import { THEME_SPECS } from '@/lib/themes'
import { SignPlate } from '../StationSign'
import { ClaimBadge } from './ClaimBadge'
import { CollectStamp } from './CollectStamp'
import { RouteDivider } from './RouteDivider'
import { knownSourceIds, Sources } from './Sources'
import { StationPhotos } from './StationPhotos'

/** Every source id the page cites, in the order the page first uses them, without duplicates. */
export function stationSourceIds(st: Station): string[] {
  const ids = [
    ...st.sources,
    ...(st.claims ?? []).flatMap((c) => c.sources),
    ...st.surprise.sources,
    ...st.windowView.flatMap((w) => w.sources),
    ...(st.food?.sources ?? []),
    ...st.nearby.flatMap((n) => n.sources),
  ]
  return knownSourceIds(ids)
}

/**
 * A station page (PROMPT.md §8). The persistent ride canvas (root layout) is parked at this stop and shows through
 * the top of the page under a light veil; below it, a solid reading surface: the sign (the page's h1), the story with
 * its badges, one surprising thing, what to look for from the window, photos if there are any, food and nearby
 * places, the sources, and the way back to the train. One layout for every stop; the accent, light and scene come
 * from the station's theme.
 */
export function StationPage({ station: st }: { station: Station }) {
  const index = stations.findIndex((s) => s.slug === st.slug)
  const prev = index > 0 ? stations[index - 1] : undefined
  const next = index >= 0 && index < stations.length - 1 ? stations[index + 1] : undefined
  const theme = THEME_SPECS[st.themeId]
  const vars = {
    '--station-accent': theme.accent,
    '--sky-top': theme.sky[0],
    '--sky-mid': theme.sky[1],
    '--sky-horizon': theme.sky[2],
  } as CSSProperties
  const sourceIds = stationSourceIds(st)
  const badgesFor = (i: number) => (st.claims ?? []).filter((c) => c.kind !== 'fact' && c.paragraph === i)

  return (
    <div className="station-page" style={vars} data-station={st.slug}>
      <CollectStamp slug={st.slug} />
      {/* Behind the canvas: the station's sky, shown until the scene's first frame (and without WebGL). */}
      <div className="station-sky" aria-hidden="true" />
      <div className="station-hero" aria-hidden="true" />

      <main id="main" tabIndex={-1} className="station-body">
        <div className="station-sign station-sign--page">
          <SignPlate name={st.name} heading="h1" />
          <div className="station-sign-page-body">
            <p className="station-sign-page-figures">
              <T value={fillTemplate(ui.sign.height, { n: formatInt(roundElevation(st.elevation)) })} />
              <T value={fillTemplate(ui.sign.distance, { n: formatInt(roundKm(st.km)) })} />
            </p>
            <T as="p" value={st.tagline} className="station-tagline" />
          </div>
        </div>

        <div className="station-column">
          <RouteDivider slug={st.slug} />

          <section aria-labelledby="story-h" className="station-section">
            <h2 id="story-h" className="station-h2">
              <T value={ui.station.story} />
            </h2>
            <div className="station-prose">
              {st.story.map((p, i) => (
                <p key={i}>
                  <T value={p} />
                  {badgesFor(i).map((c, j) => (
                    <span key={j}>
                      {' '}
                      <ClaimBadge claim={c} />
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </section>

          <section aria-labelledby="surprise-h" className="station-section">
            <h2 id="surprise-h" className="station-h2">
              <T value={ui.station.surprise} />
            </h2>
            <p className="station-surprise">
              <T value={st.surprise.text} />
              {st.surprise.kind !== 'fact' && (
                <>
                  {' '}
                  <ClaimBadge claim={st.surprise} />
                </>
              )}
            </p>
            {st.surprise.attribution && (
              <p className="station-attribution">
                <span aria-hidden="true">— </span>
                <T value={st.surprise.attribution} />
              </p>
            )}
          </section>

          <RouteDivider slug={st.slug} />

          <section aria-labelledby="window-h" className="station-section">
            <h2 id="window-h" className="station-h2">
              <T value={ui.station.window} />
            </h2>
            <ol className="station-window">
              {st.windowView.map((w, i) => (
                <li key={i}>
                  {w.side && (
                    <T
                      as="p"
                      value={w.side === 'left' ? ui.station.sideLeft : ui.station.sideRight}
                      className="station-side"
                    />
                  )}
                  <T as="p" value={w.text} />
                </li>
              ))}
            </ol>
          </section>

          {st.photos.length > 0 && (
            <section aria-labelledby="photos-h" className="station-section">
              <h2 id="photos-h" className="station-h2">
                <T value={ui.station.photos} />
              </h2>
              <StationPhotos photos={st.photos} />
            </section>
          )}

          <div className={st.food ? 'station-pair' : undefined}>
            {st.food && (
              <section aria-labelledby="food-h" className="station-section">
                <h2 id="food-h" className="station-h2">
                  <T value={ui.station.food} />
                </h2>
                <div className="station-place">
                  <T as="h3" value={st.food.name} className="station-h3" />
                  <T as="p" value={st.food.text} />
                </div>
              </section>
            )}
            <section aria-labelledby="nearby-h" className="station-section">
              <h2 id="nearby-h" className="station-h2">
                <T value={ui.station.nearby} />
              </h2>
              <ul className="station-places">
                {st.nearby.map((n, i) => (
                  <li key={i} className="station-place">
                    <T as="h3" value={n.name} className="station-h3" />
                    <T as="p" value={n.text} />
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <RouteDivider slug={st.slug} />

          <Sources ids={sourceIds} />

          <nav aria-labelledby="stations-h" className="station-nav">
            <T as="h2" value={ui.station.stations} id="stations-h" className="sr-only" />
            <Link href={{ pathname: '/', hash: st.slug }} scroll={false} className="btn-primary station-return">
              <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
                <path d="M17 6H3M8 1L3 6l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              <T value={ui.station.returnToTrain} />
            </Link>
            <ul className="station-adjacent">
              {prev && (
                <li>
                  <Link href={`/station/${prev.slug}`} rel="prev" className="station-adjacent-link">
                    <T value={ui.station.previous} className="station-adjacent-label" />
                    <span className="station-adjacent-name">
                      <span aria-hidden="true">← </span>
                      <T value={prev.name} />
                    </span>
                  </Link>
                </li>
              )}
              {next && (
                <li className="station-adjacent-next">
                  <Link href={`/station/${next.slug}`} rel="next" className="station-adjacent-link">
                    <T value={ui.station.next} className="station-adjacent-label" />
                    <span className="station-adjacent-name">
                      <T value={next.name} />
                      <span aria-hidden="true"> →</span>
                    </span>
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </main>
    </div>
  )
}
