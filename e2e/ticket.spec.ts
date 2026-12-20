import fs from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

/**
 * Stage 7: My Ticket. Stamps from localStorage (or a station visit), the name, both PNG downloads (size and header
 * checked), Start again with its inline confirm, and the uncollected stamps linking to their stations. Screenshots and
 * the downloaded PNGs go to test-results/stage7/. Fails on any console error.
 */

const SHOTS = 'test-results/stage7'
const ALL = ['nanu-oya', 'pattipola', 'ella', 'demodara', 'badulla']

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

async function setStamps(page: Page, slugs: string[]) {
  await page.evaluate((s) => localStorage.setItem('udarata:stamps', JSON.stringify(s)), slugs)
  await page.reload()
}

/** Width and height from a PNG's IHDR chunk. */
function pngSize(buf: Buffer) {
  expect(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true)
  expect(buf.subarray(12, 16).toString('ascii')).toBe('IHDR')
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

test('ticket: an empty ticket, with each stamp linking to its station', async ({ page }) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => localStorage.setItem('udarata:reading-theme', 'light'))
  await page.goto('/ticket')
  await expect(page).toHaveTitle('My Ticket · Udarata')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/ticket$/)
  await expect(page.getByTestId('ticket-count')).toHaveText('0 of 5 stamps')
  const card = page.getByTestId('ticket-card')
  await expect(card).toContainText('Nanu Oya → Badulla')
  await expect(card).toContainText('නානුඔය → බදුල්ල')
  await expect(card).toContainText('Souvenir · not valid for travel', { ignoreCase: true })
  await expect(card).toContainText('සිහිවටනයක් · ගමන් කරන්න වලංගු නැහැ')
  await expect(card).not.toContainText(/fare|class/i)
  await expect(card.locator('img, canvas')).toHaveCount(0)
  await expect(page.getByText('Your stamps and name stay on this device. Nothing is sent anywhere.')).toBeVisible()
  // The date is printed after mount.
  await expect(page.getByTestId('ticket-date')).toHaveText(/\d{1,2} [A-Z][a-z]+ \d{4}/)
  for (const [slug, name] of [
    ['nanu-oya', 'Nanu Oya'],
    ['pattipola', 'Pattipola'],
    ['ella', 'Ella'],
    ['demodara', 'Demodara'],
    ['badulla', 'Badulla'],
  ]) {
    await expect(page.getByRole('link', { name: `Not yet collected: visit ${name}` })).toHaveAttribute('href', `/station/${slug}`)
  }
  await expect(page.getByRole('link', { name: 'Plan the real trip' })).toHaveAttribute('href', '/plan')
  await page.screenshot({ path: `${SHOTS}/ticket-0-${vp(page)}.png`, fullPage: true })

  // Following a faint stamp collects it.
  await page.getByRole('link', { name: 'Not yet collected: visit Ella' }).click()
  await expect(page).toHaveURL(/\/station\/ella$/)
  await expect(page.getByTestId('stamp-count')).toHaveText('1/5')
  await page.goto('/ticket')
  await expect(page.getByTestId('ticket-count')).toHaveText('1 of 5 stamps')
  await expect(page.locator('[data-stamp="ella"][data-collected="true"]')).toHaveCount(1)
  await expect(page.getByText('Collected: Ella')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('ticket: all five stamps, a name, both downloads, then Start again', async ({ page }) => {
  test.setTimeout(90_000)
  const errors = watchErrors(page)
  await page.addInitScript(() => localStorage.setItem('udarata:reading-theme', 'light'))
  await page.goto('/ticket')
  await setStamps(page, ALL)
  await expect(page.getByTestId('ticket-count')).toHaveText('5 of 5 stamps')
  await expect(page.locator('li[data-collected="true"]')).toHaveCount(5)

  const input = page.getByLabel('Your name on the ticket (optional)')
  await input.fill('  Ayesha\u0007   Perera ')
  await input.blur()
  await expect(page.getByTestId('ticket-name')).toHaveText('Ayesha Perera')
  await expect(input).toHaveValue('Ayesha Perera')
  expect(await page.evaluate(() => localStorage.getItem('udarata:ticket-name'))).toBe('Ayesha Perera')
  await input.fill('x'.repeat(40))
  await expect(input).toHaveValue('x'.repeat(24))
  await input.fill('Ayesha Perera')
  await input.blur()
  await page.screenshot({ path: `${SHOTS}/ticket-5-${vp(page)}.png`, fullPage: true })

  for (const [size, button, w, h] of [
    ['story', 'Download for a story (1080 × 1920)', 1080, 1920],
    ['square', 'Download square (1080 × 1080)', 1080, 1080],
  ] as const) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: button }).click()])
    expect(download.suggestedFilename()).toBe(`udarata-ticket-${size}.png`)
    const file = `${SHOTS}/download-${size}-${vp(page)}.png`
    await download.saveAs(file)
    const buf = fs.readFileSync(file)
    expect(buf.length, `${size} PNG size`).toBeGreaterThan(20 * 1024)
    expect(pngSize(buf)).toEqual({ width: w, height: h })
  }

  // Web Share shows only where files can be shared.
  const canShare = await page.evaluate(() => {
    try {
      return navigator.canShare?.({ files: [new File([new Uint8Array(1)], 't.png', { type: 'image/png' })] }) ?? false
    } catch {
      return false
    }
  })
  await expect(page.getByRole('button', { name: 'Share' })).toHaveCount(canShare ? 1 : 0)

  // The name survives a reload.
  await page.reload()
  await expect(page.getByTestId('ticket-name')).toHaveText('Ayesha Perera')

  // Start again: "Keep them" changes nothing; "Yes, clear them" clears stamps and name.
  await page.getByRole('button', { name: 'Start again' }).click()
  await expect(page.getByRole('button', { name: 'Keep them' })).toBeFocused()
  await page.getByRole('button', { name: 'Keep them' }).click()
  await expect(page.getByRole('button', { name: 'Start again' })).toBeFocused()
  await expect(page.getByTestId('ticket-count')).toHaveText('5 of 5 stamps')
  await page.getByRole('button', { name: 'Start again' }).click()
  await expect(page.getByText('Clear all your stamps and your name?')).toBeVisible()
  await page.getByRole('button', { name: 'Yes, clear them' }).click()
  await expect(page.getByTestId('ticket-count')).toHaveText('0 of 5 stamps')
  await expect(page.getByTestId('stamp-count')).toHaveText('0/5')
  await expect(input).toHaveValue('')
  await expect(page.getByText('Your ticket is blank again.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start again' })).toBeFocused()
  const stored = await page.evaluate(() => [localStorage.getItem('udarata:stamps'), localStorage.getItem('udarata:ticket-name')])
  expect(stored).toEqual([null, null])
  expect(errors).toEqual([])
})

