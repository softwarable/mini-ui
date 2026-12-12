// Shortcuts typed into a line of text (mostly titles): #tags and @dates. Not markdown: an app reads them out of the
// text, stores them as values and shows them its own way (a badge, plain text); the "#" and "@" only appear while
// editing, written back by writeShortcuts().
//
//   #work #home           tags: a letter, then letters, digits, _ - /   (lower-cased, unique, in order)
//   @fri @nov 20 @2026-2  a date: everything parseDateToken() reads (one "@" is always one date)
//   @nov 20 @dec 2        a range: two "@"s; between them may stand "to" or a dash: @nov to @2027-2, @nov-@2027-2
//
// Not part of mini-ui: a parser an app might write, used by the tests and the demo page (see src/lib/text-parser.ts for
// the TextParser it makes).
import { dateToken, formatDate, parseDateToken, toDate } from '../src/lib/dates'
import type { DateRange, TextMark, TextParser, When } from '../src/lib/text-parser'

export type { DateRange, TextMark, TextParser, TextParts, When } from '../src/lib/text-parser'

export interface ShortcutOptions {
  /**
   * Read two @dates as a range (default). Off: there's one date, the last valid @date, and every valid @date is
   * taken out of the text (an app without end dates).
   */
  ranges?: boolean
  /** "Today" for relative dates (@fri, @nov 20 without a year). */
  now?: Date
}

export interface Shortcuts {
  /** The text with the shortcuts taken out, spaces tidied. */
  text: string
  tags: string[]
  date: DateRange | null
}

const TAG_RE = /(^|\s)#(\p{L}[\p{L}\p{N}_\-/]*)/gu
// "@" at a word start, then a date-ish phrase: "@fri", "@nov 20", "@nov 20 2027", "@jan 2027", "@2026-11-20"
const TOKEN = String.raw`([a-z]+\.?(?:[ -]\d{1,2})?(?:,? \d{4})?|\d{4}-\d{1,2}(?:-\d{1,2})?)`
const DATE_RE = new RegExp(String.raw`(^|\s)@${TOKEN}(?=\s|$)`, 'gi')
// with ranges, a dash may join two @dates directly: "@nov-@2027-2"
const RANGE_RE = new RegExp(String.raw`(^|\s|[-–—])@${TOKEN}(?=\s|$|[-–—]\s*@)`, 'gi')
const CONNECTORS = new Set(['', 'to', '-', '–', '—'])
// relative to today even when they end a range
const TODAY_WORDS = /^(today|tod|tomorrow|tmr|tom|yesterday)$/i

const tidy = (s: string) => s.replace(/\s{2,}/g, ' ').trim()

/** Pull "#tags" out of text: the remaining text and the tags (lower-case, unique, in order). */
export function splitTags(text: string): { text: string; tags: string[] } {
  const tags: string[] = []
  const rest = text.replace(TAG_RE, (_m, pre: string, tag: string) => {
    const t = tag.toLowerCase()
    if (!tags.includes(t)) tags.push(t)
    return pre
  })
  return { text: tidy(rest), tags }
}

