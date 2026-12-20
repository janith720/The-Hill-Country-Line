import { expect, test, type Page } from '@playwright/test'

/**
 * Stage 2 ride check: scroll to key points, let the spring settle, and save screenshots for a visual review
 * (test-results/stage2/<name>-<width>x<height>.png). Fails on any console error or page error.
 */

const SHOTS: { name: string; s: number }[] = [
  { name: 'nanu-oya', s: 0 },
  { name: 'pattipola', s: 0.18 },
  { name: 'tunnel-approach', s: 0.23 },
  { name: 'tunnel-inside', s: 0.245 },
  { name: 'haputale', s: 0.35 },
  { name: 'ella', s: 0.45 },
  { name: 'bridge', s: 0.55 },
  { name: 'demodara', s: 0.65 },
  { name: 'loop', s: 0.75 },
  { name: 'badulla', s: 1 },
]

type RideDebug = {
  s: number
  u: number
  trainU: number
  speed: number
  frames: number
  cameraPos: number[]
  drawCalls: number
  triangles: number
  quality: 'high' | 'low'
  nightMix: number
  setNight(v: number): void
  setQuality(q: 'high' | 'low'): void
}

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${msg.text()} (${msg.location().url})`)
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

async function waitForScene(page: Page) {
  await page.locator('canvas').first().waitFor({ state: 'attached', timeout: 30_000 })
  await page.waitForFunction(() => ((window as unknown as { __ride?: RideDebug }).__ride?.frames ?? 0) > 2, null, {
    timeout: 30_000,
  })
}

/** Wait until the train has reached its target and stopped, then a little longer for camera and theme easing. */
async function waitSettled(page: Page) {
  await page.waitForTimeout(3000)
  await page.waitForFunction(
    () => {
      const r = (window as unknown as { __ride?: RideDebug }).__ride
      return !!r && Math.abs(r.u - r.trainU) < 1e-5 && Math.abs(r.speed) < 0.01
    },
    null,
    { timeout: 30_000, polling: 100 },
  )
  await page.waitForTimeout(1200)
}

const vp = (page: Page) => {
  const v = page.viewportSize()
  return v ? `${v.width}x${v.height}` : 'unknown'
}

test('ride: scroll drives train and cameras', async ({ page }) => {
  test.setTimeout(240_000)
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await waitForScene(page)

  for (const shot of SHOTS) {
    await page.evaluate((s) => {
      const range = document.documentElement.scrollHeight - window.innerHeight
      window.scrollTo({ top: s * range, behavior: 'instant' })
    }, shot.s)
    await waitSettled(page)
    const r = await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride)
    expect(Math.abs(r.s - shot.s)).toBeLessThan(0.002)
    expect(r.cameraPos.every(Number.isFinite)).toBe(true)
    await page.screenshot({ path: `test-results/stage2/${shot.name}-${vp(page)}.png` })
  }

  // Inside views, at Ella and on the way to the bridge.
  for (const s of [0.45, 0.53]) {
    await page.evaluate((s) => {
      const range = document.documentElement.scrollHeight - window.innerHeight
      window.scrollTo({ top: s * range, behavior: 'instant' })
    }, s)
    await waitSettled(page)
    for (const view of ['Window', 'Doorway'] as const) {
      await page.getByRole('button', { name: view }).click()
      await page.waitForTimeout(800)
      await page.screenshot({ path: `test-results/stage2/${view.toLowerCase()}-s${s}-${vp(page)}.png` })
    }
    await page.getByRole('button', { name: 'Outside' }).click()
  }

  expect(errors).toEqual([])
})

test('ride: /#ella deep link opens parked at Ella on the first frame', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await page.goto('/#ella')
  await waitForScene(page)
  const r = await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride)
  expect(r.trainU).toBeCloseTo(0.5213, 4)
  expect(r.u).toBeCloseTo(0.5213, 4)
  expect(Math.abs(r.speed)).toBeLessThan(1e-6)
  await page.waitForTimeout(500)
  await page.screenshot({ path: `test-results/stage2/deeplink-ella-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('ride: ] and [ step between stops', async ({ page }) => {
  test.setTimeout(120_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await waitForScene(page)
  // From the top, ] goes to Nanu Oya's dwell centre first (u stays 0), then to Pattipola.
  await page.keyboard.press(']')
  await page.waitForFunction(() => (window as unknown as { __ride: RideDebug }).__ride.s > 0.02)
  await page.keyboard.press(']')
  await page.waitForFunction(() => (window as unknown as { __ride: RideDebug }).__ride.u > 0.14)
  let r = await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride)
  expect(r.u).toBeCloseTo(0.1472, 3)
  await page.keyboard.press('[')
  await page.waitForFunction(() => (window as unknown as { __ride: RideDebug }).__ride.u < 0.01)
  r = await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride)
  expect(r.u).toBe(0)
})

