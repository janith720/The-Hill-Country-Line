/**
 * The base path the site is served under: '' normally, '/The-Hill-Country-Line' in the GitHub Pages build
 * (next.config.ts). next/link and the router add it themselves; URLs built by hand (a plain `<a href>`, a
 * next/image `src`) need `withBase`.
 */
export const BASE_PATH: string = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** A root-relative path (`/#ella`, `/photos/x.jpg`) under the base path. */
export const withBase = (path: string): string => `${BASE_PATH}${path}`
