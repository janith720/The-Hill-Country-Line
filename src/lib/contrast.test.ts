import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/** WCAG 2.x contrast of the semantic tokens as written in globals.css (PROMPT.md §14, §15). */

const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`no block ${selector}`)
  const body = css.slice(start, css.indexOf('}', start))
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1]!, m[2]!.toLowerCase()]))
}

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

const modes = { light: block(':root'), dark: block(":root[data-theme='dark']") }
const TEXT_TOKENS = ['text', 'text-soft', 'accent-text', 'running', 'closed'] as const

describe('semantic tokens meet WCAG AA for text', () => {
  it('computes known ratios', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 1)
  })

  for (const [mode, t] of Object.entries(modes)) {
    for (const token of TEXT_TOKENS) {
      for (const surface of ['surface', 'surface-raised'] as const) {
        it(`${mode}: --${token} on --${surface} is at least 4.5:1`, () => {
          expect(t[token], `--${token}`).toBeDefined()
          expect(contrast(t[token]!, t[surface]!)).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
  }

  it('the system dark block matches the explicit dark block', () => {
    const sys = css.slice(css.indexOf('@media (prefers-color-scheme: dark)'))
    for (const token of [...TEXT_TOKENS, 'surface', 'surface-raised']) {
      expect(sys).toContain(`--${token}: ${modes.dark[token]}`)
    }
  })

  it('the ride: cream on night and brass on night', () => {
    expect(contrast(modes.light.cream!, modes.light.night!)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(modes.light.brass!, modes.light.night!)).toBeGreaterThanOrEqual(4.5)
  })
})
