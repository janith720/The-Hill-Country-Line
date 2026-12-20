import { expect, test, type Page } from '@playwright/test'
import { site } from '../src/data/site'
import { sources } from '../src/data/sources'

/**
 * Stage 7: About. Every source is listed, #corrections exists, no email address appears, and every empty site.ts
 * part is hidden. Screenshots go to test-results/stage7/. Fails on any console error.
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

test('about: every source, the badges, the credits and the independence statement', async ({ page }) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => localStorage.setItem('udarata:reading-theme', 'light'))
  await page.goto('/about')
  await expect(page).toHaveTitle('About · Udarata')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/about$/)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'About · Udarata')

  const links = await page.locator('#sources a').evaluateAll((as) =>
    as.map((a) => ({ text: a.textContent ?? '', href: a.getAttribute('href') ?? '' })),
  )
  for (const s of Object.values(sources)) {
    expect(
      links.some((l) => l.text === s.title && l.href === s.url),
      s.title,
    ).toBe(true)
  }
  expect(links).toHaveLength(Object.keys(sources).length)

  await expect(page.locator('#marks .claim-badge[data-kind="disputed"]')).toHaveCount(1)
  await expect(page.locator('#marks .claim-badge[data-kind="legend"]')).toHaveCount(1)
  await expect(page.locator('main')).toContainText('292.3 km')
  await expect(page.locator('main')).toContainText('An independent project. Not affiliated with Sri Lanka Railways.')
  await expect(page.locator('main')).toContainText('no railway logo or crest')
  for (const name of ['Yaldevi', 'Geist', 'Noto Sans Sinhala', 'Noto Sans Tamil', 'Next.js', 'React', 'three.js', 'React Three Fiber', 'drei', 'postprocessing', 'Motion', 'Tailwind CSS']) {
    await expect(page.locator('#credits').getByRole('link', { name, exact: true })).toHaveCount(1)
  }
  await expect(page.locator('#credits')).toContainText('SIL Open Font License 1.1')
  await expect(page.getByRole('link', { name: 'Ride the line' }).last()).toHaveAttribute('href', '/')
  await page.screenshot({ path: `${SHOTS}/about-light-${vp(page)}.png` })
  await page.screenshot({ path: `${SHOTS}/about-light-full-${vp(page)}.png`, fullPage: true })
  expect(errors).toEqual([])
})

test('about: corrections, no email address, and empty site.ts parts hidden', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/about#corrections')
  const corrections = page.locator('#corrections')
  await expect(corrections).toHaveCount(1)
  await expect(corrections).toBeInViewport()

  const text = await page.locator('body').innerText()
  const email = /[^\s/@]+@[^\s/@]+\.[a-z]{2,}/i
  expect(text).not.toMatch(email)
  expect(await page.locator('a[href^="mailto:"]').count()).toBe(0)
  const hrefs = await page.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''))
  for (const h of hrefs) {
    expect(h).not.toBe('')
    expect(h).not.toMatch(email)
  }

  await expect(page.getByTestId('author')).toHaveCount(site.authorName ? 1 : 0)
  await expect(page.getByTestId('contact-link')).toHaveCount(site.contactUrl ? 1 : 0)
  await expect(page.getByTestId('elsewhere')).toHaveCount(site.repoUrl || site.instagramUrl || site.tiktokUrl ? 1 : 0)
  if (!site.instagramUrl) await expect(page.getByRole('link', { name: 'Instagram' })).toHaveCount(0)
  if (!site.tiktokUrl) await expect(page.getByRole('link', { name: 'TikTok' })).toHaveCount(0)
  if (!site.repoUrl) await expect(page.getByRole('link', { name: /Source code|code page/ })).toHaveCount(0)
  if (!site.contactUrl && !site.repoUrl) {
    await expect(corrections).toContainText('Corrections are welcome. A contact link will appear here when the site launches.')
  }
  expect(errors).toEqual([])
})

test('about: dark reading theme', async ({ page }) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => localStorage.setItem('udarata:reading-theme', 'dark'))
  await page.goto('/about')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/about-dark-${vp(page)}.png` })
  await page.screenshot({ path: `${SHOTS}/about-dark-full-${vp(page)}.png`, fullPage: true })
  expect(errors).toEqual([])
})

test('about: no horizontal scroll at 360 px, in English and Sinhala', async ({ page }) => {
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 360, height: 760 })
  for (const lang of ['en', 'si']) {
    await page.goto('/about')
    await page.evaluate((l) => localStorage.setItem('udarata:lang', l), lang)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, lang).toBeLessThanOrEqual(0)
  }
  expect(errors).toEqual([])
})
