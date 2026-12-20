import { describe, expect, it } from 'vitest'
import { isNightInColombo, isStale } from './time'

// Colombo is UTC+5:30 with no daylight saving. Build instants from UTC so the host time zone never matters.
const colombo = (y: number, mo: number, d: number, h: number, mi: number) =>
  new Date(Date.UTC(y, mo - 1, d, h, mi) - (5 * 60 + 30) * 60_000)

describe('isNightInColombo', () => {
  it('starts at 18:30 Colombo time', () => {
    expect(isNightInColombo(colombo(2026, 12, 19, 18, 29))).toBe(false)
    expect(isNightInColombo(colombo(2026, 12, 19, 18, 30))).toBe(true)
  })

  it('ends at 05:30 Colombo time', () => {
    expect(isNightInColombo(colombo(2026, 12, 20, 5, 29))).toBe(true)
    expect(isNightInColombo(colombo(2026, 12, 20, 5, 30))).toBe(false)
  })

  it('is night at midnight and day at noon', () => {
    expect(isNightInColombo(colombo(2026, 12, 20, 0, 0))).toBe(true)
    expect(isNightInColombo(colombo(2026, 12, 20, 12, 0))).toBe(false)
  })

  it('uses Colombo time, not UTC: 13:00 UTC is 18:30 in Colombo', () => {
    expect(isNightInColombo(new Date('2026-12-19T13:00:00Z'))).toBe(true)
    expect(isNightInColombo(new Date('2026-12-19T12:59:00Z'))).toBe(false)
  })
})

describe('isStale', () => {
  it('is fresh up to 14 days and stale after', () => {
    expect(isStale('2026-12-18', colombo(2026, 12, 18, 9, 0))).toBe(false)
    expect(isStale('2026-12-18', colombo(2027, 1, 1, 23, 59))).toBe(false) // 14 days
    expect(isStale('2026-12-18', colombo(2027, 1, 2, 0, 0))).toBe(true) // 15 days
  })

  it('accepts a custom number of days', () => {
    expect(isStale('2026-12-18', colombo(2026, 12, 20, 12, 0), 1)).toBe(true)
  })

  it('treats a bad date as stale', () => {
    expect(isStale('not-a-date', colombo(2026, 12, 20, 12, 0))).toBe(true)
  })
})
