import { describe, expect, it } from 'vitest'
import { lineStatus } from '@/data/lineStatus'
import { formatDateParts, formatIsoDate, formatLocalDate, STATE_LABELS, stationName, statusStops } from './status'
import { isStale } from './time'

describe('status helpers', () => {
  it('formats the checked date in English and Sinhala', () => {
    expect(formatIsoDate('2026-12-19')).toEqual({ en: '19 December 2026', si: '2026 දෙසැම්බර් 19' })
    expect(formatIsoDate('2027-04-05').si).toBe('2027 අප්\u200Dරේල් 5')
    expect(formatIsoDate('19/12/2026')).toEqual({ en: '', si: '' })
    expect(formatDateParts(2026, 13, 1)).toEqual({ en: '', si: '' })
  })

  it('formats a local date without time zone surprises', () => {
    expect(formatLocalDate(new Date(2026, 11, 20, 23, 59))).toEqual({ en: '20 December 2026', si: '2026 දෙසැම්බර් 20' })
  })

  it('gives every state a word in both languages, and never "live"', () => {
    for (const s of ['running', 'closed', 'limited'] as const) {
      expect(STATE_LABELS[s].en).not.toBe('')
      expect(STATE_LABELS[s].si).not.toBe('')
      expect(STATE_LABELS[s].en).not.toMatch(/live/i)
    }
    expect(STATE_LABELS.running.en).toBe('Running')
    expect(STATE_LABELS.closed.en).toBe('Closed')
  })

  it('names the status stations from line.ts, Colombo Fort to Badulla', () => {
    expect(statusStops(lineStatus.sections)).toEqual(['Colombo Fort', 'Rambukkana', 'Kandy', 'Nanu Oya', 'Badulla'])
    expect(stationName('Kandy')).toEqual(expect.objectContaining({ en: 'Kandy', si: 'මහනුවර' }))
    expect(stationName('Badulla').si).toBe('බදුල්ල')
    expect(stationName('Nowhere')).toEqual({ en: 'Nowhere', si: 'Nowhere' })
  })

  it('the checked date is a real date that goes stale 15 days later', () => {
    expect(formatIsoDate(lineStatus.checkedOn).en).not.toBe('')
    const [y, m, d] = lineStatus.checkedOn.split('-').map(Number) as [number, number, number]
    // Noon in Colombo on the day checked, then 14 and 15 days on.
    const day = (n: number) => new Date(Date.UTC(y, m - 1, d + n, 6, 30))
    expect(isStale(lineStatus.checkedOn, day(0))).toBe(false)
    expect(isStale(lineStatus.checkedOn, day(14))).toBe(false)
    expect(isStale(lineStatus.checkedOn, day(15))).toBe(true)
  })
})
