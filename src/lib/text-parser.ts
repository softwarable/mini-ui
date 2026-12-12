// The shape of a text parser: what <mini-textedit> and <mini-add-row> take to read #tags, @dates or anything else an
// app reads out of typed text. The parser itself is the app's (test/text-parser.ts is an example).

/** A day ("2026-11-20") or month ("2026-12"); `end` only when it's a range. */
export interface DateRange {
  start: string
  end?: string
}

/** A date, a range, a month or a time span, in local time: "2026-12", "2026-12-01", "2026-12-01T09:00"; `end`
 *  (inclusive) for a range. The parser reads days and months; times come from an app's own data. */
export type When = DateRange

/** What typed text holds: the text itself, and the #tags and @dates (or whatever the parser reads) typed into it. */
export interface TextParts {
  text: string
  tags: string[]
  when: When | null
}

/** A part of the typed text that was understood, for tinting it while typing. */
export interface TextMark {
  from: number
  to: number
  kind: 'tag' | 'date'
}

/** Reads typed text and writes it back: what <mini-textedit> runs while editing. */
export interface TextParser {
  /** On commit: the typed text, read. */
  read(text: string): TextParts
  /** When editing starts: the text to edit ("Title #tag @nov 20"). */
  write(parts: { text: string; tags?: string[]; when?: When | null }): string
  /** While typing: what was understood, in order. */
  marks(text: string): TextMark[]
}
