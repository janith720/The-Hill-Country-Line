import { describe, expect, it } from 'vitest'
import { addStamp, cleanTicketNameInput, parseStamps, sanitizeTicketName, TICKET_NAME_MAX } from './stamps'

describe('stamps', () => {
  it('parses stored stamps into known stops in route order', () => {
    expect(parseStamps(null)).toEqual([])
    expect(parseStamps('not json')).toEqual([])
    expect(parseStamps('{"a":1}')).toEqual([])
    expect(parseStamps('["badulla","ella","kandy",3,"ella"]')).toEqual(['ella', 'badulla'])
  })

  it('adds a stamp once, in route order, and ignores unknown slugs', () => {
    const one = addStamp([], 'ella')
    expect(one).toEqual(['ella'])
    const two = addStamp(one, 'nanu-oya')
    expect(two).toEqual(['nanu-oya', 'ella'])
    expect(addStamp(two, 'ella')).toBe(two)
    expect(addStamp(two, 'colombo-fort')).toBe(two)
  })
})

describe('ticket name', () => {
  it('trims, folds spaces and keeps at most 24 characters', () => {
    expect(sanitizeTicketName('  Ayesha   Perera  ')).toBe('Ayesha Perera')
    expect(sanitizeTicketName('x'.repeat(30))).toBe('x'.repeat(24))
    expect(sanitizeTicketName('')).toBe('')
    expect(sanitizeTicketName('   ')).toBe('')
  })

  it('removes control characters and bidi overrides', () => {
    expect(sanitizeTicketName('Ay\u0000e\u0007sha\u001b')).toBe('Ayesha')
    expect(sanitizeTicketName('a\u202Eb\u2066c')).toBe('abc')
    expect(sanitizeTicketName('line\nbreak\ttab')).toBe('line break tab')
  })

  it('keeps Sinhala joiners and counts whole letters', () => {
    const name = 'ශ්\u200Dරී ලංකා'
    expect(sanitizeTicketName(name)).toBe(name)
    const long = 'කෝ'.repeat(30)
    expect(sanitizeTicketName(long)).toBe('කෝ'.repeat(24))
  })

  it('keeps a trailing space while typing, but never a leading one', () => {
    expect(cleanTicketNameInput('Ayesha ')).toBe('Ayesha ')
    expect(cleanTicketNameInput('  Ayesha')).toBe('Ayesha')
    expect(cleanTicketNameInput('a'.repeat(25))).toHaveLength(TICKET_NAME_MAX)
  })
})
