import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

/**
 * Stage 9 (PROMPT.md §18.4): the final screenshot pass. The ride at each of the five stops, in the tunnel, on the
 * bridge and in the loop, by day and by night; the Sinhala ride at the title and Badulla (and at 360 px); every reading
 * page in light and dark; the station pages in Sinhala. Both project sizes (1440×900, 390×844). Screenshots go to
 * test-results/final/<name>-<width>x<height>.png for a visual review. Fails on any console error.
 */

const OUT = 'test-results/final'

type RideDebug = {
  s: number
  u: number
  trainU: number
  speed: number
  frames: number
  nightMix: number
  drawCalls: number
  triangles: number
  cameraPos: number[]
  setNight(v: number): void
  setQuality(q: 'high' | 'low'): void
}
type Win = Window & { __ride?: RideDebug }

const RIDE_SHOTS: { name: string; s: number }[] = [
  { name: 'nanu-oya', s: 0.03 },
  { name: 'pattipola', s: 0.18 },
  { name: 'tunnel', s: 0.245 },
  { name: 'ella', s: 0.445 },
  { name: 'bridge', s: 0.5655 },
  { name: 'demodara', s: 0.65 },
  { name: 'loop', s: 0.75 },
  { name: 'badulla', s: 1 },
]

const STOPS = ['nanu-oya', 'pattipola', 'ella', 'demodara', 'badulla'] as const
const READING = [
  ...STOPS.map((s) => `/station/${s}`),
  '/map',
  '/how-it-was-built',
  '/plan',
  '/ticket',
  '/about',
  '/station/nowhere',
]

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${msg.text()} (${msg.location().url})`)
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

const vp = (page: Page) => {
  const v = page.viewportSize()
  return v ? `${v.width}x${v.height}` : 'unknown'
}
const shot = (page: Page, name: string, fullPage = false) =>
  page.screenshot({ path: `${OUT}/${name}-${vp(page)}.png`, fullPage })

/** Noon in Colombo, so the night invitation never covers a shot. Date only; timers and rAF keep running. */
const noon = (page: Page) => page.clock.setFixedTime(new Date('2026-12-20T12:00:00+05:30'))

async function waitForScene(page: Page) {
  await page.locator('canvas').first().waitFor({ state: 'attached', timeout: 30_000 })
  await page.waitForFunction(() => ((window as Win).__ride?.frames ?? 0) > 2, null, { timeout: 30_000 })
}

async function scrollToS(page: Page, s: number) {
  await page.evaluate((v) => {
    const range = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: v * range, behavior: 'instant' })
  }, s)
}

async function settle(page: Page, ms = 3000) {
  await page.waitForTimeout(ms)
  await page.waitForFunction(
    () => {
      const r = (window as Win).__ride
      return !!r && Math.abs(r.u - r.trainU) < 1e-5 && Math.abs(r.speed) < 0.01
    },
    null,
    { timeout: 30_000, polling: 100 },
  )
  await page.waitForTimeout(1200)
}

test.beforeAll(() => mkdirSync(OUT, { recursive: true }))

for (const night of [false, true]) {
  test(`final look: the ride by ${night ? 'night' : 'day'}`, async ({ page }) => {
    test.setTimeout(420_000)
    const errors = watchErrors(page)
    await noon(page)
    await page.goto('/')
    await waitForScene(page)
    await page.evaluate((n) => {
      const r = (window as Win).__ride!
      r.setQuality('high')
      r.setNight(n ? 1 : 0)
    }, night)
    for (const { name, s } of RIDE_SHOTS) {
      await scrollToS(page, s)
      await settle(page)
      const r = await page.evaluate(() => (window as Win).__ride!)
      expect(r.cameraPos.every(Number.isFinite)).toBe(true)
      expect(r.nightMix).toBeCloseTo(night ? 1 : 0, 2)
      await shot(page, `ride-${name}-${night ? 'night' : 'day'}`)
    }
    expect(errors).toEqual([])
  })
}

test('final look: the ride in Sinhala, at the title and at Badulla (and at 360 px)', async ({ page }) => {
  test.setTimeout(240_000)
  const errors = watchErrors(page)
  await noon(page)
  await page.addInitScript(() => localStorage.setItem('udarata:lang', 'si'))
  const run = async () => {
    await page.goto('/')
    await waitForScene(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'si')
    await settle(page, 1500)
    await shot(page, 'ride-si-title')
    await scrollToS(page, 0.445)
    await settle(page)
    await shot(page, 'ride-si-ella')
    await scrollToS(page, 1)
    await settle(page)
    await shot(page, 'ride-si-badulla')
  }
  await run()
  if (page.viewportSize()!.width < 500) {
    await page.setViewportSize({ width: 360, height: 760 })
    await run()
  }
  expect(errors).toEqual([])
})

for (const theme of ['light', 'dark'] as const) {
  test(`final look: every reading page in ${theme}`, async ({ page }) => {
    test.setTimeout(300_000)
    const errors = watchErrors(page)
    await noon(page)
    await page.addInitScript((t) => {
      localStorage.setItem('udarata:reading-theme', t)
      localStorage.setItem('udarata:stamps', JSON.stringify(['nanu-oya', 'pattipola', 'ella']))
    }, theme)
    for (const path of READING) {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      if (path.startsWith('/station/') && path !== '/station/nowhere') await waitForScene(page)
      if (path === '/map') {
        await page.waitForFunction(() => ((window as Window & { __map?: { frames: number } }).__map?.frames ?? 0) > 2, null, {
          timeout: 60_000,
        })
      }
      await page.waitForTimeout(2500)
      const name = path === '/station/nowhere' ? 'not-found' : path.replace(/^\//, '').replace('/', '-')
      await shot(page, `page-${name}-${theme}`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
    // The two 3D figures on How It Was Built, each in view.
    await page.goto('/how-it-was-built')
    for (const id of ['loop', 'bridge']) {
      await page.locator(`.built-view[data-model="${id}"]`).scrollIntoViewIfNeeded()
      await page.waitForFunction(
        (m) => {
          const b = (window as Window & { __built?: { mounted: string | null; frames: number } }).__built
          return !!b && b.mounted === m && b.frames > 0
        },
        id,
        { timeout: 60_000 },
      )
      await page.waitForTimeout(2500)
      await shot(page, `page-built-${id}-${theme}`)
    }
    // The ticket's download buttons and what follows them.
    await page.goto('/ticket')
    await page.locator('.ticket-keep').first().scrollIntoViewIfNeeded().catch(() => {})
    await page.waitForTimeout(500)
    await shot(page, `page-ticket-actions-${theme}`)
    expect(errors.filter((e) => !/status of 404/.test(e))).toEqual([])
  })
}

test('final look: the station pages in Sinhala', async ({ page }) => {
  test.setTimeout(240_000)
  const errors = watchErrors(page)
  await noon(page)
  await page.addInitScript(() => {
    localStorage.setItem('udarata:lang', 'si')
    localStorage.setItem('udarata:reading-theme', 'light')
  })
  for (const slug of STOPS) {
    await page.goto(`/station/${slug}`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'si')
    await waitForScene(page)
    await page.waitForTimeout(2000)
    await shot(page, `station-si-${slug}`)
    await page.locator('.station-prose').scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)
    await shot(page, `station-si-${slug}-story`)
  }
  expect(errors).toEqual([])
})