/* ---------- Stage 3: captions, station moments, instrument strip, header and footer ---------- */

const SHOT3 = 'test-results/stage3'

async function scrollToS(page: Page, s: number) {
  await page.evaluate((s) => {
    const range = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: s * range, behavior: 'instant' })
  }, s)
}

/** Computed opacity of the caption box for a caption id. */
const captionOpacity = (page: Page, id: string) =>
  page.locator(`[data-caption="${id}"] .ride-caption`).evaluate((el) => Number(getComputedStyle(el).opacity))

const stampCount = (page: Page) => page.getByTestId('stamp-count').textContent()

test('stage3: captions, signs and figures are in the server HTML', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain('Pattipola, the highest railway station in Sri Lanka.')
  expect(html).toContain('The Nine Arch Bridge: nine spans on a curve, 91 m long and 24 m high.')
  expect(html).toContain('Badulla. End of the line.')
  expect(html).toMatch(/<h1[^>]*>.*Udarata: The Hill Country Line/s)
  expect(html).toContain('Step off here')
  expect(html).toContain('1,898 m above sea level')
  expect(html).toContain('227 km from Colombo Fort')
  expect(html).toContain('"@type":"TouristTrip"')
  expect(html).toContain('Not affiliated with Sri Lanka Railways')
  expect(html).toContain('aria-label="Route"')
})

test('stage3: the ride on screen, with stamps and screenshots', async ({ page }) => {
  test.setTimeout(240_000)
  const errors = watchErrors(page)
  await page.goto('/')
  await waitForScene(page)
  await waitSettled(page)

  // The title is the h1, and the visitor is standing at Nanu Oya: one stamp.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Udarata: The Hill Country Line')
  await expect.poll(() => stampCount(page)).toBe('1/5')
  await expect(page.getByRole('link', { name: 'Ticket: 1 of 5 stamps' })).toBeVisible()
  await page.screenshot({ path: `${SHOT3}/title-${vp(page)}.png` })

  // Mid-climb: the climb caption is on screen and the title has faded.
  await scrollToS(page, 0.11)
  await waitSettled(page)
  expect(await captionOpacity(page, 'climb')).toBeGreaterThan(0.95)
  expect(await captionOpacity(page, 'title')).toBe(0)
  await page.screenshot({ path: `${SHOT3}/caption-climb-${vp(page)}.png` })

  // Pattipola: the sign rises and the stamp count goes up.
  await scrollToS(page, 0.18)
  await waitSettled(page)
  const pattipola = page.locator('[data-moment="pattipola"]')
  await expect(pattipola).toHaveAttribute('data-active', 'true')
  await expect(pattipola.getByRole('link', { name: 'Step off here' })).toBeVisible()
  await expect.poll(() => stampCount(page)).toBe('2/5')
  await page.screenshot({ path: `${SHOT3}/sign-pattipola-${vp(page)}.png` })

  // A caption is visible at s 0.35 (the ridges), and no sign is.
  await scrollToS(page, 0.35)
  await waitSettled(page)
  expect(await captionOpacity(page, 'ridges')).toBeGreaterThan(0.95)
  await expect(page.locator('[data-moment][data-active]')).toHaveCount(0)

  // Ella: the sign with "Step off here", the only one that can be reached.
  await scrollToS(page, 0.445)
  await waitSettled(page)
  const ella = page.locator('[data-moment="ella"]')
  await expect(ella.getByRole('heading', { name: 'Ella' })).toBeVisible()
  await expect(ella.getByText('1,041 m above sea level')).toBeVisible()
  const stepOff = page.getByRole('link', { name: 'Step off here' })
  await expect(stepOff.filter({ visible: true })).toHaveCount(1)
  await expect(ella.getByRole('link', { name: 'Step off here' })).toHaveAttribute('href', '/station/ella')
  await expect.poll(() => stampCount(page)).toBe('3/5')
  // The strip shows the real figures for Ella.
  const strip = page.getByRole('navigation', { name: 'Route' })
  await expect(strip).toContainText('1,041')
  await expect(strip).toContainText('Demodara')
  await expect(strip).toContainText('(estimate)')
  await page.screenshot({ path: `${SHOT3}/sign-ella-${vp(page)}.png` })

  // The footer is hidden until Badulla, then the end of the line offers the ticket and the plan.
  await expect(page.locator('.ride-footer')).toBeHidden()
  await scrollToS(page, 1)
  await waitSettled(page)
  await expect(page.getByRole('heading', { name: 'End of the line.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Get your ticket' })).toHaveAttribute('href', '/ticket')
  await expect(page.getByRole('link', { name: 'Plan the real trip' })).toHaveAttribute('href', '/plan')
  await expect(page.locator('.ride-footer')).toBeVisible()
  await expect(page.locator('.ride-footer')).toContainText('Not affiliated with Sri Lanka Railways')
  // Demodara was skipped by the jump, so four of five.
  await expect.poll(() => stampCount(page)).toBe('4/5')
  await expect(page.getByRole('status')).toContainText('Arriving at Badulla, 652 m')
  await page.screenshot({ path: `${SHOT3}/end-of-line-${vp(page)}.png` })

  expect(errors).toEqual([])
})

