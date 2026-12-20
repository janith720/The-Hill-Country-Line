import { expect, test, type Page } from '@playwright/test'

/**
 * Stage 6: the route map. The page reads without WebGL; the table lists every §4 station; the profile works with the
 * keyboard and drives the station panel; the 3D map and the profile share one selection. Screenshots go to
 * test-results/stage6/<name>-<width>x<height>.png. Fails on any console error.
 */

const SHOTS = 'test-results/stage6'

/** Every station of PROMPT.md §4, including the "coming later" ones and Kandy. */
const ALL_STATIONS = [
  'Colombo Fort',
  'Rambukkana',
  'Kadugannawa',
  'Peradeniya Junction',
  'Kandy',
  'Nawalapitiya',
  'Hatton',
  'Talawakelle',
  'Nanu Oya',
  'Perakumpura',
  'Ambewela',
  'Pattipola',
  'Ohiya',
  'Idalgashinna',
  'Haputale',
  'Diyatalawa',
  'Bandarawela',
  'Kinigama',
  'Heeloya',
  'Kitalella',
  'Ella',
  'Demodara',
  'Uduwara',
  'Hali-Ela',
  'Badulla',
]

type MapWin = Window & { __map?: { frames: number; project(id: string): { x: number; y: number } | null } }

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

const readingTheme = (page: Page, theme: 'light' | 'dark') =>
  page.addInitScript((t) => localStorage.setItem('udarata:reading-theme', t), theme)

/** No WebGL at all: every getContext('webgl*') returns null. */
const noWebGL = (page: Page) =>
  page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (/webgl/.test(type)) return null
      return (orig as (this: HTMLCanvasElement, t: string, ...r: unknown[]) => RenderingContext | null).call(this, type, ...rest)
    } as typeof orig
  })

async function waitForMap(page: Page) {
  await page.waitForFunction(() => ((window as MapWin).__map?.frames ?? 0) > 0, null, { timeout: 60_000 })
  await page.waitForTimeout(1200)
}

const panel = (page: Page) => page.getByTestId('map-panel')

test('map: renders the page, the profile and the full table without WebGL', async ({ page }) => {
  const errors = watchErrors(page)
  await noWebGL(page)
  await page.goto('/map')
  await expect(page).toHaveTitle('Route Map · Udarata')
  const h1 = page.getByRole('heading', { level: 1 })
  await expect(h1).toHaveCount(1)
  await expect(h1).toHaveText('Route map')
  await expect(page.getByText('Heights exaggerated 3×. An illustration, not a survey.')).toBeVisible()
  await expect(page.getByText(/The 3D map needs WebGL/)).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)

  // The table: a caption, column headers with scope, one row per §4 station.
  const table = page.locator('table.map-table')
  await expect(table.locator('caption')).toContainText('Every station on the map')
  await expect(table.locator('thead th[scope="col"]')).toHaveCount(4)
  const rows = table.locator('tbody tr')
  await expect(rows).toHaveCount(ALL_STATIONS.length)
  const names = await table.locator('tbody th[scope="row"]').allTextContents()
  expect(names).toEqual(ALL_STATIONS)
  await expect(rows.filter({ hasText: 'Badulla' })).toContainText('652')
  await expect(rows.filter({ hasText: 'Badulla' })).toContainText('292')
  await expect(rows.filter({ hasText: 'Kandy' })).toContainText('Matale branch')
  await expect(rows.filter({ hasText: 'Pattipola' })).toContainText('Stop')
  await expect(rows.filter({ hasText: 'Haputale' })).toContainText('Passes through')
  await expect(rows.filter({ hasText: 'Hatton' })).toContainText('Coming later')

  // The profile: every main-line station is a point (all but the Kandy spur).
  await expect(page.locator('.map-point')).toHaveCount(ALL_STATIONS.length - 1)
  await expect(page.getByText(/coming later.*same Wikipedia list/i)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ride the line' })).toHaveAttribute('href', '/')

  const html = await (await page.request.get('/map')).text()
  expect(html).toContain('<link rel="canonical" href="http://localhost:3000/map"/>')
  expect(html).toContain('property="og:title"')
  expect(errors).toEqual([])
})

