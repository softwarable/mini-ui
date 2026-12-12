import { describe, expect, it } from 'vitest'
import { dateToken, dateWhen, formatDate, isMonthOnly, isValidDate, parseDateToken, toDate } from './dates'

const now = new Date('2026-11-20T15:00:00') // a Friday

describe('parseDateToken', () => {
  it('reads words, weekdays, months and ISO dates', () => {
    const cases: [string, string | null][] = [
      ['today', '2026-11-20'],
      ['tomorrow', '2026-11-21'],
      ['yesterday', '2026-11-19'],
      ['fri', '2026-11-20'], // today included
      ['thu', '2026-11-26'],
      ['nov 25', '2026-11-25'],
      ['nov 19', '2027-11-19'], // the next time it comes round
      ['nov-25', '2026-11-25'],
      ['september 3', '2027-09-03'],
      ['dec', '2026-12'],
      ['oct', '2027-10'],
      ['jan 5, 2027', '2027-01-05'],
      ['2026-2-28', '2026-02-28'],
      ['2027-02', '2027-02'],
      ['2026-2-30', null],
      ['feb 30', null],
      ['2/3', null], // never: day and month order differ from person to person
      ['fr', null],
    ]
    for (const [t, want] of cases) expect([t, parseDateToken(t, now)]).toEqual([t, want])
  })
})

describe('dates as text', () => {
  it('checks and converts', () => {
    expect(isValidDate('2026-02-29')).toBe(false)
    expect(isValidDate('2028-02-29')).toBe(true)
    expect(isValidDate('2026-11')).toBe(true)
    expect(isMonthOnly('2026-11')).toBe(true)
    expect(toDate('2026-11').getDate()).toBe(1)
  })

  it('writes back a token that reads the same', () => {
    for (const d of ['2026-11-25', '2027-11-19', '2026-12', '2028-01', '2026-11-20'])
      expect(parseDateToken(dateToken(d, now).slice(1), now)).toBe(d)
    expect(dateToken('2026-11-25', now)).toBe('@nov 25')
    expect(dateToken('2028-01', now)).toBe('@jan 2028')
  })

  it('labels and places dates', () => {
    expect(formatDate('2026-11-21', now)).toBe('Tomorrow')
    expect(formatDate('2027-03-02', now)).toBe('Mar 2, 2027')
    expect(formatDate('2026-12', now)).toBe('Dec')
    expect(dateWhen('2026-11-19', now)).toBe('past')
    expect(dateWhen('2026-11', now)).toBe('now')
    expect(dateWhen('2027-01-01', now)).toBe('future')
  })
})
