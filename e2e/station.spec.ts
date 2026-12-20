import { expect, test, type Page } from '@playwright/test'

/**
 * Stage 5: station pages, stepping off and back on, the reading theme, the styled not-found page and the phone sign.
 * Screenshots go to test-results/stage5/<name>-<width>x<height>.png for a visual review. Fails on any console error.
 */

const SHOTS = 'test-results/stage5'

type RideDebug = {
  s: number
  u: number
  trainU: number
  speed: number
  frames: number
  setQuality(q: 'high' | 'low'): void
}

type Win = Window & {
  __ride?: RideDebug
  __glStats?: () => { total: number; onPage: number; live: number; maxLive: number; detachedLive: number }
  __themeAtBody?: string
  __samples?: { s: number; trainU: number }[]
}

const STATIONS = [
  { slug: 'nanu-oya', name: 'Nanu Oya', story: 'Nanu Oya', u: 0 },
  { slug: 'pattipola', name: 'Pattipola', story: 'Pattipola is the highest railway station in Sri Lanka.', u: 0.1472 },
  { slug: 'ella', name: 'Ella', story: 'Ella takes its name from the Sinhala word for a waterfall.', u: 0.5213 },
  { slug: 'demodara', name: 'Demodara', story: 'the line ties itself in a knot', u: 0.6608 },
  { slug: 'badulla', name: 'Badulla', story: 'Badulla is where the Main Line ends.', u: 1 },
] as const

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${msg.text()} (${msg.location().url})`)
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

/**
 * Records every WebGL context created in this document (client-side navigations keep the document), on any canvas,
 * attached or not. `__glStats()` then reports:
 * - `onPage`: contexts made on canvases attached to the page (the ride's one canvas must be the only one, ever);
 * - `live`: contexts not lost right now, whatever their canvas;
 * - `maxLive`: the most contexts alive at once, checked on every creation and again a task later;
 * - `detachedLive`: contexts on detached canvases that are still alive.
 * The one-off WebGL probe (src/lib/webgl.ts) uses a detached canvas and releases it with WEBGL_lose_context at once,
 * so it is lost by the time any check runs. A real second context, attached or detached, stays live and fails.
 */
async function countContexts(page: Page) {
  await page.addInitScript(() => {
    type Entry = { ctx: WebGLRenderingContext; attached: boolean; canvas: HTMLCanvasElement }
    const all: Entry[] = []
    let maxLive = 0
    const liveNow = () => all.filter((e) => !e.ctx.isContextLost()).length
    const note = () => {
      maxLive = Math.max(maxLive, liveNow())
    }
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      const ctx = (orig as (this: HTMLCanvasElement, t: string, ...r: unknown[]) => RenderingContext | null).call(
        this,
        type,
        ...rest,
      )
      if (ctx && /webgl/.test(type) && !all.some((e) => e.ctx === ctx)) {
        all.push({ ctx: ctx as WebGLRenderingContext, attached: this.isConnected, canvas: this })
        // A probe is released in the same task, so check once that task is over (never in it).
        setTimeout(note, 0)
      }
      return ctx
    } as typeof orig
    ;(window as Win).__glStats = () => {
      note()
      return {
        total: all.length,
        // R3F attaches its canvas before it asks for a context; a canvas attached later counts as on the page too.
        onPage: all.filter((e) => e.attached || e.canvas.isConnected).length,
        live: liveNow(),
        maxLive,
        detachedLive: all.filter((e) => !e.canvas.isConnected && !e.ctx.isContextLost()).length,
      }
    }
  })
}

const readingTheme = (page: Page, theme: 'light' | 'dark') =>
  page.addInitScript((t) => localStorage.setItem('udarata:reading-theme', t), theme)

async function waitForScene(page: Page) {
  await page.locator('canvas').first().waitFor({ state: 'attached', timeout: 30_000 })
  await page.waitForFunction(() => ((window as Win).__ride?.frames ?? 0) > 2, null, { timeout: 30_000 })
}

/** Let the parked or dwelling scene settle (theme and weather easing, tiles streaming in). */
async function settle(page: Page, ms = 2500) {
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

const vp = (page: Page) => {
  const v = page.viewportSize()
  return v ? `${v.width}x${v.height}` : 'unknown'
}

const ride = (page: Page) => page.evaluate(() => (window as Win).__ride!)
const stampCount = (page: Page) => page.getByTestId('stamp-count').textContent()

async function scrollToS(page: Page, s: number) {
  await page.evaluate((s) => {
    const range = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: s * range, behavior: 'instant' })
  }, s)
}

test('station: each of the five pages renders sign, story, sources and the way back', async ({ page }) => {
  test.setTimeout(300_000)
  const errors = watchErrors(page)
  await readingTheme(page, 'light')
  for (const [i, st] of STATIONS.entries()) {
    await page.goto(`/station/${st.slug}`)
    await expect(page).toHaveTitle(`${st.name} · Udarata`)
    const h1 = page.getByRole('heading', { level: 1 })
    await expect(h1).toHaveCount(1)
    await expect(h1).toHaveText(st.name)
    await expect(h1).toHaveAttribute('lang', 'en')
    await expect(page.locator('.station-sign--page [lang="si"]')).toBeVisible()
    await expect(page.locator('.station-sign--page [lang="ta"]')).toBeVisible()
    await expect(page.locator('.station-sign--page')).toContainText('m above sea level')
    await expect(page.getByRole('heading', { name: 'The story' })).toBeVisible()
    await expect(page.locator('.station-prose')).toContainText(st.story)
    await expect(page.getByRole('heading', { name: 'One surprising thing' })).toBeVisible()
    await expect(page.locator('.station-window > li')).toHaveCount(3)
    // No photos yet: nothing at all, no box and no "coming soon".
    await expect(page.locator('.station-photos')).toHaveCount(0)
    await expect(page.getByText(/coming soon/i)).toHaveCount(0)

    // Sources: collapsed, each a real external link.
    const sources = page.locator('details.station-sources')
    await expect(sources).not.toHaveAttribute('open', '')
    const summary = await sources.locator('summary').textContent()
    const n = Number(/\((\d+)\)/.exec(summary ?? '')?.[1])
    expect(n).toBeGreaterThan(3)
    await sources.locator('summary').click()
    const links = sources.locator('a')
    await expect(links).toHaveCount(n)
    for (let k = 0; k < n; k++) {
      await expect(links.nth(k)).toHaveAttribute('rel', /noopener/)
      await expect(links.nth(k)).toHaveAttribute('href', /^https:\/\//)
    }

    const back = page.getByRole('link', { name: 'Return to the train' })
    await expect(back).toHaveAttribute('href', `/#${st.slug}`)
    if (i > 0) await expect(page.getByRole('link', { name: new RegExp(`Previous station.*${STATIONS[i - 1]!.name}`) })).toBeVisible()
    if (i < STATIONS.length - 1)
      await expect(page.getByRole('link', { name: new RegExp(`Next station.*${STATIONS[i + 1]!.name}`) })).toBeVisible()

    const html = await (await page.request.get(`/station/${st.slug}`)).text()
    expect(html).toContain('"@type":"TrainStation"')
    expect(html).toContain(`<link rel="canonical" href="http://localhost:3000/station/${st.slug}"/>`)

    // The parked scene: one canvas, the train standing at this stop.
    await waitForScene(page)
    await settle(page)
    const r = await ride(page)
    expect(r.trainU).toBeCloseTo(st.u, 4)
    await expect(page.locator('canvas')).toHaveCount(1)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({ path: `${SHOTS}/${st.slug}-light-${vp(page)}.png` })
  }
  // The rest of one page, below the fold.
  await page.goto('/station/demodara')
  await expect(page.locator('.claim-badge', { hasText: 'Legend' })).toHaveAttribute('title', /story people tell/)
  await expect(page.locator('.claim-badge', { hasText: 'Disputed' }).first()).toBeVisible()
  await page.locator('.station-prose').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${SHOTS}/demodara-story-light-${vp(page)}.png` })
  await page.getByRole('link', { name: 'Return to the train' }).scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${SHOTS}/demodara-end-light-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('station: dark reading theme at Demodara and Badulla', async ({ page }) => {
  test.setTimeout(180_000)
  const errors = watchErrors(page)
  await readingTheme(page, 'dark')
  for (const slug of ['demodara', 'badulla']) {
    await page.goto(`/station/${slug}`)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await waitForScene(page)
    await settle(page)
    await page.screenshot({ path: `${SHOTS}/${slug}-dark-${vp(page)}.png` })
    // The sign stays cream in dark mode.
    const bg = await page.locator('.station-sign--page .station-sign-plate').evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(bg).toBe('rgb(243, 234, 214)')
  }
  await page.locator('.station-prose').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${SHOTS}/badulla-story-dark-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('station: an unknown slug is a styled 404', async ({ page, request }) => {
  const errors = watchErrors(page)
  const res = await request.get('/station/nowhere')
  expect(res.status()).toBe(404)
  await readingTheme(page, 'light')
  const nav = await page.goto('/station/nowhere')
  expect(nav?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This train doesn’t stop here')
  await expect(page.locator('[lang="si"]', { hasText: 'මේ කෝච්චිය මෙතන නවතින්නේ නැහැ' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Back to the ride', exact: true })).toHaveAttribute('href', '/')
  await page.waitForTimeout(800)
  // No parked scene for a stop that does not exist.
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.screenshot({ path: `${SHOTS}/not-found-${vp(page)}.png` })
  // The 404 is logged by the browser as a failed resource load; nothing else may fail.
  expect(errors.filter((e) => !/status of 404/.test(e))).toEqual([])
})

test('station: visiting a page collects its stamp', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/station/badulla')
  await expect.poll(() => stampCount(page)).toBe('1/5')
  await page.getByRole('link', { name: /Previous station.*Demodara/ }).click()
  await expect(page).toHaveURL(/\/station\/demodara$/)
  await expect.poll(() => stampCount(page)).toBe('2/5')
  await page.reload()
  await expect.poll(() => stampCount(page)).toBe('2/5')
  await expect(page.getByRole('link', { name: 'Ticket: 2 of 5 stamps' })).toBeVisible()
  expect(errors).toEqual([])
})

test('station: step off at Ella and back on, with one WebGL context throughout', async ({ page }) => {
  test.setTimeout(180_000)
  const errors = watchErrors(page)
  await countContexts(page)
  await page.goto('/#ella')
  await waitForScene(page)
  await settle(page, 1200)
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveCount(1)
  // Mark the canvas element: it must be the same one after stepping off and back on.
  await canvas.evaluate((el) => el.setAttribute('data-mark', 'ride'))

  await page.locator('[data-moment="ella"]').getByRole('link', { name: 'Step off here' }).click()
  await expect(page).toHaveURL(/\/station\/ella$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ella')
  await expect(canvas).toHaveCount(1)
  await expect(canvas).toHaveAttribute('data-mark', 'ride')
  let r = await ride(page)
  expect(r.trainU).toBeCloseTo(0.5213, 4)

  // Back on: sample the first frames after the ride shows again.
  await page.evaluate(() => {
    const w = window as Win
    w.__samples = []
    const tick = () => {
      if (location.pathname === '/' && w.__ride) w.__samples!.push({ s: w.__ride.s, trainU: w.__ride.trainU })
      if (w.__samples!.length < 30) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await page.getByRole('link', { name: 'Return to the train' }).click()
  await expect(page).toHaveURL(/\/#ella$/)
  await page.waitForFunction(() => ((window as Win).__samples?.length ?? 0) >= 30)
  const samples = await page.evaluate(() => (window as Win).__samples!)
  for (const smp of samples) {
    expect(smp.trainU).toBeCloseTo(0.5213, 4)
    expect(smp.s).toBeGreaterThanOrEqual(0.42)
    expect(smp.s).toBeLessThanOrEqual(0.47)
  }
  expect(samples[0]!.s).toBeCloseTo(0.445, 3)
  await expect(canvas).toHaveCount(1)
  await expect(canvas).toHaveAttribute('data-mark', 'ride')
  await expect(page.locator('[data-moment="ella"]')).toHaveAttribute('data-active', 'true')

  // Ride on to Demodara, step off there, then the Back button returns to the same spot.
  await scrollToS(page, 0.65)
  await settle(page, 2500)
  await page.locator('[data-moment="demodara"]').getByRole('link', { name: 'Step off here' }).click()
  await expect(page).toHaveURL(/\/station\/demodara$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demodara')
  await page.goBack()
  await expect(page).toHaveURL(/\/(#ella)?$/)
  await page.waitForTimeout(400)
  r = await ride(page)
  expect(r.s).toBeCloseTo(0.65, 3)
  expect(r.trainU).toBeCloseTo(0.6608, 4)
  // And Forward takes the visitor back to the station page.
  await page.goForward()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demodara')

  await expect(canvas).toHaveCount(1)
  const gl = await page.evaluate(() => (window as Win).__glStats!())
  // One canvas on the page, one context ever made on it, and never a second live one anywhere (the probe, if it ran,
  // is the only other context and it is lost).
  expect(gl.onPage).toBe(1)
  expect(gl.live).toBe(1)
  expect(gl.maxLive).toBe(1)
  expect(gl.detachedLive).toBe(0)
  expect(gl.total).toBeLessThanOrEqual(2)
  expect(errors).toEqual([])
})

test('station: the reading theme switch persists across reload with no flash', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  // Record the theme the moment <body> exists: after the <head> script, before any hydration.
  await page.addInitScript(() => {
    const obs = new MutationObserver(() => {
      if (!document.body) return
      const d = document.documentElement
      ;(window as Win).__themeAtBody = `${d.getAttribute('data-theme')}|${d.style.colorScheme}`
      obs.disconnect()
    })
    obs.observe(document, { childList: true, subtree: true })
  })
  await page.goto('/station/ella')
  const menu = page.getByRole('button', { name: 'Menu' })
  const toggle = page.getByRole('button', { name: /Reading theme/ })
  const click = async () => {
    if (await menu.isVisible()) {
      if ((await menu.getAttribute('aria-expanded')) !== 'true') await menu.click()
    }
    await toggle.click()
  }
  const label = () => page.locator('button[aria-label^="Reading theme"]').getAttribute('aria-label')
  expect(await label()).toBe('Reading theme: Auto')
  await click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await page.evaluate(() => document.documentElement.style.colorScheme)).toBe('dark')
  const surface = await page.locator('.station-body').evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(surface).toBe('rgb(15, 26, 28)')

  await page.reload()
  expect(await page.evaluate(() => (window as Win).__themeAtBody)).toBe('dark|dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await label()).toBe('Reading theme: Dark')

  // Back to Auto, which follows the system (light here).
  await click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system')
  await page.reload()
  expect(await page.evaluate(() => (window as Win).__themeAtBody)).toBe('system|light')
  expect(errors).toEqual([])
})

test('station: no horizontal scroll at 360 px', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 360, height: 760 })
  for (const path of [...STATIONS.map((s) => `/station/${s.slug}`), '/station/nowhere']) {
    await page.goto(path)
    await page.locator('details.station-sources summary').click({ timeout: 2000 }).catch(() => {})
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
  expect(errors.filter((e) => !/status of 404/.test(e))).toEqual([])
})

test('ride: the station sign at Ella and Badulla leaves the train in view', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await page.goto('/#ella')
  await waitForScene(page)
  await page.evaluate(() => (window as Win).__ride!.setQuality('high'))
  await settle(page, 3000)
  await page.screenshot({ path: `${SHOTS}/ride-ella-${vp(page)}.png` })
  await scrollToS(page, 1)
  await settle(page, 3000)
  await page.screenshot({ path: `${SHOTS}/ride-badulla-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('one canvas: never two live WebGL contexts across / → /map → /how-it-was-built → /station/ella → /', async ({
  page,
}) => {
  test.setTimeout(240_000)
  const errors = watchErrors(page)
  await page.addInitScript(() => {
    const w = window as Win & { __gl?: { all: WebGLRenderingContext[]; maxLive: number } }
    const gl = { all: [] as WebGLRenderingContext[], maxLive: 0 }
    w.__gl = gl
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      const ctx = (orig as (this: HTMLCanvasElement, t: string, ...r: unknown[]) => RenderingContext | null).call(
        this,
        type,
        ...rest,
      )
      if (ctx && /webgl/.test(type) && !gl.all.includes(ctx as WebGLRenderingContext)) {
        gl.all.push(ctx as WebGLRenderingContext)
        const live = gl.all.filter((c) => !c.isContextLost()).length
        gl.maxLive = Math.max(gl.maxLive, live)
      }
      return ctx
    } as typeof orig
  })
  type GlWin = Window & { __gl?: { all: WebGLRenderingContext[]; maxLive: number } }
  const live = () => page.evaluate(() => (window as GlWin).__gl!.all.filter((c) => !c.isContextLost()).length)
  const go = async (href: string) => {
    await page.evaluate((h) => (window as unknown as { next: { router: { push(h: string): void } } }).next.router.push(h), href)
    await page.waitForURL((u) => u.pathname === href.split('#')[0])
  }

  await page.goto('/')
  await waitForScene(page)
  expect(await live()).toBe(1)

  await go('/map')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Route map')
  await page.waitForFunction(() => ((window as Window & { __map?: { frames: number } }).__map?.frames ?? 0) > 0, null, {
    timeout: 60_000,
  })
  expect(await live()).toBe(1)

  await go('/how-it-was-built')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How it was built')
  await page.locator('.built-view[data-model="loop"]').scrollIntoViewIfNeeded()
  await page.waitForFunction(() => (window as Window & { __built?: { mounted: string | null; frames: number } }).__built?.mounted === 'loop', null, {
    timeout: 60_000,
  })
  expect(await live()).toBe(1)
  // Scrolling to the bridge hands the one canvas over to it.
  await page.locator('.built-view[data-model="bridge"]').scrollIntoViewIfNeeded()
  await page.waitForFunction(() => (window as Window & { __built?: { mounted: string | null } }).__built?.mounted === 'bridge', null, {
    timeout: 60_000,
  })
  expect(await live()).toBe(1)

  await go('/station/ella')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ella')
  await waitForScene(page)
  await page.waitForTimeout(500)
  expect(await live()).toBe(1)

  await page.getByRole('link', { name: 'Return to the train' }).click()
  await expect(page).toHaveURL(/\/#ella$/)
  await page.waitForTimeout(800)
  expect(await live()).toBe(1)
  expect(await page.evaluate(() => (window as GlWin).__gl!.maxLive)).toBe(1)
  expect(errors).toEqual([])
})
