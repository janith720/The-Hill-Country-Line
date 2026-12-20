import { describe, expect, it } from 'vitest'
import { altitudeAt, coolerThanSeaLevel, kmAt, stopStations } from '@/data/line'
import { rideCaptions, stationMoments } from '@/data/ride'
import {
  CAPTION_FADE,
  captionOpacity,
  formatInt,
  momentAt,
  profilePath,
  profilePointAtU,
  profileX,
  profileY,
} from './rideHud'

describe('captionOpacity', () => {
  it('is 0 outside the range and 1 in the middle', () => {
    expect(captionOpacity(0.1, 0.2, 0.3)).toBe(0)
    expect(captionOpacity(0.31, 0.2, 0.3)).toBe(0)
    expect(captionOpacity(0.25, 0.2, 0.3)).toBe(1)
  })

  it('fades in after the start and out before the end', () => {
    expect(captionOpacity(0.2, 0.2, 0.3)).toBe(0)
    expect(captionOpacity(0.2 + CAPTION_FADE / 2, 0.2, 0.3)).toBeCloseTo(0.5, 6)
    expect(captionOpacity(0.3 - CAPTION_FADE / 4, 0.2, 0.3)).toBeCloseTo(0.25, 6)
    expect(captionOpacity(0.3, 0.2, 0.3)).toBe(0)
  })

  it('keeps the title visible at the top and the last caption visible at the bottom', () => {
    expect(captionOpacity(0, 0, 0.06)).toBe(1)
    expect(captionOpacity(1, 0.95, 1)).toBe(1)
  })

  it('never shows two captions at full strength at once', () => {
    for (let s = 0; s <= 1; s += 0.0005) {
      const visible = rideCaptions.filter((c) => captionOpacity(s, c.sStart, c.sEnd) > 0)
      expect(visible.length, `s ${s}`).toBeLessThanOrEqual(1)
    }
  })

  it('shows no caption inside the Summit Tunnel', () => {
    for (const s of [0.21, 0.22, 0.23, 0.24]) {
      expect(rideCaptions.every((c) => captionOpacity(s, c.sStart, c.sEnd) === 0)).toBe(true)
    }
  })
})

describe('momentAt', () => {
  it('finds the stop whose dwell window holds s', () => {
    expect(momentAt(stationMoments, 0)?.slug).toBe('nanu-oya')
    expect(momentAt(stationMoments, 0.18)?.slug).toBe('pattipola')
    expect(momentAt(stationMoments, 0.445)?.slug).toBe('ella')
    expect(momentAt(stationMoments, 0.65)?.slug).toBe('demodara')
    expect(momentAt(stationMoments, 1)?.slug).toBe('badulla')
    expect(momentAt(stationMoments, 0.3)).toBeNull()
  })
})

describe('temperature estimate', () => {
  it('is 6.5 °C per 1000 m, rounded', () => {
    expect(coolerThanSeaLevel(0)).toBe(0)
    expect(coolerThanSeaLevel(1000)).toBe(7)
    expect(coolerThanSeaLevel(1897.56)).toBe(12)
    expect(coolerThanSeaLevel(1613.1)).toBe(10)
    expect(coolerThanSeaLevel(652.43)).toBe(4)
  })
})

describe('elevation profile', () => {
  it('spans km 206.9-291.6, with the highest point at the top', () => {
    expect(profileX(206.9)).toBe(0)
    expect(profileX(291.6)).toBe(1)
    const pattipola = stopStations.find((s) => s.slug === 'pattipola')!
    const badulla = stopStations.find((s) => s.slug === 'badulla')!
    expect(profileY(pattipola.elevation)).toBeLessThan(profileY(badulla.elevation))
    expect(profileY(pattipola.elevation)).toBeGreaterThan(0)
    expect(profileY(badulla.elevation)).toBeLessThan(1)
  })

  it('puts the train on the line at every stop, from the real figures', () => {
    const pt = { x: 0, y: 0 }
    for (const st of stopStations) {
      profilePointAtU(st.u, pt)
      expect(pt.x).toBeCloseTo(profileX(st.km), 9)
      expect(pt.y).toBeCloseTo(profileY(st.elevation), 9)
      expect(altitudeAt(st.u)).toBeCloseTo(st.elevation, 9)
      expect(kmAt(st.u)).toBeCloseTo(st.km, 9)
    }
  })

  it('draws one path point per v1 station', () => {
    const path = profilePath(1000, 100)
    expect(path.startsWith('M0.00 ')).toBe(true)
    expect(path.split(/[ML]/).filter(Boolean)).toHaveLength(17)
  })
})

describe('formatInt', () => {
  it('rounds and groups thousands', () => {
    expect(formatInt(1897.56)).toBe('1,898')
    expect(formatInt(226.78)).toBe('227')
  })
})
