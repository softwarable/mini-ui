// <mini-note>: a note shown (`preview`) or edited (`edit`). It always reads and writes a markdown string (or plain text),
// so the editor inside can be replaced later without changing any stored data. <mini-node> uses it for its note.
//
//   value        the note
//   format       markdown (default): rendered by lib/markdown.ts's renderMarkdown, tasks tickable in preview;
//                plain: one line each, nothing styled
//   placeholder  in the editor, and in preview when empty and editable ("Add a note…")
//   editable     may be edited at all; without it, state="edit" is ignored and double-click does nothing
//   state        preview | edit (the app sets it)
//   click-edit   a single click in preview asks to edit, as a double-click does (<mini-node click-switch>: the
//                node's title is being edited); a checkbox or a link in it still acts
//   select       where the caret goes when editing starts: end (default), all, start
//   enter        commit (default): Enter finishes, Shift+Enter is a new line; newline: Enter is a new line,
//                ⌘/Ctrl+Enter finishes
//   editor       rich (default for markdown: a flush <mini-editor>, formatted as you type, with the notes toolbar;
//                loaded in idle time while the note is editable; the preview stays until it's mounted) or text (markdown as typed, in a growing box); plain notes always use text
//   toolbar      where the toolbar goes: top (default for rich: floating above the anchor), bottom, docked, none;
//                for text, any but none shows its small bar (bold, italic, list, task, link)
//   omit         rich: commands left out of its toolbar, space-separated ("check": no checklist)
//   anchor       what a floating toolbar sits against: a selector for an element around the note ("mini-node",
//                the default), across shadow roots
//   line         preview on one line, cut with an ellipsis: its lines joined with " · " (markdown: its marks left out)
//   clamp        preview as it's formatted, wrapping, cut after a few lines (--mini-note-lines, default 3)
//   --mini-note-edit-color  the rich editor's text colour (default --mini-text); the text box's is the note's own
//   .engine      makes the editor (default: the rich or text engine, preloaded)
//
// Events (they bubble and leave a shadow root; `part` is always "note"):
//   edit { part }                 double-click on an editable note in preview (with click-edit, a click)
//   input { part, value }         each change while editing
//   commit { part, value, how }   Enter or ⌘/Ctrl+Enter (how "enter"), leaving the note ("blur")
//   cancel { part, value, original }  Esc
//   leave { part, dir: "up" }     Backspace in an empty note, or Up at its very start
//   change { part, value }        a task ticked in preview (the whole new note)
import { renderMarkdown, toggleTask } from './lib/markdown'
import { Bold, Italic, Link, List, SquareCheck } from './generated/lucide'
import { Component, css, define, html, signal, unsafeHTML } from 'mini'
import { nodeIcon as icon } from './lib/svg'
import type { NoteCommand, NoteEngine, NoteFormat, NoteSelect } from './note-engine'
import { base } from './styles'
import type { EditState } from './title'

export type { NoteCommand, NoteEngine, NoteFormat } from './note-engine'

const TOOLS: [NoteCommand, string, Parameters<typeof icon>[0]][] = [
  ['bold', 'Bold (⌘B)', Bold],
  ['italic', 'Italic (⌘I)', Italic],
  ['list', 'List', List],
  ['task', 'Checklist', SquareCheck],
  ['link', 'Link (⌘K)', Link],
]

/** The note editors, once loaded: kept, so editing starts without waiting (an import() resolves a moment later even
 *  when its module is loaded, and keys typed in that moment would be lost). */
const editors: { rich?: typeof import('./note-rich'); text?: typeof import('./note-engine') } = {}
const loading: Partial<Record<'rich' | 'text', Promise<unknown>>> = {}
const idle = new Set<'rich' | 'text'>()
function loadEditor(rich: boolean): Promise<unknown> {
  const name = rich ? 'rich' : 'text'
  loading[name] ??= rich
    ? import('./note-rich').then((m) => (editors.rich = m))
    : import('./note-engine').then((m) => (editors.text = m))
  return loading[name]
}
/** Loads a note editor ahead of its first use: in idle time (an editable note), or now (`now`: a node started editing,
 *  so Shift+Enter into its note finds the editor there). */
