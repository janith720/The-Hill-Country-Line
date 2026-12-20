import { describe, expect, it } from 'vitest'
import { about, fontCredits, softwareCredits, sourceGroups } from './about'
import { site } from './site'
import { sources } from './sources'
import type { Localized } from './types'

function strings(value: unknown, out: Localized[] = []): Localized[] {
  if (Array.isArray(value)) for (const v of value) strings(v, out)
  else if (value && typeof value === 'object') {
    if ('en' in value && 'si' in value) out.push(value as Localized)
    else for (const v of Object.values(value)) strings(v, out)
  }
  return out
}

describe('about', () => {
  it('groups every source exactly once, with no unknown ids', () => {
    const ids = sourceGroups.flatMap((g) => g.ids as string[])
    expect(new Set(ids).size).toBe(ids.length)
    expect([...ids].sort()).toEqual(Object.keys(sources).sort())
  })

  it('has English and Sinhala for every string, matching placeholders, and no brochure words', () => {
    const all = [...strings(about), ...sourceGroups.map((g) => g.title), ...fontCredits.map((f) => f.use)]
    expect(all.length).toBeGreaterThan(20)
    for (const s of all) {
      expect(s.en.trim(), s.en).not.toBe('')
      expect(s.si.trim(), s.en).not.toBe('')
      const keys = (t: string) => (t.match(/\{\w+\}/g) ?? []).sort().join()
      expect(keys(s.si), s.en).toBe(keys(s.en))
      expect(s.en).not.toMatch(/hidden gem|breathtaking|paradise|must-see|\blive\b/i)
      expect(s.si).not.toMatch(/[කගතදධපබශව]\u0DCA[\u0DBA\u0DBB]/)
    }
  })

  it('says Badulla is also given as 292.3 km, and credits the four fonts under the OFL', () => {
    expect(about.real.body.some((p) => p.en.includes('292.3 km'))).toBe(true)
    expect(fontCredits.map((f) => f.name)).toEqual(['Yaldevi', 'Geist', 'Noto Sans Sinhala', 'Noto Sans Tamil'])
    expect(softwareCredits.map((s) => s.name)).toEqual(
      expect.arrayContaining(['Next.js', 'React', 'three.js', 'React Three Fiber', 'drei', 'postprocessing', 'Motion', 'Tailwind CSS']),
    )
  })

  it('site.ts holds no email address', () => {
    for (const v of Object.values(site)) {
      const text = typeof v === 'string' ? v : JSON.stringify(v)
      expect(text).not.toMatch(/[^\s/@]+@[^\s/@]+\.[a-z]{2,}/i)
    }
  })
})