/** Normalise stored tags: strings only, no "#", lower-case, unique. */
export function cleanTags(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  const out: string[] = []
  for (const x of v) {
    if (typeof x !== 'string') continue
    const t = x.trim().replace(/^#/, '').toLowerCase()
    if (t && !out.includes(t)) out.push(t)
  }
  return out
}

export const sameTags = (a?: string[], b?: string[]): boolean => (a || []).join(' ') === (b || []).join(' ')

/** A date token, or its first word ("@fri 3" is Friday, then "3"). */
function readToken(tok: string, now: Date): { date: string; rest: string } | null {
  const date = parseDateToken(tok, now)
  if (date) return { date, rest: '' }
  const word = tok.match(/^[a-z]+/i)
  const first = word && parseDateToken(word[0], now)
  return first ? { date: first, rest: tok.slice(word[0].length).trim() } : null
}

/** One date, the last valid one; every valid @date leaves the text. */
function lastDate(text: string, now: Date): { text: string; date: DateRange | null } {
  let date: string | null = null
  const rest = text.replace(DATE_RE, (whole, pre: string, tok: string) => {
    const r = readToken(tok, now)
    if (!r) return whole
    date = r.date
    return pre + r.rest
  })
  return { text: tidy(rest), date: date ? { start: date } : null }
}

const firstDay = (d: string) => (d.length === 7 ? `${d}-01` : d)
const lastDay = (d: string) => {
  if (d.length !== 7) return d
  const t = toDate(d)
  return `${d}-${String(new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate()).padStart(2, '0')}`
}

/** The first two valid @dates as start and end; later ones stay as typed. */
function dateRange(text: string, now: Date): { text: string; date: DateRange | null } {
  const hits: { from: number; to: number; tok: string; date: string; rest: string }[] = []
  for (const m of text.matchAll(RANGE_RE)) {
    if (hits.length === 2) break
    const from = (m.index ?? 0) + m[1].length // the "@"
    // a dash only counts right after the first date ("@nov-@dec"), not inside a word ("x-@fri")
    if (/[-–—]/.test(m[1]) && !(hits.length === 1 && /^\s*[-–—]$/.test(text.slice(hits[0].to, from)))) continue
    const start = hits[0]?.date
    const base = start && !TODAY_WORDS.test(m[2]) ? toDate(start) : now // the end comes after the start
    const r = readToken(m[2], base)
    if (r) hits.push({ from, to: (m.index ?? 0) + m[0].length, tok: m[2], ...r })
  }
  if (!hits.length) return { text: tidy(text), date: null }
  const [a, b] = hits
  let out = text.slice(0, a.from) + a.rest
  if (b) {
    const between = text.slice(a.to, b.from)
    out += CONNECTORS.has(between.trim().toLowerCase()) ? ' ' : between
    out += b.rest + text.slice(b.to)
  } else out += text.slice(a.to)
  let start = a.date
  let end = b?.date
  if (end && lastDay(end) < firstDay(start)) [start, end] = [end, start]
  return { text: tidy(out), date: end && end !== start ? { start, end } : { start } }
}

/** Read #tags and @dates out of typed text. */
export function parseShortcuts(text: string, options: ShortcutOptions = {}): Shortcuts {
  const now = options.now ?? new Date()
  const d = options.ranges === false ? lastDate(text, now) : dateRange(text, now)
  const t = splitTags(d.text)
  return { text: t.text, tags: t.tags, date: d.date }
}

/** The editable text: "Title #tag @nov 20 @dec 2". Parses back to the same tags and dates. */
export function writeShortcuts(text: string, tags?: string[], date?: DateRange | null, now = new Date()): string {
  let s = [text, ...(tags || []).map((t) => `#${t}`)].filter(Boolean).join(' ')
  if (date) {
    s += ` ${dateToken(date.start, now)}`
    if (date.end) s += ` ${dateToken(date.end, toDate(date.start))}`
  }
  return s
}

/** The #tags and @dates parser (parseShortcuts and writeShortcuts) as a TextParser. `ranges: false`: one date (the
 *  last), for an app without end dates. */
export function textParser(options: ShortcutOptions = {}): TextParser {
  const now = () => options.now ?? new Date()
  return {
    read(text) {
      const s = parseShortcuts(text, { ...options, now: now() })
      return { text: s.text, tags: s.tags, when: s.date }
    },
    write: (p) => writeShortcuts(p.text, p.tags, p.when ?? null, now()),
    marks(text) {
      const out: TextMark[] = []
      for (const m of text.matchAll(TAG_RE)) {
        const from = (m.index ?? 0) + m[1].length
        out.push({ from, to: from + 1 + m[2].length, kind: 'tag' })
      }
      for (const m of text.matchAll(DATE_RE)) {
        const r = readToken(m[2], now())
        if (!r) continue
        const from = (m.index ?? 0) + m[1].length
        out.push({ from, to: from + 1 + m[2].length - r.rest.length - (r.rest ? 1 : 0), kind: 'date' })
      }
      return out.sort((a, b) => a.from - b.from)
    },
  }
}

/** A label for a date or range: "Today", "Nov 20 – Dec 2", "Jan – Feb 2027". */
export function formatRange(date: DateRange, now = new Date()): string {
  const a = formatDate(date.start, now)
  if (!date.end) return a
  const b = formatDate(date.end, now)
  const sameYear = date.start.slice(0, 4) === date.end.slice(0, 4)
  return `${sameYear ? a.replace(/,? \d{4}$/, '') : a} – ${b}`
}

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
