'use client'

import { useEffect, useId, useState } from 'react'
import { ui } from '@/data/ui'
import { builtLive, loopPlace } from '@/lib/builtModels'
import { T, useT } from '@/lib/i18n'
import { ModelFigure } from './ModelFigure'

const PLACE = {
  station: ui.built.loopAtStation,
  circling: ui.built.loopAtCircling,
  tunnel: ui.built.loopAtTunnel,
  out: ui.built.loopAtOut,
} as const

/**
 * Chapter 1's figure: the Demodara loop model and its slider (a labelled native range input, so it works with the
 * keyboard and assistive tech), which runs the train round the loop. The slider's spoken value says where the train is.
 */
export function LoopFigure() {
  const t = useT()
  const id = useId()
  const [value, setValue] = useState(0)

  // The model reads the slider through builtLive; keep it in step when the route is shown again.
  useEffect(() => {
    builtLive.loopT = value / 100
    builtLive.invalidate?.()
  }, [value])

  const place = PLACE[loopPlace(value / 100)]
  return (
    <ModelFigure id="loop" label={t(ui.built.loopFigure)} hint={<T value={ui.built.modelHint} />}>
      <div className="built-slider">
        <label htmlFor={id}>
          <T value={ui.built.loopSlider} />
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          aria-valuetext={`${value}%: ${t(place)}`}
          onChange={(e) => setValue(Number(e.target.value))}
          data-testid="loop-slider"
        />
        <output htmlFor={id} className="built-slider-place" aria-hidden="true">
          <T value={place} />
        </output>
      </div>
    </ModelFigure>
  )
}
