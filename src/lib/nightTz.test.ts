import { afterAll, describe, expect, it } from 'vitest'
import { pickNote } from './rideSettings'
import { isNightInColombo } from './time'

/**
 * PROMPT.md §18.2: the night invitation appears only from 18:30 to 05:30 Colombo time, whatever the visitor's own time
 * zone. Node re-reads process.env.TZ on assignment, so each case below really runs with a different host zone (checked
 * through getTimezoneOffset), and the answers must not change.
 */

const ZONES: { tz: string; offset: number }[] = [
  // getTimezoneOffset() in minutes for 20 December 2026 (UTC minus local).
  { tz: 'UTC', offset: 0 },
  { tz: 'America/New_York', offset: 300 },
  { tz: 'Asia/Colombo', offset: -330 },
  { tz: 'Pacific/Kiritimati', offset: -840 },
  { tz: 'Pacific/Pago_Pago', offset: 660 },
  { tz: 'Australia/Adelaide', offset: -630 },
]

const original = process.env.TZ
afterAll(() => {
  if (original === undefined) delete process.env.TZ
  else process.env.TZ = original
})

/** Colombo is UTC+5:30 all year: an instant from a Colombo wall time, built from UTC. */
const colombo = (h: number, mi: number) => new Date(Date.UTC(2026, 11, 20, h, mi) - 330 * 60_000)

const expectedNight = (minutes: number) => minutes >= 18 * 60 + 30 || minutes < 5 * 60 + 30

const invitation = (now: Date) =>
  pickNote({
    reducedMotion: false,
    calmChoice: null,
    calmOn: false,
    calmNoteDismissed: false,
    nightInColombo: isNightInColombo(now),
    nightOn: false,
    nightNoteDismissed: false,
  })

describe('the night invitation, whatever the visitor’s time zone', () => {
  for (const { tz, offset } of ZONES) {
    it(`follows Colombo time with the host in ${tz}`, () => {
      process.env.TZ = tz
      // The switch took: local time really is this zone now.
      expect(new Date(Date.UTC(2026, 11, 20, 12)).getTimezoneOffset()).toBe(offset)
      for (let m = 0; m < 24 * 60; m += 15) {
        const now = colombo(Math.floor(m / 60), m % 60)
        expect(isNightInColombo(now), `${tz} ${m}`).toBe(expectedNight(m))
        expect(invitation(now), `${tz} ${m}`).toBe(expectedNight(m) ? 'night' : null)
      }
      // The edges, to the minute.
      expect(invitation(colombo(18, 29))).toBe(null)
      expect(invitation(colombo(18, 30))).toBe('night')
      expect(invitation(colombo(5, 29))).toBe('night')
      expect(invitation(colombo(5, 30))).toBe(null)
    })
  }

  it('ignores the visitor’s own evening: 20:00 in New York is 06:30 in Colombo, no invitation', () => {
    process.env.TZ = 'America/New_York'
    const now = new Date('2026-12-20T20:00:00-05:00')
    expect(now.getHours()).toBe(20)
    expect(invitation(now)).toBe(null)
  })

  it('and the visitor’s own morning: 08:00 in New York is 18:30 in Colombo, invitation shown', () => {
    process.env.TZ = 'America/New_York'
    const now = new Date('2026-12-20T08:00:00-05:00')
    expect(now.getHours()).toBe(8)
    expect(invitation(now)).toBe('night')
  })
})
