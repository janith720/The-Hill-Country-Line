import { describe, expect, it } from 'vitest'
import type { Localized } from './types'
import { ui } from './ui'

function strings(value: unknown, out: Localized[] = []): Localized[] {
  if (value && typeof value === 'object') {
    if ('en' in value && 'si' in value) out.push(value as Localized)
    else for (const v of Object.values(value)) strings(v, out)
  }
  return out
}

const all = strings(ui)

describe('ui strings', () => {
  it('every string has English and Sinhala', () => {
    expect(all.length).toBeGreaterThan(30)
    for (const s of all) {
      expect(s.en.trim(), JSON.stringify(s)).not.toBe('')
      expect(s.si.trim(), JSON.stringify(s)).not.toBe('')
    }
  })

  it('placeholders match between languages', () => {
    const keys = (t: string) => (t.match(/\{\w+\}/g) ?? []).sort().join()
    for (const s of all) expect(keys(s.si), s.en).toBe(keys(s.en))
  })

  it('Sinhala rakaransaya and yansaya carry a zero-width joiner', () => {
    const missing = /[කගතදධපබශව]\u0DCA[\u0DBA\u0DBB]/
    for (const s of all) expect(s.si, s.si).not.toMatch(missing)
  })

  it('uses no brochure words and never says "live"', () => {
    for (const s of all) expect(s.en).not.toMatch(/hidden gem|breathtaking|paradise|must-see|\blive\b/i)
  })

  it('labels the temperature as an estimate', () => {
    expect(ui.strip.cooler.en).toContain('(estimate)')
    expect(ui.strip.cooler.si).toContain('ඇස්තමේන්තු')
  })
})
