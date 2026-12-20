/** Text in each site language. Tamil covers station names only in v1. */
export type Localized = { en: string; si: string; ta?: string }

/** A source, reused by id from `sources.ts`. */
export type Source = { id: string; title: string; url: string }

export type ClaimKind = 'fact' | 'disputed' | 'legend'

export type Claim = {
  text: Localized
  kind: ClaimKind
  /** Source ids from `sources.ts`. */
  sources: string[]
  /** Who makes the claim, for claims that must be attributed. */
  attribution?: Localized
}

export type ThemeId = 'mist' | 'cloud' | 'tunnel' | 'ridge' | 'gold' | 'jungle' | 'sunset' | 'dusk'

/** Any station on the Main Line, used for the profile, the map and interpolation. */
export type LineStation = {
  id: string
  /** `en` is required; `si` / `ta` may be filled in later for pass-through stations. */
  name: Localized
  /** Metres above sea level (PROMPT.md §4). */
  elevation: number
  /** Kilometres from Colombo Fort (PROMPT.md §4). */
  km: number
  /** True for the five v1 stops. */
  stop: boolean
  /** Station page slug, for stops. */
  slug?: string
  /** On the v1 Nanu Oya-Badulla section. */
  inV1: boolean
  /** Arc-length position on the ride curve (0-1). Only for v1 stations. */
  u?: number
  /** Drawn as a short spur off the main line (Kandy, on the Matale branch). */
  spur?: boolean
}

export type Photo = {
  src: string
  alt: Localized
  caption: Localized
  date: string
  credit: string
}

export type SourcedText = { text: Localized; side?: 'left' | 'right'; sources: string[] }

/** One of the five stops, with its page content. */
export type Station = {
  slug: string
  name: Localized & { ta: string }
  elevation: number
  km: number
  tagline: Localized
  /** 2-4 short paragraphs, 120-180 words in all. */
  story: Localized[]
  surprise: Claim
  windowView: SourcedText[]
  /** Omitted where no local food is sourced (research.md §9), rather than invented. */
  food?: { name: Localized; text: Localized; sources: string[] }
  nearby: { name: Localized; text: Localized; sources: string[] }[]
  themeId: ThemeId
  photos: Photo[]
  sources: string[]
  /**
   * The badged statements made in `story`, each with its kind and sources. `paragraph` (0-based) places a disputed or
   * legend claim's badge at the end of that story paragraph; facts carry no badge.
   */
  claims?: (Claim & { paragraph?: number })[]
}

export type LineSectionState = 'running' | 'closed' | 'limited'

export type LineStatus = {
  /** ISO date, YYYY-MM-DD. */
  checkedOn: string
  sections: { from: string; to: string; state: LineSectionState }[]
  note: Localized
  sources: { title: string; url: string }[]
}

/** One ride caption (PROMPT.md §6 "On screen"). Ranges never overlap; at most 35 English words. */
export type RideCaption = {
  id: string
  sStart: number
  sEnd: number
  /** The title card only: the site name, shown in both English and Sinhala whatever the language. */
  heading?: Localized
  text: Localized
  /** Used by the Night train when `text` mentions daylight or a distant view. */
  nightText?: Localized
  stationSlug?: string
  /** Set when the caption states a fact; then `sources` is required by the tests. */
  claimKind?: ClaimKind
  sources?: string[]
}

/** A stretch of the ride from the §6 pacing table. */
export type RideSegment = {
  id: string
  sStart: number
  sEnd: number
  themeFrom: ThemeId
  themeTo: ThemeId
  /** What happens, for authors and tests. Not shown on screen. */
  note: string
}

/** The dwell window at a stop, with the one line of story shown on the station sign. */
export type StationMoment = {
  slug: string
  sStart: number
  sEnd: number
  line: Localized
  kind: ClaimKind
  sources: string[]
}

/** A chapter of /how-it-was-built (PROMPT.md §9). Parts are optional; each chapter uses the ones it needs. */
export type BuiltChapter = {
  id: 'loop' | 'nine-arches' | 'people' | 'repair'
  title: Localized
  lede: Localized
  /** Chapter 1: problem, idea, result. */
  steps?: { label: Localized; claim: Claim }[]
  /** Chapter 2: "What the records show". */
  records?: Claim[]
  /** Chapter 2: "What people tell". */
  told?: Claim[]
  /** Paragraphs, each one badged claim. */
  body?: Claim[]
  /** A legend shown after the main account, always marked as one. */
  legend?: Claim
  /** An internal link offered at the end of the chapter. */
  link?: { href: string; label: Localized }
  sources: string[]
}

export type TimelineItem = { year: number; text: Localized; kind: ClaimKind; sources: string[] }

/** One piece of travel advice. Plain advice (not a fact) has `sources: []`. */
export type PlanItem = {
  text: Localized
  sources: string[]
  kind?: ClaimKind
  side?: 'left' | 'right'
}

export type PlanSection = {
  id: string
  title: Localized
  items: PlanItem[]
  links?: { label: Localized; url: string }[]
}
