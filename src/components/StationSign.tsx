import type { Localized } from '@/data/types'

/**
 * The enamel name plate of a station sign (PROMPT.md §14): Sinhala on top, then Tamil, then English, as on the real
 * signs. Cream with ink lettering in every mode. The English name is the heading (`h1` on station pages, `h2` on the
 * ride); the Sinhala and Tamil lines carry their `lang`. Shared by the ride's station moments and the station pages.
 */
export function SignPlate({
  name,
  heading: Heading,
  id,
}: {
  name: Localized & { ta?: string }
  heading: 'h1' | 'h2'
  id?: string
}) {
  return (
    <div className="station-sign-plate">
      <p lang="si" className="station-sign-si">
        {name.si}
      </p>
      {name.ta && (
        <p lang="ta" className="station-sign-ta">
          {name.ta}
        </p>
      )}
      <Heading id={id} lang="en" className="station-sign-en">
        {name.en}
      </Heading>
    </div>
  )
}
