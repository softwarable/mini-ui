import { describe, expect, it } from 'vitest'
import { formatRange, formatWhen, parseShortcuts, splitTags, titleParser, writeShortcuts } from './title-parser'

const now = new Date('2026-11-20T15:00:00') // a Friday
const read = (text: string) => parseShortcuts(text, { now })

describe('tags', () => {
  it('reads #tags: lower-case, unique, in order', () => {
    expect(splitTags('Idea #Work #home #work')).toEqual({ text: 'Idea', tags: ['work', 'home'] })
    expect(splitTags('C# and #1 and a#b')).toEqual({ text: 'C# and #1 and a#b', tags: [] })
    expect(splitTags('#ünï #a-b/c_d')).toEqual({ text: '', tags: ['ünï', 'a-b/c_d'] })
  })
})

describe('one date', () => {
  it('reads every form parseDateToken does', () => {
    expect(read('Gym @fri').date).toEqual({ start: '2026-11-20' })
    expect(read('Trip @nov-25').date).toEqual({ start: '2026-11-25' })
    expect(read('Trip @2026-2-28').date).toEqual({ start: '2026-02-28' })
    expect(read('Trip @jan 2027').date).toEqual({ start: '2027-01' })
    expect(read('Trip @dec').date).toEqual({ start: '2026-12' })
  })

  it('leaves text that is not a date alone', () => {
    expect(read('mail a@b.com @notadate @nov-2027-2')).toEqual({
      text: 'mail a@b.com @notadate @nov-2027-2',
      tags: [],
      date: null,
    })
  })
})

describe('ranges: two @dates', () => {
  const range = (text: string) => read(text).date
  it('reads a start and an end', () => {
    expect(range('@nov 20 @dec 2')).toEqual({ start: '2026-11-20', end: '2026-12-02' })
    expect(range('@jan 2027 @feb 2027')).toEqual({ start: '2027-01', end: '2027-02' })
    expect(range('@2026-2-28 @2026-3-4')).toEqual({ start: '2026-02-28', end: '2026-03-04' })
    expect(range('@nov 20 @dec')).toEqual({ start: '2026-11-20', end: '2026-12' })
  })

  it('reads the end as coming after the start', () => {
    expect(range('@fri @mon')).toEqual({ start: '2026-11-20', end: '2026-11-23' })
    expect(range('@dec 28 @jan 3')).toEqual({ start: '2026-12-28', end: '2027-01-03' })
    expect(range('@nov @feb')).toEqual({ start: '2026-11', end: '2027-02' })
    expect(range('@mon @tomorrow')).toEqual({ start: '2026-11-21', end: '2026-11-23' }) // "tomorrow" is from today
  })

  it('takes "to" or a dash between the two dates out of the text', () => {
    for (const t of [
      '@nov to @2027-2',
      '@nov TO @2027-2',
      '@nov - @2027-2',
      '@nov-@2027-2',
      '@nov – @feb 2027',
      '@nov—@2027-2',
    ])
      expect(read(`Trip ${t} now`)).toEqual({ text: 'Trip now', tags: [], date: { start: '2026-11', end: '2027-02' } })
  })

  it('keeps other words between the dates', () => {
    expect(read('Trip @nov 20 with Sam @dec 2')).toEqual({
      text: 'Trip with Sam',
      tags: [],
      date: { start: '2026-11-20', end: '2026-12-02' },
    })
  })

  it('needs an "@" on both sides: a dash inside one date is part of it', () => {
    expect(range('@nov-20')).toEqual({ start: '2026-11-20' })
    expect(read('@nov-2027-2').date).toBeNull()
    expect(read('pre-@fri x').date).toBeNull() // a dash before "@" only counts right after a first date
  })

  it('swaps an end that comes before the start, and folds the same date twice', () => {
    expect(range('@2026-12-5 @2026-12-1')).toEqual({ start: '2026-12-01', end: '2026-12-05' })
    expect(range('@nov 20 @nov')).toEqual({ start: '2026-11-20', end: '2026-11' }) // to the end of November
    expect(range('@fri @fri')).toEqual({ start: '2026-11-20' })
  })

  it('leaves a third @date in the text, so the mistake shows', () => {
    expect(read('@nov 20 @dec 2 @jan 5')).toEqual({
      text: '@jan 5',
      tags: [],
      date: { start: '2026-11-20', end: '2026-12-02' },
    })
  })

  it('reads tags around the dates', () => {
    expect(read('#work Trip @nov 20 to @dec 2 #home')).toEqual({
      text: 'Trip',
      tags: ['work', 'home'],
      date: { start: '2026-11-20', end: '2026-12-02' },
    })
  })
})