test('stage3: Sinhala sets html lang, shows Sinhala captions and persists', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await page.goto('/')
  await waitForScene(page)
  await page.getByRole('button', { name: 'සිංහල' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'si')
  const climb = page.locator('[data-caption="climb"] .ride-caption-text')
  await expect(climb).toHaveAttribute('lang', 'si')
  await expect(climb).toContainText('නැග්ම පටන් ගන්නවා')

  await page.reload()
  await waitForScene(page)
  await expect(page.locator('html')).toHaveAttribute('lang', 'si')
  await expect(climb).toContainText('නැග්ම පටන් ගන්නවා')
  await expect(page.getByRole('button', { name: 'සිංහල' })).toHaveAttribute('aria-pressed', 'true')

  await scrollToS(page, 0.35)
  await waitSettled(page)
  await expect(page.locator('[data-caption="ridges"] .ride-caption-text')).toHaveAttribute('lang', 'si')
  await page.screenshot({ path: `${SHOT3}/sinhala-caption-${vp(page)}.png` })
  await scrollToS(page, 0.445)
  await waitSettled(page)
  await page.screenshot({ path: `${SHOT3}/sinhala-ella-${vp(page)}.png` })

  // The header hid while scrolling down; keyboard focus brings it back.
  const header = page.locator('header.site-header')
  await expect(header).toHaveAttribute('data-hidden', 'true')
  await page.getByRole('button', { name: 'English' }).focus()
  await expect(header).toHaveCSS('transform', 'none')
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  expect(errors).toEqual([])
})

test('stage3: ] goes to the next stop and the strip links navigate', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await waitForScene(page)
  await scrollToS(page, 0.3)
  await page.waitForFunction(() => Math.abs((window as unknown as { __ride: RideDebug }).__ride.s - 0.3) < 0.002)
  await page.keyboard.press(']')
  await page.waitForFunction(() => (window as unknown as { __ride: RideDebug }).__ride.u > 0.52)
  let r = await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride)
  expect(r.u).toBeCloseTo(0.5213, 3)
  expect(r.s).toBeCloseTo(0.445, 2)

  const strip = page.getByRole('navigation', { name: 'Route' })
  const demodara = strip.getByRole('link', { name: /Demodara/ })
  await expect(demodara).toHaveAttribute('href', '/#demodara')
  await demodara.click()
  await page.waitForFunction(() => (window as unknown as { __ride: RideDebug }).__ride.u > 0.66)
  r = await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride)
  expect(r.u).toBeCloseTo(0.6608, 3)
  expect(r.s).toBeCloseTo(0.65, 2)
  await expect(page).toHaveURL(/\/$/)

  await strip.getByRole('link', { name: /Pattipola/ }).click()
  await page.waitForFunction(() => (window as unknown as { __ride: RideDebug }).__ride.u < 0.15)
  r = await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride)
  expect(r.u).toBeCloseTo(0.1472, 3)
  expect(errors).toEqual([])
})

