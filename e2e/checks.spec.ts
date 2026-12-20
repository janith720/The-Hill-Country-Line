import { expect, test, type Page } from '@playwright/test'

/**
 * Stage 9 (PROMPT.md §18.3): the end-to-end checks not already covered elsewhere, at both project sizes. Collecting
 * all five stamps by riding (not by seeding storage) and downloading the ticket; Night train and dark reading pages
 * together, remembered across a reload with no flash of either; every page with no console errors and no sideways
 * scroll.
 */

type RideDebug = { u: number; trainU: number; speed: number; frames: number; nightMix: number }
type Win = Window & { __ride?: RideDebug; __themeAtBody?: string; __firstNight?: number[] }

const PAGES = [
  '/',
  '/station/nanu-oya',
  '/station/pattipola',
  '/station/ella',
  '/station/demodara',
  '/station/badulla',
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

const noon = (page: Page) => page.clock.setFixedTime(new Date('2026-12-20T12:00:00+05:30'))

async function waitForScene(page: Page) {
  await page.locator('canvas').first().waitFor({ state: 'attached', timeout: 30_000 })
  await page.waitForFunction(() => ((window as Win).__ride?.frames ?? 0) > 2, null, { timeout: 30_000 })
}

test('ride the line to collect all five stamps, then download the ticket', async ({ page }) => {
  test.setTimeout(180_000)
  const errors = watchErrors(page)
  await noon(page)
  await page.goto('/')
  await waitForScene(page)
  // The ride opens in Nanu Oya's stop, so its stamp comes first.
  await expect(page.getByTestId('stamp-count')).toHaveText('1/5')
  // Scroll down the ride, stopping in each station's dwell window.
  for (const slug of ['nanu-oya', 'pattipola', 'ella', 'demodara', 'badulla']) {
    await page.evaluate((sl) => {
      const m = document.querySelector<HTMLElement>(`[data-moment="${sl}"]`)!
      const s = (Number(m.dataset.s0) + Number(m.dataset.s1)) / 2
      const range = document.documentElement.scrollHeight - window.innerHeight
      window.scrollTo({ top: s * range, behavior: 'instant' })
    }, slug)
    await expect(page.locator(`[data-moment="${slug}"]`)).toHaveAttribute('data-active', 'true')
  }
  await expect(page.getByTestId('stamp-count')).toHaveText('5/5')

  // "Get your ticket" at the end of the line.
  await page.getByRole('link', { name: 'Get your ticket' }).click()
  await expect(page).toHaveURL(/\/ticket$/)
  await expect(page.getByTestId('ticket-count')).toHaveText('5 of 5 stamps')
  await expect(page.locator('li[data-collected="true"]')).toHaveCount(5)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download for a story (1080 × 1920)' }).click(),
  ])
  expect(download.suggestedFilename()).toMatch(/\.png$/)
  const path = await download.path()
  expect(path).toBeTruthy()
  expect(errors).toEqual([])
})

test('Night train and dark pages together: both remembered after a reload, with no flash of either', async ({ page }) => {
  test.setTimeout(180_000)
  const errors = watchErrors(page)
  await noon(page)
  // The reading theme at the moment <body> exists, and the night blend on the 3D scene's first three frames.
  await page.addInitScript(() => {
    const w = window as Win
    const obs = new MutationObserver(() => {
      if (!document.body) return
      const d = document.documentElement
      w.__themeAtBody = `${d.getAttribute('data-theme')}|${d.style.colorScheme}`
      obs.disconnect()
    })
    obs.observe(document, { childList: true, subtree: true })
    w.__firstNight = []
    const tick = () => {
      const r = w.__ride
      if (r && r.frames > 0) w.__firstNight!.push(r.nightMix)
      if (w.__firstNight!.length < 3) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })

  // Dark reading pages, chosen on a reading page.
  await page.goto('/station/ella')
  const menu = page.getByRole('button', { name: 'Menu' })
  const themeBtn = page.getByRole('button', { name: /Reading theme/ })
  const pressTheme = async () => {
    if ((await menu.isVisible()) && (await menu.getAttribute('aria-expanded')) !== 'true') await menu.click()
    await themeBtn.click()
  }
  while ((await page.locator('html').getAttribute('data-theme')) !== 'dark') await pressTheme()

  // The Night train, chosen on the ride.
  await page.goto('/')
  await waitForScene(page)
  await page.getByRole('button', { name: 'Night train' }).click()
  await page.waitForFunction(() => ((window as Win).__ride?.nightMix ?? 0) > 0.999, null, { timeout: 15_000 })

  // Reload the ride: night from the very first frame, no fade up from day.
  await page.reload()
  await waitForScene(page)
  await page.waitForFunction(() => ((window as Win).__firstNight?.length ?? 0) >= 3)
  const first = await page.evaluate(() => (window as Win).__firstNight!)
  for (const n of first) expect(n).toBeGreaterThan(0.999)
  await expect(page.getByRole('button', { name: 'Night train' })).toHaveAttribute('aria-pressed', 'true')

  // Reload a reading page: dark before the first paint, and the parked scene at night.
  await page.goto('/station/ella')
  await page.reload()
  expect(await page.evaluate(() => (window as Win).__themeAtBody)).toBe('dark|dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await waitForScene(page)
  await page.waitForFunction(() => ((window as Win).__firstNight?.length ?? 0) >= 3)
  for (const n of await page.evaluate(() => (window as Win).__firstNight!)) expect(n).toBeGreaterThan(0.999)
  expect(errors).toEqual([])
})

test('every page: no console errors and no sideways scroll', async ({ page }) => {
  test.setTimeout(240_000)
  const errors = watchErrors(page)
  await noon(page)
  for (const path of PAGES) {
    const res = await page.goto(path)
    expect(res?.status(), path).toBe(path === '/station/nowhere' ? 404 : 200)
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await page.waitForTimeout(1500)
    // The ride also at its end, where the footer and the end caption show.
    if (path === '/') {
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
      await page.waitForTimeout(800)
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
  // The 404 is logged by the browser as a failed resource load; nothing else may fail.
  expect(errors.filter((e) => !/status of 404/.test(e))).toEqual([])
})
