import { mkdirSync, writeFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

/**
 * Stage 8: the Night train switch and invitation, Calm ride and its note, Sound (never before a click), the SVG
 * fallback without WebGL (ride, station page, map, how it was built), the loading overlay, SEO files and images, and
 * an accessibility sweep. Screenshots go to test-results/stage8/<name>-<width>x<height>.png. Fails on console errors.
 */

type RideDebug = {
  s: number
  u: number
  trainU: number
  speed: number
  frames: number
  night: number
  nightMix: number
  calm: boolean
  fallback: boolean
  quality: 'high' | 'low'
  drawCalls: number
  triangles: number
  setNight(v: number): void
  setQuality(q: 'high' | 'low'): void
}
type Win = Window & { __ride: RideDebug; __acCount?: number }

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
]

const OUT = 'test-results/stage8'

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

const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}-${vp(page)}.png` })

/** No WebGL at all: every getContext('webgl*') returns null. */
const noWebGL = (page: Page) =>
  page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (/webgl/.test(type)) return null
      return (orig as (this: HTMLCanvasElement, t: string, ...r: unknown[]) => RenderingContext | null).call(this, type, ...rest)
    } as typeof orig
  })

const debug = (page: Page) => page.evaluate(() => (window as unknown as Win).__ride)

async function waitForScene(page: Page) {
  await page.locator('canvas').first().waitFor({ state: 'attached', timeout: 30_000 })
  await page.waitForFunction(() => ((window as unknown as Win).__ride?.frames ?? 0) > 2, null, { timeout: 30_000 })
}

async function scrollToS(page: Page, s: number) {
  await page.evaluate((v) => {
    const range = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: v * range, behavior: 'instant' })
  }, s)
}

async function waitSettled(page: Page) {
  await page.waitForTimeout(2500)
  await page.waitForFunction(
    () => {
      const r = (window as unknown as Win).__ride
      return !!r && Math.abs(r.u - r.trainU) < 1e-5 && Math.abs(r.speed) < 0.01
    },
    null,
    { timeout: 30_000, polling: 100 },
  )
  await page.waitForTimeout(1200)
}

/** A fixed wall clock (Date only; timers and rAF keep running). */
const colomboClock = (page: Page, hhmm: string) => page.clock.setFixedTime(new Date(`2026-12-20T${hhmm}:00+05:30`))

const note = (page: Page) => page.locator('.ride-note')

test.beforeAll(() => mkdirSync(OUT, { recursive: true }))

/* ---------- Night train ---------- */

test('night train: the toggle eases the scene to night and is remembered across a reload', async ({ page }) => {
  test.setTimeout(240_000)
  const errors = watchErrors(page)
  await colomboClock(page, '12:00')
  await page.goto('/')
  await waitForScene(page)
  const toggle = page.getByRole('button', { name: 'Night train' })
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  // Eases over about 2 s: part-way at first, then 1.
  await page.waitForFunction(() => (window as unknown as Win).__ride.nightMix > 0.999, null, { timeout: 15_000 })
  expect(await page.evaluate(() => localStorage.getItem('udarata:night'))).toBe('on')

  await page.reload()
  await waitForScene(page)
  await expect(page.getByRole('button', { name: 'Night train' })).toHaveAttribute('aria-pressed', 'true')
  await page.waitForFunction(() => (window as unknown as Win).__ride.nightMix > 0.999, null, { timeout: 15_000 })
  // Captions swap to their night text.
  await expect(page.locator('[data-caption="climb"] .ride-caption-text')).toContainText('The climb begins in the dark.')

  for (const [name, s] of [
    ['night-nanu-oya', 0],
    ['night-bridge', 0.5655],
    ['night-loop', 0.7655],
    ['night-badulla', 1],
  ] as const) {
    await scrollToS(page, s)
    await waitSettled(page)
    expect((await debug(page)).nightMix).toBeCloseTo(1, 3)
    await shot(page, name)
  }

  // The parked scene on a station page follows it.
  await page.goto('/station/ella')
  await page.waitForFunction(() => ((window as unknown as Win).__ride?.frames ?? 0) > 2, null, { timeout: 30_000 })
  await page.waitForFunction(() => (window as unknown as Win).__ride.nightMix > 0.999, null, { timeout: 15_000 })
  await page.waitForTimeout(800)
  await shot(page, 'night-station-ella')

  await page.goto('/')
  await page.getByRole('button', { name: 'Night train' }).click()
  await page.waitForFunction(() => (window as unknown as Win).__ride.nightMix < 0.001, null, { timeout: 15_000 })
  expect(await page.evaluate(() => localStorage.getItem('udarata:night'))).toBe('off')
  expect(errors).toEqual([])
})

test('night train: invitation at 20:00 in Colombo, never at noon, and never switches by itself', async ({ page }) => {
  const errors = watchErrors(page)
  await colomboClock(page, '20:00')
  await page.goto('/')
  await expect(note(page)).toBeVisible()
  await expect(note(page)).toHaveAttribute('data-note', 'night')
  await expect(note(page)).toContainText('It’s night in the hills. Take the night train?')
  await page.waitForTimeout(2500)
  expect((await debug(page)).night).toBe(0)
  await page.waitForTimeout(800)
  await shot(page, 'night-invitation')

  // "Not now" hides it for the session, still day.
  await note(page).getByRole('button', { name: 'Not now' }).click()
  await expect(note(page)).toHaveCount(0)
  expect((await debug(page)).night).toBe(0)
  await page.reload()
  await page.waitForTimeout(1500)
  await expect(note(page)).toHaveCount(0)

  // A new session: "Yes" turns the night train on.
  await page.evaluate(() => sessionStorage.clear())
  await page.reload()
  await note(page).getByRole('button', { name: 'Yes' }).click()
  await expect(note(page)).toHaveCount(0)
  expect((await debug(page)).night).toBe(1)
  await expect(page.getByRole('button', { name: 'Night train' })).toHaveAttribute('aria-pressed', 'true')
  expect(errors).toEqual([])
})

test('night train: no invitation at noon in Colombo', async ({ page }) => {
  await colomboClock(page, '12:00')
  await page.goto('/')
  await page.waitForTimeout(2000)
  await expect(note(page)).toHaveCount(0)
})

/* ---------- Calm ride ---------- */

test.describe('calm ride with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('starts calm with its note, the night invitation waits until the note is gone', async ({ page }) => {
    const errors = watchErrors(page)
    await colomboClock(page, '20:00')
    await page.goto('/')
    await expect(note(page)).toHaveAttribute('data-note', 'calm')
    await expect(note(page)).toContainText('Calm ride is on. Switch to the full ride?')
    await expect(page.locator('.ride-note')).toHaveCount(1)
    expect((await debug(page)).calm).toBe(true)
    await expect(page.getByRole('button', { name: 'Calm ride' })).toHaveAttribute('aria-pressed', 'true')
    await page.waitForTimeout(1500)
    await shot(page, 'calm-note')

    // Dismissed: calm stays on, and only now the night invitation may show.
    await note(page).getByRole('button', { name: 'Close' }).click()
    await expect(note(page)).toHaveAttribute('data-note', 'night')
    expect((await debug(page)).calm).toBe(true)

    // A fresh session: "Switch to the full ride" turns calm off and is remembered.
    await page.evaluate(() => sessionStorage.clear())
    await page.reload()
    await note(page).getByRole('button', { name: 'Switch to the full ride' }).click()
    expect((await debug(page)).calm).toBe(false)
    expect(await page.evaluate(() => localStorage.getItem('udarata:calm'))).toBe('off')
    expect(errors).toEqual([])
  })
})

test('calm ride: the toggle is remembered, and the camera holds still views with a fade between them', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await colomboClock(page, '12:00')
  await page.goto('/')
  await waitForScene(page)
  const calm = page.getByRole('button', { name: 'Calm ride' })
  await expect(calm).toHaveAttribute('aria-pressed', 'false')
  await calm.click()
  await expect(calm).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await waitForScene(page)
  await expect(page.getByRole('button', { name: 'Calm ride' })).toHaveAttribute('aria-pressed', 'true')
  expect((await debug(page)).calm).toBe(true)

  // Within one section the camera does not move while the train does.
  await scrollToS(page, 0.317)
  await waitSettled(page)
  const a = await page.evaluate(() => [...(window as unknown as { __ride: { cameraPos: number[] } }).__ride.cameraPos])
  await scrollToS(page, 0.322)
  await waitSettled(page)
  const b = await page.evaluate(() => [...(window as unknown as { __ride: { cameraPos: number[] } }).__ride.cameraPos])
  expect(Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)).toBeLessThan(0.01)

  // A section change fades the veil up and back.
  const peak = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const veil = document.querySelector<HTMLElement>('.calm-veil')
        let max = 0
        const range = document.documentElement.scrollHeight - window.innerHeight
        window.scrollTo({ top: 0.55 * range, behavior: 'instant' })
        const t0 = performance.now()
        const tick = () => {
          max = Math.max(max, Number(veil?.style.opacity || 0))
          if (performance.now() - t0 < 2500) requestAnimationFrame(tick)
          else resolve(max)
        }
        requestAnimationFrame(tick)
      }),
  )
  expect(peak).toBeGreaterThan(0.3)
  expect(peak).toBeLessThanOrEqual(0.8)
  await page.getByRole('button', { name: 'Calm ride' }).click()
  expect(await page.evaluate(() => localStorage.getItem('udarata:calm'))).toBe('off')
  expect(errors).toEqual([])
})

/* ---------- Sound ---------- */

test('sound: no AudioContext before the click on Sound, one after', async ({ page }) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => {
    const w = window as unknown as Win & { AudioContext: typeof AudioContext }
    w.__acCount = 0
    const Orig = w.AudioContext
    w.AudioContext = class extends Orig {
      constructor(...args: ConstructorParameters<typeof AudioContext>) {
        super(...args)
        w.__acCount = (w.__acCount ?? 0) + 1
      }
    }
  })
  await page.goto('/')
  await page.waitForTimeout(1500)
  await scrollToS(page, 0.1)
  await page.waitForTimeout(800)
  expect(await page.evaluate(() => (window as unknown as Win).__acCount)).toBe(0)
  const sound = page.getByRole('button', { name: 'Sound' })
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => (window as unknown as Win).__acCount)).toBe(1)
  // Ride a little with the engine running, then switch it off.
  await scrollToS(page, 0.2)
  await page.waitForTimeout(1500)
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => (window as unknown as Win).__acCount)).toBe(1)
  // Not remembered across a reload.
  await page.reload()
  await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'false')
  expect(errors).toEqual([])
})

/* ---------- Fallbacks ---------- */

test('no WebGL: the ride shows the SVG hills, captions read, Ella collects its stamp', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await noWebGL(page)
  await colomboClock(page, '12:00')
  await page.goto('/')
  await expect(page.getByTestId('svg-fallback')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  expect((await debug(page)).fallback).toBe(true)
  // The fallback has one view, so the Window and Doorway buttons are gone; the other controls stay.
  await expect(page.getByRole('button', { name: 'Window', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Doorway', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Night train' })).toBeVisible()
  await expect(page.locator('.ride-loading')).toBeHidden({ timeout: 6500 })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.waitForTimeout(500)
  await shot(page, 'fallback-ride-start')

  await scrollToS(page, 0.3)
  await page.waitForTimeout(800)
  await expect(page.locator('[data-caption][data-on="true"] .ride-caption-text').first()).toBeVisible()
  await shot(page, 'fallback-ride-ridge')

  // Scroll to Ella's stop: the sign rises and the stamp is collected.
  await page.evaluate(() => {
    const m = document.querySelector<HTMLElement>('[data-moment="ella"]')!
    const s = (Number(m.dataset.s0) + Number(m.dataset.s1)) / 2
    const range = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: s * range, behavior: 'instant' })
  })
  await expect(page.locator('[data-moment="ella"]')).toHaveAttribute('data-active', 'true')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('udarata:stamps') ?? '')).toContain('ella')

  // Night in the fallback too.
  await page.getByRole('button', { name: 'Night train' }).click()
  await page.waitForTimeout(2600)
  await scrollToS(page, 0.75)
  await page.waitForTimeout(600)
  await shot(page, 'fallback-ride-night-loop')
  await scrollToS(page, 0.3)
  await page.waitForTimeout(600)
  await shot(page, 'fallback-ride-night-ridge')
  expect(errors).toEqual([])
})

test('no WebGL: a station page does not crash and shows the fallback in its hero', async ({ page }) => {
  const errors = watchErrors(page)
  await noWebGL(page)
  await page.goto('/station/ella')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ella')
  await expect(page.getByTestId('svg-fallback')).toBeVisible()
  await page.waitForTimeout(800)
  await shot(page, 'fallback-station-ella')
  // Back to the ride and on to another stop, still without a crash.
  await page.getByRole('link', { name: 'Return to the train' }).first().click()
  await expect(page).toHaveURL(/\/#ella$/)
  await expect(page.getByTestId('svg-fallback')).toBeVisible()
  expect(errors).toEqual([])
})

test('no WebGL: map and how it was built show their static fallbacks', async ({ page }) => {
  const errors = watchErrors(page)
  await noWebGL(page)
  await page.goto('/map')
  await expect(page.locator('.map-view-note--static')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.waitForTimeout(500)
  await shot(page, 'fallback-map')
  await page.goto('/how-it-was-built')
  await expect(page.locator('.map-view-note--static').first()).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.waitForTimeout(500)
  await shot(page, 'fallback-built')
  expect(errors).toEqual([])
})

test('a lost WebGL context hands the ride to the SVG fallback', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await waitForScene(page)
  await page.evaluate(() => {
    const c = document.querySelector('canvas')!
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext
    gl.getExtension('WEBGL_lose_context')!.loseContext()
  })
  await expect(page.getByTestId('svg-fallback')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  // Three.js logs the loss itself as a warning or error; only page errors count here.
  expect(errors.filter((e) => !/context lost/i.test(e))).toEqual([])
})

/* ---------- Loading overlay ---------- */

test('loading overlay: hides after the first frame', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.ride-loading')).toHaveAttribute('aria-hidden', 'true')
  await waitForScene(page)
  await expect(page.locator('.ride-loading')).toBeHidden({ timeout: 3000 })
  // Once per session.
  await page.reload()
  await expect(page.locator('.ride-loading')).toBeHidden({ timeout: 1000 })
})

test('loading overlay: gives up within 6 s when the scene never renders', async ({ page }) => {
  test.setTimeout(60_000)
  // Hold back every chunk with the 3D renderer in it for 12 s.
  await page.route(/\/_next\/static\/chunks\/.*\.js/, async (route) => {
    const res = await route.fetch()
    const body = await res.text()
    if (body.includes('WebGLRenderer')) await new Promise((r) => setTimeout(r, 12_000))
    await route.fulfill({ response: res, body })
  })
  const t0 = Date.now()
  await page.goto('/')
  await expect(page.locator('.ride-loading')).toBeVisible()
  await page.waitForTimeout(1000)
  await shot(page, 'loading-overlay')
  // The text is readable underneath, and the overlay never takes focus.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('.ride-loading')).toBeHidden({ timeout: 8000 })
  expect(Date.now() - t0).toBeLessThan(9000)
  expect((await debug(page)).frames).toBe(0)
})

/* ---------- SEO ---------- */

test('seo: sitemap, robots and Open Graph images', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop', 'once is enough')
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  expect(urls).toHaveLength(11)
  for (const p of PAGES) expect(urls).toContain(`http://localhost:3000${p}`)
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Allow: /')
  expect(robots).toContain('Sitemap: http://localhost:3000/sitemap.xml')

  for (const [path, name] of [
    ['/opengraph-image', 'og-site'],
    ['/station/ella/opengraph-image', 'og-ella'],
    ['/station/nanu-oya/opengraph-image', 'og-nanu-oya'],
    ['/apple-icon', 'apple-icon'],
  ] as const) {
    const res = await request.get(path)
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toBe('image/png')
    writeFileSync(`${OUT}/${name}.png`, await res.body())
  }
  const icon = await request.get('/icon.svg')
  expect(icon.headers()['content-type']).toContain('image/svg+xml')
})