test('stage3: no horizontal scroll at 360 and 390 px', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 800 })
    for (const path of ['/', '/about']) {
      await page.goto(path)
      for (const s of path === '/' ? [0, 0.18, 0.445, 1] : [0]) {
        if (path === '/') {
          await scrollToS(page, s)
          await page.waitForTimeout(300)
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${path} at ${width}px, s ${s}`).toBeLessThanOrEqual(0)
      }
    }
  }
  expect(errors).toEqual([])
})

test('stage3: phone menu opens, closes on Escape and keeps ticket and language visible', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu' })
  const wide = (page.viewportSize()?.width ?? 0) >= 768
  if (wide) {
    await expect(menu).toBeHidden()
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Map' })).toBeVisible()
    expect(errors).toEqual([])
    return
  }
  await waitForScene(page)
  await expect(page.getByRole('link', { name: /Ticket: \d of 5 stamps/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'English' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Map' })).toBeHidden()
  await menu.click()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('link', { name: 'How It Was Built' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ride', exact: true })).toBeFocused()
  await page.screenshot({ path: `${SHOT3}/phone-menu-${vp(page)}.png` })
  await page.keyboard.press('Escape')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(menu).toBeFocused()

  // On a reading page the menu also holds the light/dark switch.
  await page.goto('/about')
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('button', { name: /Reading theme/ })).toBeVisible()
  await page.getByRole('button', { name: /Reading theme/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(errors).toEqual([])
})

/**
 * Stage 4 world check: the land, tunnels, bridge, Demodara, themes, weather and the night train. Screenshots go to
 * test-results/stage4/<name>-<width>x<height>.png for a visual review. The quality tier is pinned to high (software
 * WebGL in headless runs is slow, and the automatic tier would drop to low); draw calls and triangles are logged at
 * the bridge for both tiers and checked against the budget (PROMPT.md §7 Performance budget).
 */
const WORLD_SHOTS: { name: string; s: number; night?: boolean }[] = [
  { name: 'nanu-oya', s: 0 },
  { name: 'pattipola', s: 0.18 },
  { name: 'tunnel-inside', s: 0.238 },
  { name: 'tunnel-exit', s: 0.26 },
  { name: 'haputale', s: 0.328 },
  { name: 'ella', s: 0.445 },
  { name: 'bridge', s: 0.5655 },
  { name: 'demodara', s: 0.65 },
  { name: 'loop', s: 0.7655 },
  { name: 'under-station', s: 0.8119 },
  { name: 'descent', s: 0.9 },
  { name: 'badulla', s: 1 },
  { name: 'night-nanu-oya', s: 0, night: true },
  { name: 'night-bridge', s: 0.5655, night: true },
  { name: 'night-loop', s: 0.7655, night: true },
  { name: 'night-badulla', s: 1, night: true },
]

const debug = (page: Page) => page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride)

test('ride: the world, themes, weather and the night train', async ({ page }) => {
  test.setTimeout(480_000)
  const errors = watchErrors(page)
  await page.goto('/')
  await waitForScene(page)
  await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride.setQuality('high'))

  for (const shot of WORLD_SHOTS) {
    await page.evaluate((n) => (window as unknown as { __ride: RideDebug }).__ride.setNight(n ? 1 : 0), !!shot.night)
    await scrollToS(page, shot.s)
    await waitSettled(page)
    const r = await debug(page)
    expect(Math.abs(r.s - shot.s)).toBeLessThan(0.002)
    expect(r.cameraPos.every(Number.isFinite)).toBe(true)
    expect(r.nightMix).toBeCloseTo(shot.night ? 1 : 0, 3)
    expect(r.drawCalls).toBeLessThan(150)
    expect(r.triangles).toBeLessThan(300_000)
    await page.screenshot({ path: `test-results/stage4/${shot.name}-${vp(page)}.png` })
    console.log(`[stage4] ${vp(page)} ${shot.name}: u=${r.trainU.toFixed(4)} drawCalls=${r.drawCalls} triangles=${r.triangles}`)
  }

  // The bridge on both tiers: draw calls and triangles against the budget.
  await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride.setNight(0))
  await scrollToS(page, 0.5655)
  await waitSettled(page)
  const high = await debug(page)
  await page.evaluate(() => (window as unknown as { __ride: RideDebug }).__ride.setQuality('low'))
  await page.waitForTimeout(2500)
  const low = await debug(page)
  expect(low.quality).toBe('low')
  console.log(
    `[stage4] ${vp(page)} bridge budget: high ${high.drawCalls} draw calls / ${high.triangles} triangles; ` +
      `low ${low.drawCalls} draw calls / ${low.triangles} triangles`,
  )
  expect(high.drawCalls).toBeLessThan(150)
  expect(high.triangles).toBeLessThan(300_000)
  expect(low.drawCalls).toBeLessThan(150)
  expect(low.triangles).toBeLessThan(120_000)
  await page.screenshot({ path: `test-results/stage4/bridge-low-${vp(page)}.png` })

  expect(errors).toEqual([])
})
