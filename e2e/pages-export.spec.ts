import { expect, test, type Page } from '@playwright/test'

/**
 * Smoke test of the GitHub Pages static export (`npm run build:pages`) served under its sub-path. Skipped unless
 * PAGES_URL is set, so the normal suite is unaffected. Serve the folder that holds `The-Hill-Country-Line/` (a copy
 * of or link to out/) with any static server, then, for example:
 *
 *   PAGES_URL=http://localhost:3801/The-Hill-Country-Line/ PW_CHANNEL=chrome npx playwright test pages-export
 *
 * (PAGES_URL also stops playwright.config.ts from building and starting the normal server.) Fails on any console
 * error and on any response of 400 or more from the site. Screenshots go to PAGES_SHOTS (default
 * test-results/pages-export).
 */

const PAGES_URL = process.env.PAGES_URL ?? ''
const BASE = PAGES_URL.endsWith('/') ? PAGES_URL : `${PAGES_URL}/`
const BASE_PATH = PAGES_URL ? new URL(BASE).pathname.replace(/\/$/, '') : ''
const SHOTS = process.env.PAGES_SHOTS || 'test-results/pages-export'

test.skip(!PAGES_URL, 'PAGES_URL is not set: the GitHub Pages smoke test only runs against a served static export.')

type RideDebug = { s: number; u: number; trainU: number; speed: number; frames: number }
type Win = Window & { __ride?: RideDebug; __built?: { frames: number; mounted: null | 'loop' | 'bridge' } }

/** An absolute URL under the export's base, from a site path such as `/station/ella/`. */
const at = (path: string) => new URL(path.replace(/^\//, ''), BASE).toString()
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const vp = (page: Page) => `${page.viewportSize()!.width}x${page.viewportSize()!.height}`

/** Console errors, page errors and failed responses (status 400 or more) from the site's own origin. */
function watch(page: Page): string[] {
  const problems: string[] = []
  const origin = new URL(BASE).origin
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`console: ${msg.text()} (${msg.location().url})`)
  })
  page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`))
  page.on('response', (res) => {
    if (res.url().startsWith(origin) && res.status() >= 400) problems.push(`${res.status()}: ${res.url()}`)
  })
  page.on('requestfailed', (req) => {
    const why = req.failure()?.errorText ?? ''
    // A navigation or prefetch the page itself cancels is not a missing asset.
    if (req.url().startsWith(origin) && !/ERR_ABORTED/.test(why)) problems.push(`failed: ${req.url()} ${why}`)
  })
  return problems
}

const ride = (page: Page) => page.evaluate(() => (window as Win).__ride!)

async function waitForScene(page: Page) {
  await page.locator('canvas').first().waitFor({ state: 'attached', timeout: 30_000 })
  await page.waitForFunction(() => ((window as Win).__ride?.frames ?? 0) > 2, null, { timeout: 30_000 })
}

async function settle(page: Page, ms = 1500) {
  await page.waitForTimeout(ms)
  await page.waitForFunction(
    () => {
      const r = (window as Win).__ride
      return !!r && Math.abs(r.u - r.trainU) < 1e-5 && Math.abs(r.speed) < 0.01
    },
    null,
    { timeout: 30_000, polling: 100 },
  )
}

async function scrollToS(page: Page, s: number) {
  await page.evaluate((s) => {
    window.scrollTo({ top: s * (document.documentElement.scrollHeight - window.innerHeight), behavior: 'instant' })
  }, s)
}

/** Opens the phone menu first when the control lives inside it. */
async function pressInHeader(page: Page, name: RegExp | string) {
  const menu = page.getByRole('button', { name: 'Menu' })
  if ((await menu.isVisible()) && (await menu.getAttribute('aria-expanded')) !== 'true') await menu.click()
  await page.getByRole('button', { name }).first().click()
}

test('pages: the ride loads under the base path, step off at Ella and back on', async ({ page }) => {
  test.setTimeout(180_000)
  const problems = watch(page)
  await page.goto(BASE)
  await waitForScene(page)
  expect((await ride(page)).frames).toBeGreaterThan(0)
  await page.screenshot({ path: `${SHOTS}/ride-start-${vp(page)}.png` })

  // Scroll to Ella: its sign shows.
  await scrollToS(page, 0.445)
  await settle(page, 2500)
  const ella = page.locator('[data-moment="ella"]')
  await expect(ella).toHaveAttribute('data-active', 'true')
  await expect(ella.locator('.station-sign')).toBeVisible()
  await page.screenshot({ path: `${SHOTS}/ride-ella-${vp(page)}.png` })

  await ella.getByRole('link', { name: 'Step off here' }).click()
  await expect(page).toHaveURL(new RegExp(`${esc(BASE_PATH)}/station/ella/$`))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ella')
  await page.screenshot({ path: `${SHOTS}/station-ella-${vp(page)}.png` })

  await page.getByRole('link', { name: 'Return to the train' }).click()
  await expect(page).toHaveURL(new RegExp(`${esc(BASE_PATH)}/#ella$`))
  await page.waitForTimeout(500)
  const r = await ride(page)
  expect(r.trainU).toBeCloseTo(0.5213, 4)
  expect(r.s).toBeCloseTo(0.445, 2)
  await expect(ella).toHaveAttribute('data-active', 'true')

  // A fresh load of a station page and of a /#slug deep link, straight from the server.
  await page.goto(at('/station/ella/'))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ella')
  await page.goto(at('/#demodara'))
  await waitForScene(page)
  await page.waitForTimeout(500)
  expect((await ride(page)).trainU).toBeCloseTo(0.6608, 4)
  expect(problems).toEqual([])
})

