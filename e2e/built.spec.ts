import { expect, test, type Page } from '@playwright/test'

/**
 * Stage 6: How It Was Built. The four chapters and the timeline read without WebGL; the loop slider runs the train and
 * the hill clears in the tunnel; the bridge assembles with scroll (and is whole with reduced motion); one model holds
 * the page's canvas at a time. Screenshots go to test-results/stage6/<name>-<width>x<height>.png. Fails on any console
 * error.
 */

const SHOTS = 'test-results/stage6'

type Built = {
  loopT: number
  bridgeP: number
  hillOpacity: number
  inTunnel: boolean
  bridgeShown: number
  frames: number
  mounted: null | 'loop' | 'bridge'
}
type BuiltWin = Window & { __built?: Built }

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

const noWebGL = (page: Page) =>
  page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (/webgl/.test(type)) return null
      return (orig as (this: HTMLCanvasElement, t: string, ...r: unknown[]) => RenderingContext | null).call(this, type, ...rest)
    } as typeof orig
  })

const built = (page: Page) => page.evaluate(() => (window as BuiltWin).__built!)

/** Scroll so the element's top sits `offset` px below the header. */
async function scrollToEl(page: Page, selector: string, offset = 72) {
  await page.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel as string)!
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - (off as number), behavior: 'instant' })
    },
    [selector, offset] as const,
  )
}

async function waitForModel(page: Page, id: 'loop' | 'bridge') {
  await page.waitForFunction(
    (m) => {
      const b = (window as BuiltWin).__built
      return !!b && b.mounted === m && b.frames > 0
    },
    id,
    { timeout: 60_000 },
  )
}

test('built: the chapters, sources and timeline read without WebGL', async ({ page }) => {
  const errors = watchErrors(page)
  await noWebGL(page)
  await page.goto('/how-it-was-built')
  await expect(page).toHaveTitle('How It Was Built · Udarata')
  const h1 = page.getByRole('heading', { level: 1 })
  await expect(h1).toHaveCount(1)
  await expect(h1).toHaveText('How it was built')
  for (const name of [
    'The loop that passes under itself',
    'Nine arches',
    'The people who built it and the people it carried',
    'Cut and repaired',
    'Timeline',
  ])
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.getByText(/The 3D model needs WebGL/).first()).toBeVisible()

  // Chapter 1: problem, idea, result; the legend with its badge.
  await expect(page.locator('.built-steps > li')).toHaveCount(3)
  await expect(page.locator('.built-legend .claim-badge')).toHaveText(/Legend/)
  // Chapter 2: both columns and the disputed date.
  await expect(page.getByRole('heading', { name: 'What the records show' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'What people tell' })).toBeVisible()
  await expect(page.locator('.built-date')).toContainText('1919')
  await expect(page.locator('.built-date .claim-badge')).toHaveText(/Disputed/)
  // Chapter 3: footnote links point at the chapter's own source list.
  const fn = page.locator('#people .built-fn a').first()
  const href = (await fn.getAttribute('href'))!
  expect(href).toMatch(/^#people-src-/)
  await expect(page.locator(href)).toHaveCount(1)
  // Chapter 4: the link to the line status.
  await expect(page.getByRole('link', { name: 'Is the train running now?' })).toHaveAttribute('href', '/plan#status')
  // Each chapter ends with its collapsed sources.
  await expect(page.locator('section.built-chapter details.station-sources:not([open])')).toHaveCount(4)

  // The timeline: nine years on the brass line, the disputed ones badged.
  const items = page.locator('ol.built-timeline > li')
  await expect(items).toHaveCount(9)
  expect(await page.locator('ol.built-timeline time').allTextContents()).toEqual([
    '1864',
    '1867',
    '1874',
    '1885',
    '1894',
    '1921',
    '1924',
    '2025',
    '2026',
  ])
  await expect(items.filter({ hasText: '1874' }).locator('.claim-badge')).toHaveText(/Disputed/)
  await expect(page.getByRole('link', { name: 'Plan the real trip' })).toHaveAttribute('href', '/plan')

  const html = await (await page.request.get('/how-it-was-built')).text()
  expect(html).toContain('<link rel="canonical" href="http://localhost:3000/how-it-was-built"/>')
  expect(errors).toEqual([])
})