test('seo: every page has a title, description, canonical and Open Graph image', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'once is enough')
  for (const p of PAGES) {
    await page.goto(p)
    await expect(page.locator('meta[name="description"]')).toHaveCount(1)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`^http://localhost:3000${p === '/' ? '/?' : p}$`))
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1)
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
  }
})

/* ---------- Accessibility sweep ---------- */

test('a11y: one h1, a working skip link, landmarks, no console errors and no sideways scroll at 360 px', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the 360 px viewport is set here')
  test.setTimeout(180_000)
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 360, height: 780 })
  for (const p of PAGES) {
    await page.goto(p)
    await page.waitForTimeout(600)
    await expect(page.locator('h1'), p).toHaveCount(1)
    await expect(page.locator('header').first(), p).toBeAttached()
    await expect(page.locator('main#main'), p).toHaveCount(1)
    await expect(page.locator('footer').first(), p).toBeAttached()
    await expect(page.locator('nav').first(), p).toBeAttached()
    for (const c of await page.locator('canvas').all()) {
      const hidden = await c.evaluate((el) => !!el.closest('[aria-hidden="true"]'))
      expect(hidden, `${p} canvas aria-hidden`).toBe(true)
    }
    // Skip link: the first Tab stop, and it moves focus to the main content.
    await page.keyboard.press('Tab')
    const first = await page.evaluate(() => (document.activeElement as HTMLAnchorElement | null)?.getAttribute('href'))
    expect(first, p).toBe('#main')
    await page.keyboard.press('Enter')
    await expect.poll(() => page.evaluate(() => document.activeElement?.id), { message: p }).toBe('main')
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(sideways, `${p} horizontal scroll`).toBeLessThanOrEqual(0)
    // Only one polite live region on the ride.
    if (p === '/') await expect(page.locator('[aria-live="polite"]')).toHaveCount(1)
  }
  expect(errors).toEqual([])
})

