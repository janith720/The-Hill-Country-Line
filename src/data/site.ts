import type { Localized } from './types'

/**
 * Personal and site settings (PROMPT.md §13). Leave a field empty to hide it everywhere.
 * Never put an email address here.
 */
export const site = {
  siteName: { en: 'Udarata: The Hill Country Line', si: 'උඩරට දුම්රිය මග' } satisfies Localized,
  authorName: '',
  contactUrl: '',
  contactLabel: '',
  repoUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  /** Without it, metadataBase falls back to http://localhost:3000. */
  siteUrl: '',
}
