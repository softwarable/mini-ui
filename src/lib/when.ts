// Dates and times as labels ("Today", "Nov 20 – Dec 2", "Today 9:00–9:45"), and the shape of a title parser: what
// <mini-title>, <mini-add-row> and <mini-node> take to read #tags, @dates or anything else an app types into a title.
// The parser itself is the app's.
import { formatDate } from './dates'

/** A day ("2026-11-20") or month ("2026-12"); `end` only when it's a range. */
export interface DateRange {
  start: string
  end?: string
}

/** A label for a date or range: "Today", "Nov 20 – Dec 2", "Jan – Feb 2027". */
export function formatRange(date: DateRange, now = new Date()): string {
  const a = formatDate(date.start, now)
  if (!date.end) return a
  const b = formatDate(date.end, now)
  const sameYear = date.start.slice(0, 4) === date.end.slice(0, 4)
  return `${sameYear ? a.replace(/,? \d{4}$/, '') : a} – ${b}`
}

/** A date, a range, a month or a time span, in local time: "2026-12", "2026-12-01", "2026-12-01T09:00"; `end`
 *  (inclusive) for a range. The parser reads days and months; times come from an app's own data. */
export type When = DateRange

const hm = (t: string) => t.replace(/^0(?=\d)/, '')

/** A label for a When, with times when it has them: "Nov 20", "Nov 20 – Dec 2", "Today 9:00–9:45",
 *  "Dec 1 9:00 – Dec 2 17:00". */
export function formatWhen(when: When, now = new Date()): string {
  const [ad, at] = when.start.split('T')
  const [bd, bt] = when.end ? when.end.split('T') : ['', '']
  if (!at && !bt) return formatRange(when.end ? { start: ad, end: bd } : { start: ad }, now)
  const a = `${formatDate(ad, now)}${at ? ` ${hm(at)}` : ''}`
  if (!when.end) return a
  if (bd === ad) return bt ? `${a}–${hm(bt)}` : a
  return `${a} – ${formatDate(bd, now)}${bt ? ` ${hm(bt)}` : ''}`
}

/** What a title's text holds: the title itself, and the #tags and @dates typed into it. */
export interface TitleParts {
  title: string
  tags: string[]
  when: When | null
}

/** A part of the typed text that was understood, for tinting it while typing. */
export interface TitleMark {
  from: number
  to: number
  kind: 'tag' | 'date'
}

/** Reads typed title text and writes it back: what <ui-title> runs while editing (@apps/ui). */
export interface TitleParser {
  /** On commit: the typed text, read. */
  read(text: string): TitleParts
  /** When editing starts: the text to edit ("Title #tag @nov 20"). */
  write(parts: { title: string; tags?: string[]; when?: When | null }): string
  /** While typing: what was understood, in order. */
  marks(text: string): TitleMark[]
}
