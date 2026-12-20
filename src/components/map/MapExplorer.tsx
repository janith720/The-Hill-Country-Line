'use client'

import dynamic from 'next/dynamic'
import { useState, useSyncExternalStore } from 'react'
import type { Localized } from '@/data/types'
import { ui } from '@/data/ui'
import { T, useT } from '@/lib/i18n'
import { useReducedMotion } from '@/lib/motion'
import { getRideServerSnapshot, getRideSnapshot, subscribeRide } from '@/lib/rideStore'
import { useCanvasReady } from '@/lib/useCanvasReady'
import { ElevationProfile } from './ElevationProfile'
import { StationPanel } from './StationPanel'

// three.js, R3F and drei arrive in this chunk only, after first paint (PROMPT.md §7).
const MapScene = dynamic(() => import('@/three/map/MapScene'), { ssr: false })

/**
 * The interactive part of /map: the 3D relief (its own canvas, loaded after first paint, or a note without WebGL),
 * the elevation profile and the selected station's panel, all sharing one selection (src/lib/mapStore.ts).
 * On touch screens the map only turns while "Turn the map" is on, so a swipe over it still scrolls the page.
 */
export function MapExplorer({ taglines }: { taglines: Record<string, Localized> }) {
  const t = useT()
  const ready = useCanvasReady()
  const [orbitOn, setOrbitOn] = useState(false)
  const reduced = useReducedMotion()
  const { calm } = useSyncExternalStore(subscribeRide, getRideSnapshot, getRideServerSnapshot)

  const orbit = ready ? !ready.touch || orbitOn : false

  return (
    <>
      <figure className="map-figure">
        {ready && !ready.webgl ? (
          <T as="p" value={ui.map.noWebgl} className="map-view-note--static" />
        ) : (
          <div className="map-view" data-orbit={orbit} aria-hidden="true">
            {ready?.webgl && (
              <MapScene orbit={orbit} touch={ready.touch} calm={calm || reduced} comingLater={t(ui.map.comingLater)} />
            )}
            {!ready && <T as="p" value={ui.map.loading} className="map-view-note" />}
          </div>
        )}
        <figcaption className="map-figcaption">
          <T value={ui.map.exaggeration} className="map-exaggeration" />
          {ready?.webgl && (
            <>
              {' '}
              <T value={ui.map.orbitHint} className="map-orbit-hint" />
            </>
          )}
          {ready?.webgl && ready.touch && (
            <button
              type="button"
              className="map-orbit-toggle"
              aria-pressed={orbitOn}
              onClick={() => setOrbitOn((v) => !v)}
            >
              <T value={ui.map.orbit} />
            </button>
          )}
        </figcaption>
      </figure>

      <div className="map-explore">
        <section aria-labelledby="profile-h" className="map-profile-section">
          <h2 id="profile-h" className="station-h2">
            <T value={ui.map.profileTitle} />
          </h2>
          <ElevationProfile />
        </section>
        <StationPanel taglines={taglines} />
      </div>
    </>
  )
}
