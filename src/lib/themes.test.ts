import { describe, expect, it } from 'vitest'
import { createTheme, lerpTheme, nightOf, THEME_IDS, THEMES, themeAtU, themeValuesAtU } from './themes'

describe('themes', () => {
  it('has all eight themes', () => {
    expect(THEME_IDS).toHaveLength(8)
    for (const id of THEME_IDS) expect(THEMES[id]).toBeDefined()
  })

  it('places themes along the track', () => {
    expect(themeAtU(0)).toMatchObject({ from: 'mist', to: 'mist' })
    expect(themeAtU(0.1472)).toMatchObject({ from: 'cloud', to: 'cloud' })
    expect(themeAtU(0.185)).toMatchObject({ from: 'tunnel', to: 'tunnel' })
    expect(themeAtU(0.3572)).toMatchObject({ from: 'ridge', to: 'ridge' })
    const ella = themeAtU(0.5213)
    expect(ella.from === 'gold' || ella.to === 'gold').toBe(true)
    expect(themeAtU(0.5938)).toMatchObject({ from: 'jungle', to: 'jungle' })
    expect(themeAtU(0.6608)).toMatchObject({ from: 'jungle', to: 'jungle' })
    expect(themeAtU(0.8215).to).toBe('sunset')
    expect(themeAtU(1)).toMatchObject({ from: 'dusk', to: 'dusk' })
  })

  it('blend weights stay in 0..1', () => {
    for (let i = 0; i <= 1000; i++) {
      const b = themeAtU(i / 1000)
      expect(b.t).toBeGreaterThanOrEqual(0)
      expect(b.t).toBeLessThanOrEqual(1)
    }
  })

  it('night keeps the tunnel and hides stars in the cloud', () => {
    expect(nightOf('tunnel')).toEqual(THEMES.tunnel)
    expect(nightOf('cloud').stars).toBe(0)
    expect(nightOf('ridge').stars).toBe(1)
    expect(nightOf('cloud').drizzle).toBe(THEMES.cloud.drizzle)
  })

  it('lerpTheme writes into the target', () => {
    const out = createTheme()
    const r = lerpTheme(THEMES.mist, THEMES.dusk, 1, out)
    expect(r).toBe(out)
    out.skyTop.forEach((c, k) => expect(c).toBeCloseTo(THEMES.dusk.skyTop[k]!, 12))
    expect(themeValuesAtU(1, false, out).lamps).toBe(1)
  })
})