export function preloadEditor(rich: boolean, now = false): void {
  const name = rich ? 'rich' : 'text'
  if (loading[name]) return
  if (now) {
    void loadEditor(rich)
    return
  }
  if (idle.has(name)) return
  idle.add(name)
  const start = () => void loadEditor(rich)
  if (typeof requestIdleCallback === 'function') requestIdleCallback(start, { timeout: 1500 })
  else setTimeout(start, 200)
}

/** A line of markdown as its text: bold, italic, struck and code marks left out, a link or picture as its words. */
export const inlineText = (line: string) =>
  line
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__|~~)(\S(?:.*?\S)?)\1/g, '$2')
    .replace(/(^|[^\w*])([*_])(\S(?:.*?\S)?)\2(?=$|[^\w*])/g, '$1$3')

/** A note on one line: its lines joined with " · ". A markdown note's list, task, quote and heading marks are left
 *  out, and its inline marks (inlineText); a plain note's lines are kept as typed. */
export const oneLine = (note: string, format: NoteFormat = 'markdown') =>
  note
    .split('\n')
    .map((l) =>
      format === 'plain'
        ? l.trim()
        : inlineText(l.replace(/^\s*(?:[-*+]\s+)?(?:\[[ xX]\]\s+)?(?:\d+[.)]\s+|>\s+|#{1,6}\s+)?/, '')).trim(),
    )
    .filter(Boolean)
    .join(' · ')

export class Note extends Component {
  static override props = {
    value: { type: String, default: '' },
    format: { type: String, default: 'markdown' },
    placeholder: { type: String, default: 'Add a note…' },
    editable: { type: Boolean, reflect: true },
    state: { type: String, default: 'preview', reflect: true },
    select: { type: String, default: 'end' },
    enter: { type: String, default: 'commit' },
    editor: { type: String, default: 'rich' },
    toolbar: { type: String, default: '' },
    anchor: { type: String, default: 'mini-node' },
    omit: { type: String, default: '' },
    line: Boolean,
    clamp: Boolean,
    clickEdit: Boolean,
    engine: { type: Object, attribute: false },
  }
  declare value: string
  declare format: NoteFormat
  declare placeholder: string
  declare editable: boolean
  declare state: EditState
  declare select: NoteSelect
  declare enter: 'commit' | 'newline'
  declare editor: 'rich' | 'text'
  declare toolbar: '' | 'top' | 'bottom' | 'docked' | 'none' | boolean
  declare anchor: string
  declare omit: string
  declare line: boolean
  declare clamp: boolean
  declare clickEdit: boolean
  declare engine: (() => NoteEngine) | null

  static override styles =
    base +
    css`
      :host {
        display: block;
        min-width: 0;
      }
      [hidden] {
        display: none !important;
      }
      /* the rich editor's text: as an editor's (--mini-text), unless the note's place sets it (a muted note typed in
         in its own grey) */
      mini-editor {
        color: var(--mini-note-edit-color, var(--mini-text));
      }
      .view {
        overflow-wrap: anywhere;
      }
      .view.line {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .view.clamp {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--mini-note-lines, 3);
        line-clamp: var(--mini-note-lines, 3);
        overflow: hidden;
      }
      .view > :first-child {
        margin-top: 0;
      }
      .view > :last-child {
        margin-bottom: 0;
      }
      .view p,
      .view .line {
        margin: 0;
        min-height: 1lh;
      }
      .view ul,
      .view ol {
        margin: 0;
        padding-left: 1.25em;
      }
      .view h1,
      .view h2,
      .view h3,
      .view h4,
      .view h5,
      .view h6 {
        margin: 0.2em 0;
        font-size: 1.05em;
      }
      .view code {
        font-family: var(--mini-font-mono);
        font-size: 0.92em;
        background: var(--mini-surface-muted);
        border-radius: 4px;
        padding: 0 3px;
      }
      .view pre {
        margin: 0.3em 0;
        background: var(--mini-surface-muted);
        border-radius: 6px;
        padding: 6px 8px;
        overflow-x: auto;
      }
      .view a {
        color: var(--mini-note-link, var(--mini-accent));
      }
      .view .md-quote {
        border-left: 2px solid var(--mini-border);
        padding-left: 8px;
        margin: 0;
      }
      .view .md-gap {
        height: 0.5em;
      }
      .view .md-img {
        max-width: 100%;
        border-radius: 6px;
      }
      .view li.md-task {
        list-style: none;
        margin-left: -1.25em;
        display: flex;
        gap: 6px;
        align-items: flex-start;
      }
      .mdchk {
        flex: none;
        position: relative;
        width: 11px;
        height: 11px;
        margin-top: 0.35em;
        border: 1.5px solid currentColor;
        border-radius: 3px;
        cursor: pointer;
        opacity: 0.8;
      }
      .md-task.done .mdchk {
        background: currentColor;
      }
      .md-task.done .mdchk::after {
        content: '';
        position: absolute;
        left: 2.5px;
        top: 0;
        width: 3px;
        height: 6px;
        border: solid var(--mini-surface);
        border-width: 0 1.5px 1.5px 0;
        transform: rotate(45deg);
      }
      .md-task.done > span:last-child {
        text-decoration: line-through;
        opacity: 0.6;
      }
      .ph {
        color: var(--mini-text-muted);
      }
      .bar {
        display: flex;
        gap: 2px;
        margin: 0 -4px 4px;
      }
      .bar button {
        display: grid;
        place-items: center;
        width: 26px;
        height: 24px;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: none;
        color: var(--mini-text-muted);
        cursor: pointer;
      }
      .bar button:hover {
        background: var(--mini-surface-muted);
        color: var(--mini-text);
      }
      /* a finger: its buttons 40px */
      @media (pointer: coarse) {
        .bar button {
          width: var(--mini-tool-size);
          height: var(--mini-tool-size);
        }
      }
      .text {
        display: block;
        user-select: text;
        -webkit-user-select: text;
        width: calc(100% + 10px);
        margin: -2px -5px;
        padding: 2px 5px;
        border: 0;
        border-radius: 5px;
        font: inherit;
        color: inherit;
        line-height: inherit;
        resize: none;
        overflow: hidden;
        outline: none;
        background: var(--mini-edit-bg, var(--mini-surface));
        box-shadow: 0 0 0 1.5px var(--mini-edit-ring, var(--mini-accent));
      }
      .text::placeholder {
        color: var(--mini-text-muted);
      }
    `

  #engine: NoteEngine | null = null
  #editing = false
  #done = false
  #original = ''
  #loads = 0
  /** The editor is mounted: until then the preview stays, so editing starts without a blank frame. */
  #shown = signal(false)

  /** The note as typed, while editing. */
  get text(): string {
    return this.#engine?.value() ?? this.value
  }

  override render() {
    const editing = this.#wantsEdit() && this.#shown.value
    const md = this.format !== 'plain'
    return html`<div class="view ${this.line ? 'line' : this.clamp ? 'clamp' : ''}" part="text" ?hidden=${editing} @click=${this.#click} @dblclick=${this.#dbl}>
        ${
          this.value && this.line
            ? oneLine(this.value, this.format)
            : this.value
              ? md
                ? unsafeHTML(renderMarkdown(this.value))
                : this.value.split('\n').map((l) => html`<div class="line">${l}</div>`)
              : this.editable
                ? html`<span class="ph">${this.placeholder}</span>`
                : null
        }
      </div>
      <div class="ed" ?hidden=${!editing}>
        <div class="bar" ?hidden=${!(md && !this.#rich() && this.#place() !== 'none')} @mousedown=${(e: Event) => e.preventDefault()}>
          ${TOOLS.map(
            ([cmd, label, ic]) =>
              html`<button type="button" tabindex="-1" aria-label=${label} title=${label} @click=${() => this.#engine?.run?.(cmd)}>
                ${icon(ic, 15)}
              </button>`,
          )}
        </div>
        <div class="host ${this.#rich() ? 'rich' : ''}" @input=${(e: Event) => e.stopPropagation() /* only our input event leaves */}></div>
      </div>`
  }

  override updated() {
    if (this.editable && !this.engine) preloadEditor(this.#rich())
    const want = this.#wantsEdit()
    if (want && !this.#editing) void this.#start()
    else if (!want && this.#editing) this.#stop()
  }

  override unmounted() {
    this.#stop()
  }

  #wantsEdit = () => this.editable && this.state === 'edit'

  /** The rich editor edits this note (markdown, not asked for the text box, no engine of the app's own). */
  #rich = () => !this.engine && this.format !== 'plain' && this.editor !== 'text'

  /** Where the toolbar goes: the attribute, or the engine's default (rich: top; text: none). */
  #place(): 'top' | 'bottom' | 'docked' | 'none' {
    const t = this.toolbar
    if (t === 'top' || t === 'bottom' || t === 'docked' || t === 'none') return t
    if (t === true) return this.#rich() ? 'top' : 'docked'
    if (t === false) return 'none'
    return this.#rich() ? 'top' : 'none'
  }

  async #start() {
    this.#editing = true
    this.#done = false
    this.#original = this.value
    const load = ++this.#loads
    const rich = this.#rich()
    if (!this.engine && !(rich ? editors.rich : editors.text)) await loadEditor(rich)
    const make =
      this.engine ??
      (rich
        ? (editors.rich as NonNullable<typeof editors.rich>).richEngine({
            toolbar: this.#place(),
            anchor: this.anchor,
            omit: this.omit,
          })
        : (editors.text as NonNullable<typeof editors.text>).textEngine)
    if (!this.#editing || load !== this.#loads) return // left edit while it loaded
    // swap the preview for the editor, then mount it visible (so it can take focus), all before the next frame
    this.#shown.value = true
    await Promise.resolve() // after the render the signal scheduled
    const host = this.shadowRoot?.querySelector<HTMLElement>('.host')
    if (!host || !this.#editing || load !== this.#loads) return
    this.#engine = make()
    this.#engine.mount(host, {
      value: this.value,
      format: this.format,
      select: this.select,
      placeholder: this.placeholder,
      onInput: (value) => {
        this.#done = false
        this.emit('input', { part: 'note', value })
      },
      onKey: this.#key,
      onBlur: this.#blur,
    })
  }

  #stop() {
    this.#editing = false
    this.#shown.value = false
    this.#loads++
    this.#engine?.destroy()
    this.#engine = null
  }

  #commit(how: 'enter' | 'blur') {
    this.#done = true
    this.emit('commit', { part: 'note', value: this.text, how })
  }

  /** The note's own keys, before the editor's: true when handled. */
  #key = (e: KeyboardEvent): boolean => {
    if (e.isComposing || e.keyCode === 229) return false
    const handled = (f: () => void) => {
      e.preventDefault()
      e.stopPropagation()
      f()
      return true
    }
    const mod = e.metaKey || e.ctrlKey
    if (e.key === 'Enter' && !e.altKey) {
      if (mod || (this.enter !== 'newline' && !e.shiftKey)) return handled(() => this.#commit('enter'))
      return false
    }
    if (e.key === 'Escape') {
      return handled(() => {
        this.#done = true
        this.emit('cancel', { part: 'note', value: this.text, original: this.#original })
      })
    }
    if (e.key === 'Backspace' && !this.text) return handled(() => this.emit('leave', { part: 'note', dir: 'up' }))
    if (e.key === 'ArrowUp' && !e.shiftKey && !mod && this.#engine?.atStart())
      return handled(() => this.emit('leave', { part: 'note', dir: 'up' }))
    return false
  }

  #blur = (e: FocusEvent) => {
    // the toolbar keeps focus in the note (mousedown), so a blur is leaving it
    if (this.#editing && !this.#done && !this.shadowRoot?.contains(e.relatedTarget as Node | null)) this.#commit('blur')
  }

  #click = (e: MouseEvent) => {
    const box = (e.target as Element).closest?.('.mdchk') as HTMLElement | null
    if (!box) {
      if (this.clickEdit) this.#dbl(e)
      return
    }
    e.preventDefault()
    e.stopPropagation()
    const next = toggleTask(this.value, Number(box.dataset.line))
    if (next !== null) this.emit('change', { part: 'note', value: next })
  }

  #dbl = (e: MouseEvent) => {
    if (!this.editable || (e.target as Element).closest?.('.mdchk, a')) return
    this.emit('edit', { part: 'note' })
  }
}

define('mini-note', Note)