test('built: the loop slider runs the train and the hill clears in the tunnel (screenshots)', async ({ page }) => {
  test.setTimeout(180_000)
  const errors = watchErrors(page)
  await page.addInitScript(() => localStorage.setItem('udarata:reading-theme', 'light'))
  await page.goto('/how-it-was-built')
  await scrollToEl(page, '.built-view[data-model="loop"]')
  await waitForModel(page, 'loop')
  await expect(page.locator('canvas')).toHaveCount(1)
  const slider = page.getByRole('slider', { name: 'Run the train round the loop' })
  await expect(slider).toHaveValue('0')
  await page.waitForTimeout(1200)
  let b = await built(page)
  expect(b.loopT).toBe(0)
  expect(b.inTunnel).toBe(false)
  expect(b.hillOpacity).toBe(1)
  await page.screenshot({ path: `${SHOTS}/loop-0-${vp(page)}.png` })

  // Keyboard works: one step right.
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect(slider).toHaveValue('1')
  expect((await built(page)).loopT).toBeCloseTo(0.01, 5)

  // Mid-tunnel: the train is beneath the station and the hill turns transparent.
  await slider.fill('84')
  await expect(slider).toHaveAttribute('aria-valuetext', /In the tunnel, beneath the station/)
  await page.waitForFunction(() => {
    const x = (window as BuiltWin).__built!
    return x.inTunnel && x.hillOpacity < 0.2
  })
  await page.screenshot({ path: `${SHOTS}/loop-tunnel-${vp(page)}.png` })

  await slider.press('End')
  await expect(slider).toHaveValue('100')
  await page.waitForFunction(() => {
    const x = (window as BuiltWin).__built!
    return !x.inTunnel && x.hillOpacity === 1
  })
  b = await built(page)
  expect(b.loopT).toBe(1)
  await page.screenshot({ path: `${SHOTS}/loop-end-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('built: the bridge assembles with scroll, one model at a time (screenshots)', async ({ page }) => {
  test.setTimeout(180_000)
  const errors = watchErrors(page)
  await page.addInitScript(() => localStorage.setItem('udarata:reading-theme', 'light'))
  await page.goto('/how-it-was-built')
  await scrollToEl(page, '.built-view[data-model="loop"]')
  await waitForModel(page, 'loop')

  // Partway: the chapter's top just under the middle of the screen.
  const vh = page.viewportSize()!.height
  await scrollToEl(page, '#nine-arches', Math.round(vh * 0.5))
  await page.waitForTimeout(400)
  await scrollToEl(page, '.built-figure:has([data-model="bridge"])', Math.round(vh * 0.5))
  await waitForModel(page, 'bridge')
  await expect(page.locator('canvas')).toHaveCount(1)
  await page.waitForFunction(() => Math.abs((window as BuiltWin).__built!.bridgeShown - (window as BuiltWin).__built!.bridgeP) < 0.01)
  const b = await built(page)
  expect(b.bridgeP).toBeGreaterThan(0.1)
  expect(b.bridgeP).toBeLessThan(0.95)
  await page.screenshot({ path: `${SHOTS}/bridge-partial-${vp(page)}.png` })

  // Further down: fully assembled, with the train on the deck.
  await scrollToEl(page, '.built-figure:has([data-model="bridge"])', 72)
  await page.waitForFunction(() => (window as BuiltWin).__built!.bridgeShown > 0.995, null, { timeout: 20_000 })
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${SHOTS}/bridge-full-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('built: with reduced motion the bridge is whole at once', async ({ browser }) => {
  test.setTimeout(120_000)
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const errors = watchErrors(page)
  await page.goto('/how-it-was-built')
  await scrollToEl(page, '.built-view[data-model="bridge"]')
  await waitForModel(page, 'bridge')
  const b = await built(page)
  expect(b.bridgeP).toBe(1)
  expect(b.bridgeShown).toBe(1)
  expect(errors).toEqual([])
  await ctx.close()
})

test('built: the people chapter and the timeline (screenshots)', async ({ page }) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => localStorage.setItem('udarata:reading-theme', 'light'))
  await page.goto('/how-it-was-built')
  await scrollToEl(page, '#people')
  await page.waitForTimeout(500)
  // Comfortable measure: no paragraph wider than about 70 characters.
  const width = await page.locator('#people .built-claim').first().evaluate((el) => el.getBoundingClientRect().width)
  expect(width).toBeLessThanOrEqual(700)
  await page.screenshot({ path: `${SHOTS}/people-${vp(page)}.png` })
  await scrollToEl(page, '#timeline')
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOTS}/timeline-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('built: no horizontal scroll at 360 px', async ({ page }) => {
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/how-it-was-built')
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  expect(errors).toEqual([])
})
