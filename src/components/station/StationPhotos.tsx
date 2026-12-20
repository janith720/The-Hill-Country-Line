'use client'

import Image from 'next/image'
import type { Photo } from '@/data/types'
import { ui } from '@/data/ui'
import { withBase } from '@/lib/basePath'
import { T, useT } from '@/lib/i18n'
import { fillTemplate } from '@/lib/text'

/**
 * A station's photos (PROMPT.md §8): the first large, the rest in a strip, each with caption, date, credit and alt
 * text. Local files from public/photos/ only. The caller renders nothing at all when there are no photos.
 */
export function StationPhotos({ photos }: { photos: readonly Photo[] }) {
  const t = useT()
  const [first, ...rest] = photos
  if (!first) return null
  const figure = (p: Photo, large: boolean) => (
    <figure key={p.src} className={large ? 'station-photo station-photo--large' : 'station-photo'}>
      <div className="station-photo-frame">
        <Image
          src={withBase(p.src)}
          alt={t(p.alt)}
          fill
          sizes={large ? '(min-width: 48rem) 44rem, 100vw' : '(min-width: 48rem) 14rem, 45vw'}
          className="object-cover"
        />
      </div>
      <figcaption className="station-photo-caption">
        <T value={p.caption} />{' '}
        <span className="text-text-soft">
          {p.date}
          {p.credit && (
            <>
              {' · '}
              <T value={fillTemplate(ui.station.photoCredit, { name: p.credit })} />
            </>
          )}
        </span>
      </figcaption>
    </figure>
  )
  return (
    <div className="station-photos">
      {figure(first, true)}
      {rest.length > 0 && <div className="station-photo-strip">{rest.map((p) => figure(p, false))}</div>}
    </div>
  )
}
