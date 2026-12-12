// The editor inside <mini-note>, behind a small interface so a richer one (formatted as you type) can replace it
// without touching the note, the node or the apps: it reads and writes the same markdown (or plain text).
//
// The first engine is markdown text in a box that grows with it: lists continue on a new line (an empty item ends
// the list), ⌘B / ⌘I / ⌘K wrap the selection in bold, italic or a link, and the toolbar's commands do the same.
// Loaded the first time a note is edited (note.ts imports it on demand).

export type NoteFormat = 'markdown' | 'plain'
export type NoteCommand = 'bold' | 'italic' | 'list' | 'task' | 'link'
export type NoteSelect = 'end' | 'all' | 'start'

export interface NoteEngineOptions {
  value: string
  format: NoteFormat
  select: NoteSelect
  placeholder: string
  onInput(value: string): void
  /** The note's own keys (commit, cancel, leave) first: true when it handled one. */
  onKey(e: KeyboardEvent): boolean
  onBlur(e: FocusEvent): void
}

export interface NoteEngine {
  mount(host: HTMLElement, o: NoteEngineOptions): void
  /** Always markdown (or plain text). */
  value(): string
  focus(at?: NoteSelect): void
  run?(cmd: NoteCommand): void
  /** The caret is at the very start (Up there leaves the note). */
  atStart(): boolean
  destroy(): void
}

// "  - ", "* ", "1. ", "2) ", "- [ ] ", "[x] ", "> "
const PREFIX = /^(\s*)([-*+] \[[ xX]\] |[-*+] |\d+[.)] |\[[ xX]\] |> )/

