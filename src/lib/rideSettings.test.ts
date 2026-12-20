import { describe, expect, it } from 'vitest'
import { pickNote, readChoice, type NoteInput } from './rideSettings'

const base: NoteInput = {
  reducedMotion: false,
  calmChoice: null,
  calmOn: false,
  calmNoteDismissed: false,
  nightOn: false,
  nightInColombo: false,
  nightNoteDismissed: false,
}

describe('pickNote (PROMPT.md §7, §10)', () => {
  it('shows nothing by day without reduced motion', () => {
    expect(pickNote(base)).toBeNull()
  })

  it('invites to the night train at night in Colombo', () => {
    expect(pickNote({ ...base, nightInColombo: true })).toBe('night')
  })

  it('never invites when the night train is already on, or the invitation was dismissed', () => {
    expect(pickNote({ ...base, nightInColombo: true, nightOn: true })).toBeNull()
    expect(pickNote({ ...base, nightInColombo: true, nightNoteDismissed: true })).toBeNull()
  })

  it('shows the calm note first when reduced motion started calm mode, never both', () => {
    const reduced = { ...base, reducedMotion: true, calmOn: true, nightInColombo: true }
    expect(pickNote(reduced)).toBe('calm')
  })

  it('shows the night invitation once the calm note is dismissed', () => {
    expect(pickNote({ ...base, reducedMotion: true, calmOn: true, calmNoteDismissed: true, nightInColombo: true })).toBe(
      'night',
    )
  })

  it('has no calm note when the visitor chose calm (or the full ride) themselves', () => {
    expect(pickNote({ ...base, reducedMotion: true, calmOn: true, calmChoice: true })).toBeNull()
    expect(pickNote({ ...base, reducedMotion: true, calmOn: false, calmChoice: false })).toBeNull()
    expect(pickNote({ ...base, reducedMotion: true, calmOn: false, calmChoice: false, nightInColombo: true })).toBe('night')
  })

  it('has no calm note without reduced motion, even with calm on', () => {
    expect(pickNote({ ...base, calmOn: true })).toBeNull()
  })
})

describe('readChoice', () => {
  const store = (v: string | null) => ({ getItem: () => v })
  it('reads on, off and nothing', () => {
    expect(readChoice(store('on'), 'k')).toBe(true)
    expect(readChoice(store('off'), 'k')).toBe(false)
    expect(readChoice(store(null), 'k')).toBeNull()
    expect(readChoice(store('maybe'), 'k')).toBeNull()
    expect(readChoice(null, 'k')).toBeNull()
  })
  it('survives a throwing storage', () => {
    expect(
      readChoice(
        {
          getItem: () => {
            throw new Error('denied')
          },
        },
        'k',
      ),
    ).toBeNull()
  })
})
