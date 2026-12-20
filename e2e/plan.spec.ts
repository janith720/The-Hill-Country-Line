import { expect, test, type Page } from '@playwright/test'
import { lineStatus } from '../src/data/lineStatus'
import { formatIsoDate } from '../src/lib/status'

/**
 * Stage 7: Plan Your Trip. The line status comes first with its "Last checked" date; the stale warning is worked out
 * in the browser after mount (mocked clock); the page never says "live"; booking goes to the official site. Screenshots
 * go to test-results/stage7/<name>-<width>x<height>.png. Fails on any console error.
 */

const SHOTS = 'test-results/stage7'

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

/** checkedOn as a long English date (e.g. "20 December 2026"), worked out independently of the page's formatter. */
const checkedText = new Date(`${lineStatus.checkedOn}T00:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** Noon in Colombo, `days` after checkedOn. */
const daysAfterCheck = (days: number) => {
  const [y, m, d] = lineStatus.checkedOn.split('-').map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, d + days, 6, 30))
}

/** Hydration has finished once React has attached to the page and the network has settled. */
async function settle(page: Page) {
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(400)
}

test('plan: status first with "Last checked", no "live", booking and hotline links', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.setFixedTime(daysAfterCheck(1))
  await readingTheme(page, 'light')
  await page.goto('/plan')
  await expect(page).toHaveTitle('Plan Your Trip · Udarata')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/plan$/)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Plan Your Trip · Udarata')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Plan your trip')

  const status = page.locator('#status')
  await expect(status).toHaveCount(1)
  await expect(page.getByTestId('last-checked')).toHaveText(`Last checked: ${checkedText}`)
  // The page's own formatter agrees with Intl, whatever date checkedOn holds.
  expect(checkedText).toBe(formatIsoDate(lineStatus.checkedOn).en)
  expect(checkedText).not.toBe('')

  // Each section: its state in words, next to an icon.
  const sections = status.locator('.plan-sec')
  await expect(sections).toHaveCount(lineStatus.sections.length)
  for (let i = 0; i < lineStatus.sections.length; i++) {
    const s = lineStatus.sections[i]!
    const word = s.state === 'running' ? 'Running' : s.state === 'closed' ? 'Closed' : 'Limited'
    await expect(sections.nth(i).locator('.plan-sec-state')).toHaveText(word)
    await expect(sections.nth(i).locator('.plan-sec-state svg')).toHaveCount(1)
    await expect(sections.nth(i)).toContainText(`${s.from} to ${s.to}`)
  }
  for (const src of lineStatus.sources) await expect(status.locator(`a[href="${src.url}"]`)).toHaveCount(1)

  // The status comes before any other section.
  const firstH2 = await page.locator('main h2').first().textContent()
  expect(firstH2).toBe('Is the train running?')

  await settle(page)
  await expect(page.getByTestId('stale-notice')).toHaveCount(0)
  const text = await page.locator('body').innerText()
  expect(text).not.toMatch(/\blive\b/i)
  const attrs = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-label], [title], [alt]')]
      .flatMap((el) => ['aria-label', 'title', 'alt'].map((a) => el.getAttribute(a) ?? ''))
      .join(' '),
  )
  expect(attrs).not.toMatch(/\blive\b/i)
  expect(await page.title()).not.toMatch(/\blive\b/i)

  const booking = page.getByTestId('booking-link')
  await expect(booking).toHaveAttribute('href', /^https:\/\/seatreservation\.railway\.gov\.lk/)
  await expect(booking).toHaveAttribute('target', '_blank')
  await expect(page.getByTestId('hotline-link')).toHaveAttribute('href', 'tel:1971')

  // Safety is set apart; the next step leads back to the ride, with the ticket second.
  await expect(page.locator('#safety')).toContainText('walk along the track')
  await expect(page.getByRole('link', { name: 'Ride the line first' })).toHaveAttribute('href', '/')
  await expect(page.getByRole('link', { name: 'Get your ticket' })).toHaveAttribute('href', '/ticket')

  await page.screenshot({ path: `${SHOTS}/plan-light-${vp(page)}.png` })
  await page.screenshot({ path: `${SHOTS}/plan-light-full-${vp(page)}.png`, fullPage: true })
  expect(errors).toEqual([])
})

test('plan: dark reading theme', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.setFixedTime(daysAfterCheck(1))
  await readingTheme(page, 'dark')
  await page.goto('/plan')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await settle(page)
  await page.screenshot({ path: `${SHOTS}/plan-dark-${vp(page)}.png` })
  await page.screenshot({ path: `${SHOTS}/plan-dark-full-${vp(page)}.png`, fullPage: true })
  expect(errors).toEqual([])
})

test('plan: the stale warning shows 20 days after the check, with 1971', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.setFixedTime(daysAfterCheck(20))
  await readingTheme(page, 'light')
  await page.goto('/plan')
  const notice = page.getByTestId('stale-notice')
  await expect(notice).toBeVisible()
  await expect(notice).toContainText('This may be out of date. Call Sri Lanka Railways on 1971 before you travel.')
  await expect(notice.getByRole('link', { name: 'Call 1971' })).toHaveAttribute('href', 'tel:1971')
  await expect(page.getByTestId('last-checked')).toHaveText(`Last checked: ${checkedText}`)
  expect(await page.locator('body').innerText()).not.toMatch(/\blive\b/i)
  await page.locator('#status').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${SHOTS}/plan-stale-${vp(page)}.png` })
  expect(errors).toEqual([])
})

test('plan: no stale warning 5 days after the check, and none in the server HTML', async ({ page, request }) => {
  const errors = watchErrors(page)
  // The server render never contains the warning, whatever the date.
  const html = await (await request.get('/plan')).text()
  expect(html).not.toContain('This may be out of date')
  expect(html).toContain('id="status"')

  await page.clock.setFixedTime(daysAfterCheck(5))
  await page.goto('/plan')
  await settle(page)
  await expect(page.getByTestId('stale-notice')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('plan: /plan#status lands on the status, in Sinhala too', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.setFixedTime(daysAfterCheck(1))
  await page.goto('/plan#status')
  await settle(page)
  const box = await page.locator('#status').boundingBox()
  expect(box).not.toBeNull()
  expect(box!.y).toBeLessThan(200)

  await page.getByRole('button', { name: 'සිංහල' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'si')
  // The date part follows checkedOn (year, month name, day in Sinhala order), never a fixed day.
  await expect(page.getByTestId('last-checked')).toHaveText(`අන්තිමට බැලුවේ: ${formatIsoDate(lineStatus.checkedOn).si}`)
  expect(formatIsoDate(lineStatus.checkedOn).si).toMatch(/^\d{4} \S+ \d{1,2}$/)
  expect(errors).toEqual([])
})

test('plan: no horizontal scroll at 360 px', async ({ page }) => {
  const errors = watchErrors(page)
  await page.clock.setFixedTime(daysAfterCheck(20))
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/plan')
  await expect(page.getByTestId('stale-notice')).toBeVisible()
  for (const d of await page.locator('details').all()) await d.locator('summary').click()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  expect(errors).toEqual([])
})