/** What a new line after `line` starts with: the list carried on, or null outside a list. */
export function continuation(line: string): { prefix: string; empty: boolean } | null {
  const m = line.match(PREFIX)
  if (!m) return null
  const [, ind, mark] = m
  const empty = line.slice(m[0].length).trim() === ''
  let next: string
  if (/^[-*+] \[/.test(mark)) next = `${mark[0]} [ ] `
  else if (/^\[/.test(mark)) next = '[ ] '
  else if (/^\d/.test(mark)) next = `${Number.parseInt(mark, 10) + 1}${mark.trim().slice(-1)} `
  else next = mark
  return { prefix: ind + next, empty }
}

/** The text and selection after Enter at from..to: a new line, the list carried on, or the list ended. */
export function newline(text: string, from: number, to: number): { text: string; from: number; to: number } {
  const a = text.lastIndexOf('\n', from - 1) + 1
  const lineEnd = text.indexOf('\n', to)
  const line = text.slice(a, lineEnd < 0 ? text.length : lineEnd)
  const c = continuation(line)
  if (c?.empty && from === to) {
    // Enter on an empty item: the item goes, the list ends
    const cut = line.match(PREFIX)?.[0].length ?? 0
    const t = text.slice(0, a) + text.slice(a + cut)
    return { text: t, from: a, to: a }
  }
  const ins = `\n${c ? c.prefix : ''}`
  const t = text.slice(0, from) + ins + text.slice(to)
  return { text: t, from: from + ins.length, to: from + ins.length }
}

/** The text and selection after a toolbar command on from..to. */
export function command(cmd: NoteCommand, text: string, from: number, to: number) {
  const sel = text.slice(from, to)
  const wrap = (l: string, r: string, inner = sel) => {
    const t = text.slice(0, from) + l + inner + r + text.slice(to)
    return { text: t, from: from + l.length, to: from + l.length + inner.length }
  }
  if (cmd === 'bold') return wrap('**', '**')
  if (cmd === 'italic') return wrap('_', '_')
  if (cmd === 'link') {
    const t = `${text.slice(0, from)}[${sel || 'link'}](https://)${text.slice(to)}`
    const url = from + (sel || 'link').length + 3
    return { text: t, from: url, to: url + 8 }
  }
  // list / task: on each line touched, add the mark, or take it off when every line has it
  const a = text.lastIndexOf('\n', from - 1) + 1
  const z = text.indexOf('\n', to) < 0 ? text.length : text.indexOf('\n', to)
  const lines = text.slice(a, z).split('\n')
  const mark = cmd === 'task' ? '- [ ] ' : '- '
  const has = (l: string) => (cmd === 'task' ? /^\s*[-*+] \[[ xX]\] /.test(l) : /^\s*[-*+] (?!\[)/.test(l))
  const off = lines.every(has)
  const next = lines.map((l) =>
    off ? l.replace(PREFIX, '$1') : l.replace(PREFIX, '$1').replace(/^(\s*)/, `$1${mark}`),
  )
  const block = next.join('\n')
  return { text: text.slice(0, a) + block + text.slice(z), from: a + block.length, to: a + block.length }
}

/** The first engine: markdown text in a growing box. */
export function textEngine(): NoteEngine {
  let ta: HTMLTextAreaElement | null = null
  let o: NoteEngineOptions | null = null
  const grow = () => {
    if (!ta) return
    ta.style.height = 'auto'
    if (ta.scrollHeight) ta.style.height = `${ta.scrollHeight}px`
  }
  /** Replace the text, keeping undo where the browser can (insertText), and tell the note. */
  const apply = (next: { text: string; from: number; to: number }) => {
    if (!ta) return
    const old = ta.value
    // the smallest changed stretch, so undo has one step
    let s = 0
    while (s < old.length && s < next.text.length && old[s] === next.text[s]) s++
    let e = 0
    while (
      e < old.length - s &&
      e < next.text.length - s &&
      old[old.length - 1 - e] === next.text[next.text.length - 1 - e]
    )
      e++
    ta.setSelectionRange(s, old.length - e)
    const ins = next.text.slice(s, next.text.length - e)
    const done = ins ? document.execCommand?.('insertText', false, ins) : document.execCommand?.('delete', false)
    if (!done || ta.value !== next.text) ta.value = next.text
    ta.setSelectionRange(next.from, next.to)
    grow()
    o?.onInput(ta.value)
  }
  const key = (e: KeyboardEvent) => {
    if (!ta || !o) return
    if (o.onKey(e) || e.isComposing || e.keyCode === 229) return
    const mod = e.metaKey || e.ctrlKey
    if (e.key === 'Enter' && !mod && !e.altKey) {
      if (o.format === 'plain') return // a plain new line, as the box does
      e.preventDefault()
      apply(newline(ta.value, ta.selectionStart, ta.selectionEnd))
    } else if (mod && !e.altKey && o.format === 'markdown') {
      const cmd = ({ b: 'bold', i: 'italic', k: 'link' } as Record<string, NoteCommand>)[e.key.toLowerCase()]
      if (!cmd) return
      e.preventDefault()
      apply(command(cmd, ta.value, ta.selectionStart, ta.selectionEnd))
    }
  }
  const input = () => {
    grow()
    if (ta && o) o.onInput(ta.value)
  }
  const blur = (e: FocusEvent) => o?.onBlur(e)
  return {
    mount(host, opts) {
      o = opts
      ta = document.createElement('textarea')
      ta.className = 'text'
      ta.rows = 1
      ta.spellcheck = true
      ta.placeholder = opts.placeholder
      ta.setAttribute('aria-label', opts.placeholder)
      ta.value = opts.value
      ta.addEventListener('keydown', key)
      ta.addEventListener('input', input)
      ta.addEventListener('blur', blur)
      host.replaceChildren(ta)
      grow()
      this.focus(opts.select)
    },
    value: () => ta?.value ?? '',
    focus(at = 'end') {
      if (!ta) return
      ta.focus({ preventScroll: true })
      const len = ta.value.length
      if (at === 'all') ta.setSelectionRange(0, len)
      else if (at === 'start') ta.setSelectionRange(0, 0)
      else ta.setSelectionRange(len, len)
    },
    run(cmd) {
      if (ta) apply(command(cmd, ta.value, ta.selectionStart, ta.selectionEnd))
    },
    atStart: () => !!ta && ta.selectionStart === 0 && ta.selectionEnd === 0,
    destroy() {
      ta?.removeEventListener('keydown', key)
      ta?.removeEventListener('input', input)
      ta?.removeEventListener('blur', blur)
      ta?.remove()
      ta = null
      o = null
    },
  }
}