test('pages: the instrument strip links carry the base path and work', async ({ page }) => {
  test.setTimeout(120_000)
  const problems = watch(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(BASE)
  await waitForScene(page)
  const strip = page.getByRole('navigation', { name: 'Route' })
  const demodara = strip.getByRole('link', { name: /Demodara/ })
  await expect(demodara).toHaveAttribute('href', `${BASE_PATH}/#demodara`)
  await demodara.click()
  await page.waitForFunction(() => ((window as Win).__ride?.u ?? 0) > 0.66)
  expect((await ride(page)).u).toBeCloseTo(0.6608, 3)
  await strip.getByRole('link', { name: /Pattipola/ }).click()
  await page.waitForFunction(() => ((window as Win).__ride?.u ?? 1) < 0.15)
  expect((await ride(page)).u).toBeCloseTo(0.1472, 3)
  // The plain href also works as a link from outside the ride.
  await page.goto(at('/about/'))
  await page.goto(new URL(`${BASE_PATH}/#ella`, BASE).toString())
  await waitForScene(page)
  await page.waitForTimeout(500)
  expect((await ride(page)).trainU).toBeCloseTo(0.5213, 4)
  expect(problems).toEqual([])
})

test('pages: map, how it was built, plan, ticket and about load cleanly', async ({ page }) => {
  test.setTimeout(180_000)
  const problems = watch(page)
  for (const [path, h1] of [
    ['/map/', /map/i],
    ['/how-it-was-built/', 'How it was built'],
    ['/plan/', /plan/i],
    ['/ticket/', /ticket/i],
    ['/about/', /about/i],
  ] as const) {
    await page.goto(at(path))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1)
    await page.waitForLoadState('networkidle')
    const name = path.replace(/\//g, '') || 'home'
    await page.screenshot({ path: `${SHOTS}/${name}-${vp(page)}.png` })
  }

  // How It Was Built: the loop model renders.
  await page.goto(at('/how-it-was-built/'))
  await page.evaluate(() => {
    const el = document.querySelector('.built-view[data-model="loop"]')!
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 72, behavior: 'instant' })
  })
  await page.waitForFunction(
    () => {
      const b = (window as Win).__built
      return !!b && b.mounted === 'loop' && b.frames > 0
    },
    null,
    { timeout: 60_000 },
  )
  await page.screenshot({ path: `${SHOTS}/built-loop-${vp(page)}.png` })

  // Ticket: the PNG download works.
  await page.goto(at('/ticket/'))
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download square (1080 × 1080)' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('udarata-ticket-square.png')
  const file = `${SHOTS}/ticket-square-${vp(page)}.png`
  await download.saveAs(file)
  expect(problems).toEqual([])
})

test('pages: the language and the reading theme persist on reload', async ({ page }) => {
  test.setTimeout(60_000)
  const problems = watch(page)
  await page.goto(at('/station/ella/'))
  // The theme first: the labels are in English until the language changes.
  while ((await page.locator('html').getAttribute('data-theme')) !== 'dark') await pressInHeader(page, /Reading theme/)
  await pressInHeader(page, 'සිංහල')
  await expect(page.locator('html')).toHaveAttribute('lang', 'si')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'si')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.screenshot({ path: `${SHOTS}/station-ella-si-dark-${vp(page)}.png` })
  expect(problems).toEqual([])
})

test('pages: favicon, sitemap, robots, social images and the not-found page', async ({ page, request }) => {
  const problems = watch(page)
  await page.goto(BASE)
  const icon = await page.locator('link[rel="icon"]').first().getAttribute('href')
  const apple = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
  for (const href of [icon, apple]) {
    expect(href?.startsWith(`${BASE_PATH}/`)).toBe(true)
    expect((await request.get(new URL(href!, BASE).toString())).status()).toBe(200)
  }
  const og = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(og).toBeTruthy()
  expect((await request.get(at(new URL(og!).pathname.slice(BASE_PATH.length)))).status()).toBe(200)

  const sitemap = await (await request.get(at('/sitemap.xml'))).text()
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!)
  expect(locs).toHaveLength(11)
  const site = new URL(locs[0]!)
  expect(site.pathname).toBe(`${BASE_PATH}/`)
  // Every sitemap page exists in the export.
  for (const loc of locs) expect((await request.get(at(new URL(loc).pathname.slice(BASE_PATH.length)))).status()).toBe(200)
  const robots = await (await request.get(at('/robots.txt'))).text()
  expect(robots).toContain(`Sitemap: ${site.origin}${BASE_PATH}/sitemap.xml`)

  // GitHub Pages serves 404.html for any unknown path; a plain static server does not, so open it directly.
  await page.goto(at('/404.html'))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This train doesn’t stop here')
  await page.screenshot({ path: `${SHOTS}/not-found-${vp(page)}.png` })
  expect(problems).toEqual([])
})