describe('ranges: false (one date, the last)', () => {
  it('takes every @date out and keeps the last one', () => {
    expect(parseShortcuts('Trip @nov 20 @dec 2 @jan 5', { ranges: false, now })).toEqual({
      text: 'Trip',
      tags: [],
      date: { start: '2027-01-05' },
    })
  })
})

describe('writeShortcuts', () => {
  it('writes text that reads back the same', () => {
    const cases = [
      { text: 'Trip', tags: ['work'], date: { start: '2026-11-20', end: '2026-12-02' } },
      { text: 'New year', tags: [], date: { start: '2026-12-28', end: '2027-01-03' } },
      { text: 'Season', tags: ['a', 'b'], date: { start: '2026-11', end: '2027-02' } },
      { text: 'Later', tags: [], date: { start: '2028-03-01', end: '2028-04' } },
      { text: 'Just tags', tags: ['x'], date: null },
    ]
    for (const c of cases) expect(read(writeShortcuts(c.text, c.tags, c.date, now))).toEqual(c)
    expect(writeShortcuts('Trip', ['work'], cases[0].date, now)).toBe('Trip #work @nov 20 @dec 2')
    expect(writeShortcuts('New year', [], cases[1].date, now)).toBe('New year @dec 28 @jan 3')
  })
})

describe('formatRange', () => {
  it('labels a date or a range', () => {
    expect(formatRange({ start: '2026-11-20' }, now)).toBe('Today')
    expect(formatRange({ start: '2026-11-25', end: '2026-12-02' }, now)).toBe('Nov 25 – Dec 2')
    expect(formatRange({ start: '2027-01', end: '2027-02' }, now)).toBe('Jan – Feb 2027')
    expect(formatRange({ start: '2026-12-28', end: '2027-01-03' }, now)).toBe('Dec 28 – Jan 3, 2027')
  })
})

describe('formatWhen (dates, ranges, months and times)', () => {
  it('reads like formatRange without times', () => {
    expect(formatWhen({ start: '2026-11-20' }, now)).toBe('Today')
    expect(formatWhen({ start: '2026-11-24', end: '2026-12-02' }, now)).toBe('Nov 24 – Dec 2')
    expect(formatWhen({ start: '2026-12' }, now)).toBe('Dec')
  })
  it('adds times, without a leading zero; one day keeps one date', () => {
    expect(formatWhen({ start: '2026-11-20T09:00' }, now)).toBe('Today 9:00')
    expect(formatWhen({ start: '2026-11-24T09:00', end: '2026-11-24T09:45' }, now)).toBe('Nov 24 9:00–9:45')
    expect(formatWhen({ start: '2026-11-24T09:00', end: '2026-11-25T17:30' }, now)).toBe('Nov 24 9:00 – Nov 25 17:30')
  })
})

describe('titleParser', () => {
  const p = titleParser({ now })
  it('reads the title, tags and a range; writes them back as the text to edit', () => {
    const parts = p.read('Design review #work @mon @wed')
    expect(parts).toEqual({ title: 'Design review', tags: ['work'], when: { start: '2026-11-23', end: '2026-11-25' } })
    expect(p.write(parts)).toBe('Design review #work @nov 23 @nov 25')
    expect(p.read(p.write(parts))).toEqual(parts)
    expect(p.write({ title: 'Plain' })).toBe('Plain')
  })
  it('with ranges off keeps one date, the last', () => {
    expect(titleParser({ now, ranges: false }).read('Ship @mon @wed').when).toEqual({ start: '2026-11-25' })
  })
  it('marks what it understood, in order, and only valid dates', () => {
    const text = 'Plan #trip @fri 3 days @nope #q1'
    const marks = p.marks(text).map((m) => [m.kind, text.slice(m.from, m.to)])
    expect(marks).toEqual([
      ['tag', '#trip'],
      ['date', '@fri'],
      ['tag', '#q1'],
    ])
    expect(p.marks('@nov 20').map((m) => [m.from, m.to])).toEqual([[0, 7]])
  })
})