test('map: arrow keys move along the profile, the panel follows, and "Step off here" goes to the station', async ({
  page,
}) => {
  const errors = watchErrors(page)
  // With WebGL: "Step off here" opens a station page, whose parked ride scene needs it (its fallback is stage 8).
  await page.goto('/map')
  // One tab stop: the selected point (Nanu Oya to begin with).
  const first = page.locator('.map-point[tabindex="0"]')
  await expect(first).toHaveCount(1)
  await expect(first).toHaveAttribute('data-station', 'nanu-oya')
  await first.focus()
  await expect(panel(page)).toHaveAttribute('data-station', 'nanu-oya')
  await expect(panel(page)).toContainText('1,613 m')

  await page.keyboard.press('ArrowRight')
  await expect(panel(page)).toHaveAttribute('data-station', 'perakumpura')
  await expect(panel(page)).toContainText('passes through without stopping')
  await expect(panel(page).getByRole('link', { name: 'Step off here' })).toHaveCount(0)
  await expect(page.locator('.map-point:focus')).toHaveAttribute('data-station', 'perakumpura')

  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(panel(page)).toHaveAttribute('data-station', 'pattipola')
  await expect(panel(page).locator('[lang="si"]').first()).toHaveText('පට්ටිපොල')
  await expect(panel(page).locator('[lang="ta"]')).toBeVisible()
  await expect(panel(page)).toContainText('1,898 m')
  await expect(panel(page)).toContainText('227 km')

  await page.keyboard.press('Home')
  await expect(panel(page)).toHaveAttribute('data-station', 'colombo-fort')
  await expect(panel(page)).toContainText('not in the ride yet')
  await page.keyboard.press('End')
  await expect(panel(page)).toHaveAttribute('data-station', 'badulla')
  await expect(panel(page).getByRole('link', { name: 'Ride from here' })).toHaveAttribute('href', '/#badulla')

  await panel(page).getByRole('link', { name: 'Step off here' }).click()
  await expect(page).toHaveURL(/\/station\/badulla$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Badulla')
  expect(errors).toEqual([])
})

test('map: the 3D relief and the profile share the selection (screenshots)', async ({ page }) => {
  test.setTimeout(180_000)
  const errors = watchErrors(page)
  await readingTheme(page, 'light')
  await page.goto('/map')
  await waitForMap(page)
  await expect(page.locator('.map-view canvas')).toHaveCount(1)
  await expect(page.locator('.map-view')).toHaveAttribute('aria-hidden', 'true')
  await page.locator('.map-view').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${SHOTS}/map-light-${vp(page)}.png` })

  // Click Ella's marker on the 3D map: the profile marker and the panel move to Ella.
  const view = page.locator('.map-view')
  const box = (await view.boundingBox())!
  const at = await page.evaluate(() => (window as MapWin).__map!.project('ella'))
  expect(at).not.toBeNull()
  await page.mouse.click(box.x + at!.x, box.y + at!.y)
  await expect(panel(page)).toHaveAttribute('data-station', 'ella')
  await expect(page.locator('.map-point[aria-pressed="true"]')).toHaveAttribute('data-station', 'ella')

  // Hovering the profile selects the nearest station.
  const hit = page.locator('.map-profile-hit')
  await page.locator('.map-profile-section').scrollIntoViewIfNeeded()
  const hb = (await hit.boundingBox())!
  if (!page.viewportSize() || page.viewportSize()!.width > 600) {
    await page.mouse.move(hb.x + hb.width * 0.4, hb.y + hb.height / 2)
    await expect(panel(page)).not.toHaveAttribute('data-station', 'ella')
  }
  await page.locator('.map-point[data-station="demodara"]').focus()
  await expect(panel(page)).toHaveAttribute('data-station', 'demodara')
  await page.locator('.map-profile-section').scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${SHOTS}/map-profile-selected-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('map: dark reading theme', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await readingTheme(page, 'dark')
  await page.goto('/map')
  await waitForMap(page)
  await page.locator('.map-view').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${SHOTS}/map-dark-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('map: no horizontal scroll at 360 px', async ({ page }) => {
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/map')
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  expect(errors).toEqual([])
})