/* ---------- Performance numbers (logged for the report) ---------- */

test('performance: draw calls, triangles and frame time at the bridge, with the renderer string', async ({ page }) => {
  // Both sizes (PROMPT.md §18.5). Headless frame times are not real device numbers.
  test.setTimeout(180_000)
  const renderer = await page.evaluate(() => {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') ?? c.getContext('webgl')
    if (!gl) return 'no WebGL'
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return String(r)
  })
  console.log(`[stage8] ${vp(page)} WebGL renderer: ${renderer}${/swiftshader|software|llvmpipe/i.test(renderer) ? ' (SOFTWARE rendering)' : ''}`)
  await page.goto('/')
  await waitForScene(page)
  const measure = async (tier: 'high' | 'low') => {
    await page.evaluate((q) => (window as unknown as Win).__ride.setQuality(q), tier)
    await scrollToS(page, 0.5655)
    await waitSettled(page)
    const r = await debug(page)
    // Frame time while rendering continuously: nudge the scroll by a pixel each frame for 3 s.
    const ft = await page.evaluate(
      () =>
        new Promise<{ avg: number; p95: number }>((resolve) => {
          const d: number[] = []
          let last = performance.now()
          const t0 = last
          let dir = 1
          const tick = (now: number) => {
            d.push(now - last)
            last = now
            window.scrollBy(0, dir)
            dir = -dir
            if (now - t0 < 3000) requestAnimationFrame(tick)
            else {
              d.sort((a, b) => a - b)
              resolve({ avg: d.reduce((a, b) => a + b, 0) / d.length, p95: d[Math.floor(d.length * 0.95)]! })
            }
          }
          requestAnimationFrame(tick)
        }),
    )
    console.log(
      `[stage8] ${vp(page)} bridge ${tier}: ${r.drawCalls} draw calls, ${r.triangles} triangles, frame ${ft.avg.toFixed(1)} ms avg / ${ft.p95.toFixed(1)} ms p95`,
    )
    return r
  }
  const high = await measure('high')
  const low = await measure('low')
  expect(high.drawCalls).toBeLessThan(150)
  expect(high.triangles).toBeLessThan(300_000)
  expect(low.drawCalls).toBeLessThan(150)
  expect(low.triangles).toBeLessThan(120_000)
})