test('ticket: in Sinhala, and in dark mode the card stays cream', async ({ page }) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => {
    localStorage.setItem('udarata:lang', 'si')
    localStorage.setItem('udarata:reading-theme', 'dark')
    localStorage.setItem('udarata:stamps', JSON.stringify(['nanu-oya', 'ella', 'demodara']))
    localStorage.setItem('udarata:ticket-name', 'ආයිෂා')
  })
  await page.goto('/ticket')
  await expect(page.locator('html')).toHaveAttribute('lang', 'si')
  await expect(page.getByTestId('ticket-count')).toHaveText('මුද්\u200Dරා 5න් 3ක්')
  await expect(page.getByTestId('ticket-name')).toHaveText('ආයිෂා')
  const bg = await page.getByTestId('ticket-card').evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(bg).toBe('rgb(241, 227, 194)')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/ticket-si-${vp(page)}.png`, fullPage: true })
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /ස්ටෝරි/ }).click(),
  ])
  await download.saveAs(`${SHOTS}/download-story-si-${vp(page)}.png`)
  expect(errors).toEqual([])
})

test('ticket: no horizontal scroll at 360 px', async ({ page }) => {
  const errors = watchErrors(page)
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/ticket')
  await setStamps(page, ['ella'])
  await page.getByLabel('Your name on the ticket (optional)').fill('W'.repeat(24))
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  expect(errors).toEqual([])
})
