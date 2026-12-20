import { describe, expect, it } from 'vitest'
import { fillTemplate, pick } from './text'

describe('pick', () => {
  const name = { en: 'Ella', si: 'ඇල්ල', ta: 'எல்ல' }
  it('returns the string and its language, falling back to English', () => {
    expect(pick(name, 'si')).toEqual({ text: 'ඇල්ල', lang: 'si' })
    expect(pick(name, 'ta')).toEqual({ text: 'எல்ல', lang: 'ta' })
    expect(pick({ en: 'Kinigama', si: '' }, 'si')).toEqual({ text: 'Kinigama', lang: 'en' })
    expect(pick({ en: 'Kinigama', si: 'කිනිගම' }, 'ta')).toEqual({ text: 'Kinigama', lang: 'en' })
  })
})

describe('fillTemplate', () => {
  it('fills placeholders in every language and leaves unknown ones', () => {
    expect(fillTemplate({ en: '{n} m', si: 'මීටර් {n}' }, { n: '1,041' })).toEqual({ en: '1,041 m', si: 'මීටර් 1,041' })
    expect(fillTemplate({ en: '{a} {b}', si: '{b}', ta: '{a}' }, { a: 1 })).toEqual({ en: '1 {b}', si: '{b}', ta: '1' })
  })
})
