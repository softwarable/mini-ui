// The rich editor: text formatted as you type, shared by <mini-html-editor> (html-editor.ts) and <mini-md-editor>'s
// rich mode (md-rich.ts). Notes (flush, a small toolbar, kept as markdown) and documents
// (framed, a fuller toolbar, kept as HTML) are the same element. Started from the draftkit prototype: its sanitizer,
// commands, checklists, link and picture dialog and source view, on mini and the tokens.
//
//   value        the content, in `format`; set it to load new content (what the editor sent back is not reloaded)
//   format       html (default) or markdown (lib/markdown.ts's subset, as notes are stored: no underline or alignment)
//   toolbar      docked (default: a bar at the top of the frame), top or bottom (floating above or below the editor
//                while it has focus, as a note’s toolbar), none
//   tools        notes (default: bold, italic, struck, code, link, picture; lists, checklist, quote) or
//                full (paragraph, headings, quote, code block; bold, italic, underline, struck, code; alignment;
//                lists, checklist; link, picture)
//   omit         commands left out of the toolbar, space-separated ("check": no checklist button)
//   flush        no frame, padding or footer: the text sits in the page (a note in a node)
//   source       a button to edit the HTML (or markdown) itself
//   count        a footer with words and characters
//   placeholder  shown while empty; label: what a screen reader calls it ("Text")
//   anchor       what a floating toolbar sits above or below (default: the editor): a selector for an element around
//                the editor, across shadow roots (".card", "li"), or the element itself as a property; so the
//                toolbar doesn't cover the node's title
//
// Events (they bubble and leave the shadow root): input { value } on each change; commit { value, how: 'blur' }
// when focus leaves it after a change. Keys it doesn't use (Esc, the app's shortcuts) reach the app.
// Methods: focusText(at?), run(command), newline() (a new paragraph or list item, as Enter), atStart(); dialogOpen.
// Looks: --mini-editor-min-height, --mini-editor-pad, --mini-editor-font, --mini-editor-code-font (the source view's);
// the toolbar's --mini-editor-tool (a button's size),
// --mini-editor-tool-icon (its icon's), --mini-editor-tool-radius, --mini-editor-bar-radius (a floating bar's); parts frame,
// content, toolbar.
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Code,
  CodeXml,
  Heading1,
  Heading2,
  Image,
  Link,
  List,
  ListOrdered,
  ListTodo,
  PenLine,
  Pilcrow,
  SquareCode,
  TextQuote,
} from './generated/lucide'
import { Component, css, html, signal } from 'mini'
import { CHECKLIST, cleanHTML, fromMarkdown, safeURL, serialize, toHTML } from './editor-format'
import { type IconNode, nodeIcon as icon } from './lib/svg'
import { base } from './styles'

export type EditorCommand =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'quote'
  | 'codeBlock'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'code'
  | 'left'
  | 'center'
  | 'right'
  | 'bullet'
  | 'number'
  | 'check'
  | 'link'
  | 'image'

interface Tool {
  label: string
  glyph?: string
  icon?: IconNode
}
const TOOLS: Record<EditorCommand, Tool> = {
  paragraph: { label: 'Text', icon: Pilcrow },
  h1: { label: 'Heading', icon: Heading1 },
  h2: { label: 'Subheading', icon: Heading2 },
  quote: { label: 'Quote', icon: TextQuote },
  codeBlock: { label: 'Code block', icon: SquareCode },
  bold: { label: 'Bold (⌘B)', glyph: 'b' },
  italic: { label: 'Italic (⌘I)', glyph: 'i' },
  underline: { label: 'Underline (⌘U)', glyph: 'u' },
  strike: { label: 'Strikethrough', glyph: 's' },
  code: { label: 'Code', icon: Code },
  left: { label: 'Align left', icon: AlignLeft },
  center: { label: 'Align center', icon: AlignCenter },
  right: { label: 'Align right', icon: AlignRight },
  bullet: { label: 'Bulleted list', icon: List },
  number: { label: 'Numbered list', icon: ListOrdered },
  check: { label: 'Checklist', icon: ListTodo },
  link: { label: 'Link (⌘K)', icon: Link },
  image: { label: 'Picture from a link', icon: Image },
}
/** The tool sets, in groups. notes: a note's toolbar, in its order. */
export const TOOL_SETS: Record<'notes' | 'full', EditorCommand[][]> = {
  notes: [
    ['bold', 'italic', 'strike', 'code', 'link', 'image'],
    ['bullet', 'number', 'check', 'quote'],
  ],
  full: [
    ['paragraph', 'h1', 'h2', 'quote', 'codeBlock'],
    ['bold', 'italic', 'underline', 'strike', 'code'],
    ['left', 'center', 'right'],
    ['bullet', 'number', 'check'],
    ['link', 'image'],
  ],
}
/** What markdown can't keep. */
const NOT_IN_MARKDOWN = new Set<EditorCommand>(['underline', 'left', 'center', 'right'])
const BLOCK_TAG: Partial<Record<EditorCommand, string>> = {
  paragraph: 'p',
  h1: 'h1',
  h2: 'h2',
  quote: 'blockquote',
  codeBlock: 'pre',
}
const NATIVE: Partial<Record<EditorCommand, string>> = {
  bold: 'bold',
  italic: 'italic',
  underline: 'underline',
  strike: 'strikeThrough',
  left: 'justifyLeft',
  center: 'justifyCenter',
  right: 'justifyRight',
  bullet: 'insertUnorderedList',
  number: 'insertOrderedList',
}

const exec = (cmd: string, value: string | null = null) => document.execCommand?.(cmd, false, value ?? undefined)
const closestEl = (node: Node | null | undefined, sel: string): Element | null =>
  (node?.nodeType === Node.ELEMENT_NODE ? (node as Element) : node?.parentElement)?.closest(sel) ?? null
const escText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** A static range (getComposedRanges) as a live one. */
function liveRange(s: StaticRange | AbstractRange): Range {
  const r = document.createRange()
  r.setStart(s.startContainer, s.startOffset)
  r.setEnd(s.endContainer, s.endOffset)
  return r
}

/** The selection's range inside a shadow root, each browser's way, never throwing:
 *  Chromium: the root's own getSelection(). Safari 17+ and newer Firefox: the document selection's
 *  getComposedRanges(), which Safari 17 takes as getComposedRanges(root) and the others as
 *  getComposedRanges({ shadowRoots: [root] }). Older Firefox: the document selection itself. */
export function rangeIn(root: ShadowRoot): Range | null {
  try {
    const own = (root as unknown as { getSelection?: () => Selection | null }).getSelection?.()
    if (own?.rangeCount) return own.getRangeAt(0)
  } catch {}
  const sel = document.getSelection()
  if (!sel) return null
  const composed = (sel as Selection & { getComposedRanges?: (...a: unknown[]) => StaticRange[] }).getComposedRanges
  if (typeof composed === 'function') {
    let list: StaticRange[] | undefined
    try {
      list = composed.call(sel, { shadowRoots: [root] })
    } catch {}
    // an answer outside the root means that form wasn't understood: try Safari 17's
    if (!list?.[0] || !root.contains(list[0].startContainer))
      try {
        list = composed.call(sel, root)
      } catch {}
    if (list?.[0] && root.contains(list[0].startContainer)) return liveRange(list[0])
  }
  try {
    return sel.rangeCount ? sel.getRangeAt(0) : null
  } catch {
    return null
  }
}

/** Puts the selection on a range, the gentlest way each browser takes (Safari keeps a selection inside a shadow root
 *  with setBaseAndExtent). */
function select(r: Range) {
  const s = document.getSelection()
  if (!s) return
  try {
    s.setBaseAndExtent(r.startContainer, r.startOffset, r.endContainer, r.endOffset)
    return
  } catch {}
  try {
    s.removeAllRanges()
    s.addRange(r)
  } catch {}
}

/** The nearest element around `from` that matches, across shadow roots (a note's editor inside a node). */
function composedClosest(from: Element, sel: string): Element | null {
  let el: Element | null = from
  while (el) {
    const hit = el.closest(sel)
    if (hit) return hit
    const root = el.getRootNode()
    el = root instanceof ShadowRoot ? root.host : null
  }
  return null
}

const sameRange = (a: Range, b: Range) =>
  a.startContainer === b.startContainer &&
  a.startOffset === b.startOffset &&
  a.endContainer === b.endContainer &&
  a.endOffset === b.endOffset

interface Dlg {
  kind: 'link' | 'image'
  range: Range
  existing: HTMLAnchorElement | null
  url: string
  text: string
}

export class RichEditor extends Component {
  static override props = {
    value: { type: String, default: '' },
    format: { type: String, default: 'html' },
    toolbar: { type: String, default: 'docked', reflect: true },
    tools: { type: String, default: 'notes' },
    omit: { type: String, default: '' },
    flush: { type: Boolean, reflect: true },
    source: Boolean,
    count: Boolean,
    placeholder: { type: String, default: 'Write something…' },
    label: { type: String, default: 'Text' },
    anchor: { type: String, default: '' },
  }
  declare value: string
  declare format: 'html' | 'markdown'
  declare toolbar: 'docked' | 'top' | 'bottom' | 'none'
  declare tools: 'notes' | 'full'
  declare omit: string
  declare flush: boolean
  declare source: boolean
  declare count: boolean
  declare placeholder: string
  declare label: string
  declare anchor: string | Element | null

  static override styles = [
    base,
    css`
      :host {
        display: block;
        min-width: 0;
        color: var(--mini-text);
      }
      [hidden] {
        display: none !important;
      }
      .frame {
        border: 1px solid var(--mini-border);
        border-radius: var(--mini-radius, 12px);
        background: var(--mini-surface);
        overflow: hidden;
      }
      :host([flush]) .frame {
        border: 0;
        border-radius: 0;
        background: none;
        overflow: visible;
      }
      .head {
        display: flex;
        justify-content: flex-end;
        gap: 6px;
        padding: 6px 8px;
        border-bottom: 1px solid var(--mini-border);
      }
      .head button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 28px;
        padding: 0 10px;
        border: 1px solid var(--mini-border);
        border-radius: 8px;
        background: var(--mini-surface);
        color: var(--mini-text);
        font: 500 var(--mini-text-sm, 13px) var(--mini-font-ui);
        cursor: pointer;
      }
      .head button:hover {
        background: var(--mini-surface-muted);
      }
      /* the toolbar: the notes toolbar */
      .bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1px;
        padding: 3px;
      }
      .bar.docked {
        padding: 4px 6px;
        border-bottom: 1px solid var(--mini-border);
        background: var(--mini-surface);
      }
      :host([flush]) .bar.docked {
        --mini-editor-tool: 28px;
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
        padding: 0 0 4px;
        margin: 0 -4px 6px;
        background: none;
      }
      .bar.float {
        position: fixed;
        inset: auto;
        margin: 0;
        z-index: var(--mini-z-popover);
        flex-wrap: nowrap;
        border: 1px solid var(--mini-border);
        border-radius: var(--mini-editor-bar-radius, 12px);
        background: var(--mini-glass, color-mix(in srgb, var(--mini-surface) 84%, transparent));
        -webkit-backdrop-filter: blur(14px) saturate(1.4);
        backdrop-filter: blur(14px) saturate(1.4);
        box-shadow: var(--mini-shadow-pop);
        color: var(--mini-text);
        opacity: 0;
        pointer-events: none;
        transition: opacity var(--mini-duration) var(--mini-ease);
      }
      .bar.float.show {
        opacity: 1;
        pointer-events: auto;
        transition: none; /* shows at once, fades out */
      }
      .tool {
        display: inline-grid;
        place-items: center;
        width: var(--mini-editor-tool, 32px);
        height: var(--mini-editor-tool, 32px);
        padding: 0;
        border: 0;
        border-radius: var(--mini-editor-tool-radius, 10px);
        background: transparent;
        color: var(--mini-text);
        cursor: pointer;
      }
      .tool:hover {
        background: var(--mini-surface-muted);
      }
      /* a finger: the tools 40px (an app's own size if bigger); in a docked bar too narrow for them they keep it and the
         bar scrolls, rather than shrinking them */
      @media (pointer: coarse) {
        .tool {
          width: max(var(--mini-editor-tool, 32px), var(--mini-tool-size));
          height: max(var(--mini-editor-tool, 32px), var(--mini-tool-size));
        }
        .bar.docked .tool {
          flex: none;
        }
      }
      .tool[aria-pressed='true'] {
        background: var(--mini-accent-soft);
        color: var(--mini-accent);
      }
      .tool:focus-visible {
        outline: 2px solid var(--mini-accent);
        outline-offset: 1px;
      }
      .tool svg {
        width: var(--mini-editor-tool-icon, 17px);
        height: var(--mini-editor-tool-icon, 17px);
      }
      .g {
        font: 700 calc(var(--mini-editor-tool-icon, 17px) - 2px) / 1 var(--mini-font-ui);
        font-style: normal;
        text-decoration: none;
      }
      .g.i {
        font-style: italic;
        font-family: Georgia, serif;
        font-weight: var(--mini-weight-semibold);
      }
      .g.s {
        text-decoration: line-through;
      }
      .g.u {
        text-decoration: underline;
      }
      .sep {
        width: 1px;
        height: 18px;
        margin: 0 3px;
        background: var(--mini-border);
      }
      /* the text */
      .visual,
      /* the source view: the HTML (or markdown) in a monospace font, laid out by toHTML (a line a block, indented) */
      .code {
        display: block;
        width: 100%;
        min-height: var(--mini-editor-min-height, 160px);
        padding: var(--mini-editor-pad, 14px 18px);
        border: 0;
        outline: 0;
        background: none;
        color: inherit;
        font: var(--mini-editor-code-font, var(--mini-text-sm) var(--mini-font-mono));
        tab-size: 2;
        line-height: 1.55;
        overflow-wrap: anywhere;
      }
      :host([flush]) .visual,
      :host([flush]) .code {
        min-height: var(--mini-editor-min-height, 1lh);
        padding: var(--mini-editor-pad, 0);
      }
      /* the placeholder while empty: nothing in it, or (once typed in and cleared) one empty line. On the field's own
         ::before, where attr(data-ph) is the field's: on the line's, it read the line's (none), so it showed nothing */
      .visual:empty::before,
      .visual:has(> p:only-child > br:only-child)::before {
        content: attr(data-ph);
        position: absolute;
        color: var(--mini-text-muted);
        pointer-events: none;
      }
      .visual {
        caret-color: var(--mini-accent);
        /* selectable even where the app's row isn't (Safari won't focus text under user-select: none) */
        user-select: text;
        -webkit-user-select: text;
      }
      .visual > * {
        margin: 0 0 0.55em;
      }
      .visual > :last-child {
        margin-bottom: 0;
      }
      /* a note: one line a block, the note's own line height and checkboxes, so nothing moves when editing starts */
      :host([flush]) .visual {
        line-height: inherit;
      }
      :host([flush]) .visual > *,
      :host([flush]) .visual :is(ul, ol, pre, blockquote) {
        margin-block: 0;
      }
      :host([flush]) .visual ul:not([data-checklist]),
      :host([flush]) .visual ol {
        padding-left: 1.25em;
      }
      :host([flush]) .visual ul[data-checklist] > li {
        padding-left: 17px;
      }
      :host([flush]) .visual ul[data-checklist] > li > input {
        width: 11px;
        height: 11px;
        margin: 0 6px 0 -17px;
        vertical-align: -0.05em;
      }
      .visual h1 {
        font-size: 1.45em;
        line-height: 1.25;
      }
      .visual h2 {
        font-size: 1.2em;
        line-height: 1.3;
      }
      .visual h3 {
        font-size: 1.05em;
      }
      .visual ul,
      .visual ol {
        padding-left: 1.4em;
      }
      .visual li > :is(ul, ol) {
        margin: 0;
      }
      .visual blockquote {
        margin-inline: 0;
        padding: 0.2em 0 0.2em 0.9em;
        border-left: 3px solid var(--mini-accent-line);
        color: var(--mini-text-muted);
      }
      .visual code,
      .visual pre {
        font-family: var(--mini-font-mono);
        font-size: 0.9em;
      }
      .visual code {
        padding: 0.05em 0.3em;
        border-radius: 4px;
        background: var(--mini-surface-muted);
      }
      .visual pre {
        padding: 0.6em 0.8em;
        border-radius: 8px;
        background: var(--mini-surface-muted);
        white-space: pre-wrap;
        overflow-x: auto;
      }
      .visual pre code {
        padding: 0;
        background: none;
      }
      .visual a {
        color: var(--mini-accent);
        text-underline-offset: 2px;
      }
      .visual img {
        max-width: 100%;
        height: auto;
        border-radius: 6px;
        vertical-align: middle;
      }
      .visual ul[data-checklist] {
        list-style: none;
        padding-left: 0;
      }
      .visual ul[data-checklist] > li {
        padding-left: 1.5em;
      }
      .visual ul[data-checklist] > li > input {
        width: 14px;
        height: 14px;
        margin: 0 0.55em 0 -1.5em;
        vertical-align: -0.1em;
        accent-color: var(--mini-accent);
        cursor: pointer;
      }
      .visual ul[data-checklist] > li:has(> input:checked) {
        color: var(--mini-text-muted);
        text-decoration: line-through;
      }
      .code {
        resize: vertical;
        font-family: var(--mini-font-mono);
        font-size: 0.875em;
      }
      .foot {
        padding: 6px 14px;
        border-top: 1px solid var(--mini-border);
        color: var(--mini-text-muted);
        font-size: var(--mini-text-xs, var(--mini-text-xs));
        font-variant-numeric: tabular-nums;
      }
      /* the link and picture dialog */
      dialog {
        width: min(400px, calc(100% - 28px));
        padding: 0;
        border: 1px solid var(--mini-border);
        border-radius: 14px;
        background: var(--mini-surface);
        color: var(--mini-text);
        box-shadow: var(--mini-shadow-pop);
      }
      dialog::backdrop {
        background: var(--mini-backdrop);
      }
      form {
        display: grid;
        gap: 12px;
        padding: 16px;
        font: 400 var(--mini-text-sm, 13px) var(--mini-font-ui);
      }
      h2 {
        margin: 0;
        font-size: var(--mini-text-md, var(--mini-text-md));
      }
      label {
        display: grid;
        gap: 4px;
        font-weight: var(--mini-weight-semibold);
      }
      input[type='text'],
      input[type='url'] {
        height: 32px;
        padding: 0 9px;
        border: 1px solid var(--mini-border);
        border-radius: 8px;
        background: var(--mini-surface);
        color: var(--mini-text);
        font: 400 var(--mini-text-base, 14px) var(--mini-font-ui);
      }
      .acts {
        display: flex;
        justify-content: flex-end;
        gap: 6px;
      }
      .acts button {
        height: 30px;
        padding: 0 12px;
        border: 1px solid var(--mini-border);
        border-radius: 8px;
        background: var(--mini-surface);
        color: var(--mini-text);
        font: 500 var(--mini-text-sm, 13px) var(--mini-font-ui);
        cursor: pointer;
      }
      .acts .primary {
        background: var(--mini-accent);
        border-color: var(--mini-accent);
        color: var(--mini-accent-text);
      }
      .acts .remove {
        margin-right: auto;
      }
      /* a finger: the frame's buttons and the link dialog's 44px, its fields at 16px (iOS zooms in on smaller text) */
      @media (pointer: coarse) {
        .head button,
        .acts button,
        input[type='text'],
        input[type='url'] {
          height: var(--mini-control-h);
        }
        input[type='text'],
        input[type='url'] {
          font-size: var(--mini-text-input);
        }
      }
    `,
  ]

  #mode = signal<'visual' | 'source'>('visual')
  #pressed = signal<Partial<Record<EditorCommand, boolean>>>({})
  #counted = signal('')
  #dlg = signal<Dlg | null>(null)
  /** The content as last loaded or sent: a value equal to it isn't reloaded. */
  #last: string | null = null
  /** The value the app last set: only a new one loads (a re-render for any other reason keeps what's typed). */
  #seen: string | null = null
  #loadedAs = ''
  #atFocus = ''
  #lastRange: Range | null = null
  #enterItem: Element | null = null
  #floatOn = false

  get #visual() {
    return this.shadowRoot?.querySelector<HTMLElement>('.visual') ?? null
  }
  get #code() {
    return this.shadowRoot?.querySelector<HTMLTextAreaElement>('.code') ?? null
  }
  get #float() {
    return this.shadowRoot?.querySelector<HTMLElement>('.bar.float') ?? null
  }

  /** The content now, in `format`. */
  get text(): string {
    const v = this.#visual
    if (!v) return this.value
    if (this.#mode.peek() === 'source') return this.#fromSource(this.#code?.value ?? '')
    return serialize(v, this.format)
  }

  #tools(): EditorCommand[][] {
    const set = TOOL_SETS[this.tools] ?? TOOL_SETS.notes
    const omit = new Set(this.omit.split(/\s+/).filter(Boolean))
    return set
      .map((g) => g.filter((t) => (this.format !== 'markdown' || !NOT_IN_MARKDOWN.has(t)) && !omit.has(t)))
      .filter((g) => g.length)
  }

  #bar(where: 'docked' | 'float') {
    const pressed = this.#pressed.value
    const groups = this.#tools()
    return html`<div
      class="bar ${where} ${where === 'float' ? this.toolbar : ''}"
      part="toolbar"
      role="toolbar"
      aria-label="Formatting"
      popover=${where === 'float' ? 'manual' : null}
      ?hidden=${this.#mode.value === 'source'}
      @mousedown=${(e: Event) => e.preventDefault() /* keeps the selection in the text */}
    >
      ${groups.map(
        (g, i) =>
          html`${i ? html`<span class="sep"></span>` : null}${g.map((cmd) => {
            const t = TOOLS[cmd]
            return html`<button
            type="button"
            class="tool"
            tabindex="-1"
            data-cmd=${cmd}
            aria-label=${t.label}
            title=${t.label}
            aria-pressed=${cmd === 'link' || cmd === 'image' ? null : String(!!pressed[cmd])}
            @click=${() => this.run(cmd)}
          >
            ${t.glyph ? html`<span class="g ${t.glyph}">${t.glyph.toUpperCase()}</span>` : icon(t.icon, 17)}
          </button>`
          })}`,
      )}
    </div>`
  }

  override render() {
    void this.value // a new value re-renders, and updated() loads it
    const source = this.#mode.value === 'source'
    const floating = this.toolbar === 'top' || this.toolbar === 'bottom'
    const dlg = this.#dlg.value
    return html`<div class="frame" part="frame">
        ${
          this.source
            ? html`<div class="head">
                <button type="button" @click=${() => this.#setMode(source ? 'visual' : 'source')}>
                  ${icon(source ? PenLine : CodeXml, 15)} ${source ? 'Back to text' : this.format === 'markdown' ? 'Edit markdown' : 'Edit HTML'}
                </button>
              </div>`
            : null
        }
        ${this.toolbar === 'docked' ? this.#bar('docked') : null}
        <div
          class="visual"
          part="content"
          contenteditable="true"
          role="textbox"
          aria-multiline="true"
          aria-label=${this.label}
          data-ph=${this.placeholder}
          spellcheck="true"
          ?hidden=${source}
          @beforeinput=${this.#beforeInput}
          @input=${this.#input}
          @change=${this.#checkChanged}
          @keydown=${this.#key}
          @paste=${this.#paste}
          @drop=${(e: Event) => e.preventDefault()}
          @click=${this.#click}
          @mousedown=${(e: MouseEvent) => {
            if ((e.target as Element).matches?.('input')) e.preventDefault() // ticking a box keeps the caret in the text
          }}
          @focus=${this.#focus}
          @blur=${this.#blur}
        ></div>
        <textarea
          class="code"
          aria-label=${this.format === 'markdown' ? 'Markdown' : 'HTML'}
          spellcheck="false"
          ?hidden=${!source}
          @input=${(e: Event) => {
            e.stopPropagation()
            this.#count()
          }}
          @blur=${this.#blur}
        ></textarea>
        ${this.count && !this.flush ? html`<div class="foot">${this.#counted.value}</div>` : null}
      </div>
      ${floating ? this.#bar('float') : null}
      <dialog @close=${() => (this.#dlg.value = null)}>
        ${dlg ? this.#form(dlg) : null}
      </dialog>`
  }

  override mounted() {
    document.addEventListener('selectionchange', this.#selection)
    return () => {
      document.removeEventListener('selectionchange', this.#selection)
      this.#hideFloat()
    }
  }

  override updated() {
    const fresh = this.value !== this.#seen || this.format !== this.#loadedAs
    this.#seen = this.value
    if (fresh && (this.value !== this.#last || this.format !== this.#loadedAs)) this.#load(this.value)
    const dialog = this.shadowRoot?.querySelector('dialog')
    if (this.#dlg.peek() && dialog && !dialog.open) {
      dialog.showModal?.()
      queueMicrotask(() => dialog.querySelector<HTMLInputElement>('input')?.focus())
    }
  }

  /** Focuses the text: the caret at the end (default) or the start, or everything selected. */
  focusText(at: 'end' | 'start' | 'all' = 'end') {
    const v = this.#visual
    if (!v) return
    v.focus({ preventScroll: true })
    const r = document.createRange()
    r.selectNodeContents(v)
    if (at !== 'all') r.collapse(at === 'start')
    select(r)
  }

  /** A new paragraph or list item where the caret is, as Enter does; in an empty checklist item, the list ends. */
  newline() {
    const r = this.#restore()
    const li = closestEl(r.startContainer, `${CHECKLIST} > li`)
    if (r.collapsed && li && !li.textContent?.trim()) {
      this.#leaveEmptyTask(new KeyboardEvent('keydown', { cancelable: true }))
      return
    }
    exec('insertParagraph')
    this.#syncChecks()
    this.#changed()
  }

  /** The caret is at the very start of the text (Up there leaves a note). */
  atStart(): boolean {
    const v = this.#visual
    const r = this.#range()
    if (!v || !r?.collapsed) return false
    const before = document.createRange()
    before.selectNodeContents(v)
    before.setEnd(r.startContainer, r.startOffset)
    return before.toString().length === 0 && !before.cloneContents().querySelector?.('img')
  }

  /** The link or picture dialog is open (Esc closes it, not the note). */
  get dialogOpen(): boolean {
    return !!this.#dlg.peek()
  }

  // ---- content in and out ----------------------------------------------------------------------------------------

  #fromSource = (text: string) => (this.format === 'markdown' ? text.replace(/\n+$/, '') : toHTML(text))

  #load(value: string) {
    const v = this.#visual
    if (!v) return
    this.#last = value
    this.#loadedAs = this.format
    const html = this.format === 'markdown' ? fromMarkdown(value) : toHTML(value)
    v.replaceChildren(document.importNode(cleanHTML(html), true))
    this.#syncChecks()
    this.#lastRange = null
    this.#count()
  }

  #changed() {
    this.#count()
    this.#state()
    const value = this.text
    if (value === this.#last) return
    this.#last = value
    this.emit('input', { value })
  }

  #count() {
    if (!this.count) return
    if (this.#mode.peek() === 'source') {
      this.#counted.value = `${[...(this.#code?.value ?? '')].length} characters of ${this.format === 'markdown' ? 'markdown' : 'HTML'}`
      return
    }
    const own = (b: Element) =>
      [...b.childNodes]
        .filter(
          (n) =>
            !(n.nodeType === Node.ELEMENT_NODE && /^(ul|ol|p|blockquote|pre|h[1-6])$/.test((n as Element).localName)),
        )
        .map((n) => n.textContent ?? '')
        .join('')
    // each block's own text, the blocks apart, so the last word of one and the first of the next don't join
    const blocks = this.#visual?.querySelectorAll('p, h1, h2, h3, li, blockquote, pre') ?? []
    const text = [...blocks].map(own).join('\n').trim()
    const words = text.match(/\S+/gu)?.length ?? 0
    this.#counted.value = `${words} ${words === 1 ? 'word' : 'words'} · ${[...text].length} characters`
  }

  #setMode(mode: 'visual' | 'source') {
    const code = this.#code
    const v = this.#visual
    if (!code || !v || mode === this.#mode.peek()) return
    if (mode === 'source') {
      code.value = this.format === 'markdown' ? serialize(v, 'markdown') : toHTML(v.innerHTML, true)
      code.style.minHeight = `${v.offsetHeight}px`
      this.#mode.value = 'source'
      queueMicrotask(() => code.focus())
    } else {
      const value = this.#fromSource(code.value)
      this.#mode.value = 'visual'
      if (value !== this.#last) {
        this.#load(value)
        this.#last = null // send it: the source was edited
        this.#changed()
      }
      queueMicrotask(() => this.focusText())
    }
    this.#count()
  }

  // ---- the selection and the toolbar's state ----------------------------------------------------------------------

  #range(): Range | null {
    const v = this.#visual
    const root = this.shadowRoot
    if (!v || !root) return null
    const r = rangeIn(root)
    return r && v.contains(r.startContainer) && v.contains(r.endContainer) ? r : null
  }

  /** The selection for a command: left alone while it's still in the text (a toolbar click keeps it there), else
   *  put back where it was (after the dialog), else the caret at the end. */
  #restore(r: Range | null = this.#lastRange): Range {
    const v = this.#visual as HTMLElement
    const live = this.#range()
    const focused = this.shadowRoot?.activeElement === v
    if (live && focused && (!r || sameRange(live, r))) return live
    if (!focused) v.focus({ preventScroll: true })
    let target = r && v.contains(r.startContainer) ? r : this.#range()
    if (!target) {
      target = document.createRange()
      target.selectNodeContents(v)
      target.collapse(false)
    }
    select(target)
    return target
  }

  #selection = () => {
    if (!this.#visual?.isConnected) return
    const r = this.#range()
    if (!r) return
    this.#lastRange = r.cloneRange()
    this.#state()
  }

  /** Which tools are on where the caret is. */
  #state() {
    const v = this.#visual
    const r = this.#range() ?? this.#lastRange
    if (!v || !r) return
    const at = r.startContainer
    const inV = (el: Element | null) => (el && v.contains(el) ? el : null)
    const list = inV(closestEl(at, 'ul, ol'))
    const block = inV(closestEl(at, 'h1, h2, h3, blockquote, pre'))?.localName ?? 'p'
    const aligned = inV(closestEl(at, 'p, h1, h2, h3, li, blockquote, pre'))
    const align = aligned ? (aligned as HTMLElement).style.textAlign || 'left' : 'left'
    const code = inV(closestEl(at, 'code'))
    this.#pressed.value = {
      paragraph: block === 'p',
      h1: block === 'h1',
      h2: block === 'h2',
      quote: block === 'blockquote',
      codeBlock: block === 'pre',
      bold: !!inV(closestEl(at, 'strong, b')),
      italic: !!inV(closestEl(at, 'em, i')),
      underline: !!inV(closestEl(at, 'u')),
      strike: !!inV(closestEl(at, 's, del, strike')),
      code: !!code && !closestEl(code, 'pre'),
      left: align === 'left',
      center: align === 'center',
      right: align === 'right',
      bullet: !!list && list.localName === 'ul' && !list.matches(CHECKLIST),
      number: list?.localName === 'ol',
      check: !!list?.matches(CHECKLIST),
    }
  }

  // ---- commands ----------------------------------------------------------------------------------------------------

  /** Runs a toolbar command on the selection. */
  run(cmd: EditorCommand) {
    if (this.#mode.peek() === 'source') return
    try {
      if (cmd === 'link' || cmd === 'image') return this.#openDialog(cmd)
      const r = this.#restore()
      exec('styleWithCSS', 'false')
      const tag = BLOCK_TAG[cmd]
      if (tag) this.#block(tag, r)
      else if (cmd === 'check' || cmd === 'bullet' || cmd === 'number') this.#list(cmd, r)
      else if (cmd === 'code') this.#inlineCode(r)
      else exec(NATIVE[cmd] as string)
    } catch (e) {
      console.warn('mini-ui editor:', cmd, e)
    }
    this.#syncChecks()
    this.#changed()
  }

  #block(tag: string, r: Range) {
    const v = this.#visual as HTMLElement
    const pre = closestEl(r.startContainer, 'pre')
    if (pre && v.contains(pre) && tag !== 'pre') {
      // a code block back to text: one paragraph, its lines kept with breaks
      const p = document.createElement(tag)
      for (const [i, line] of (pre.textContent ?? '').split('\n').entries()) {
        if (i) p.append(document.createElement('br'))
        p.append(line)
      }
      if (!p.childNodes.length) p.append(document.createElement('br'))
      pre.replaceWith(p)
      const c = document.createRange()
      c.selectNodeContents(p)
      c.collapse(false)
      this.#restore(c)
      return
    }
    const current = closestEl(r.startContainer, 'h1, h2, h3, blockquote, pre')
    // the same again turns it back into text
    exec('formatBlock', current && v.contains(current) && current.localName === tag ? 'p' : tag)
  }

  #list(cmd: 'check' | 'bullet' | 'number', r: Range) {
    const v = this.#visual as HTMLElement
    const a = closestEl(r.startContainer, 'ul, ol')
    const same = a && a === closestEl(r.endContainer, 'ul, ol') && v.contains(a) ? a : null
    const unCheck = (l: Element) => {
      l.removeAttribute('data-checklist')
      for (const box of l.querySelectorAll(':scope > li > input')) box.remove()
    }
    if (cmd === 'check') {
      if (same?.matches(CHECKLIST)) {
        unCheck(same)
        exec('insertUnorderedList') // back to text
      } else if (same?.localName === 'ul') same.setAttribute('data-checklist', '')
      else {
        if (same?.localName !== 'ul') exec('insertUnorderedList')
        const now = this.#range()
        for (const l of v.querySelectorAll('ul'))
          if (now?.intersectsNode(l) || l === closestEl(now?.startContainer, 'ul')) l.setAttribute('data-checklist', '')
      }
      return
    }
    if (cmd === 'bullet' && same?.matches(CHECKLIST)) return unCheck(same)
    for (const l of v.querySelectorAll(CHECKLIST)) if (r.intersectsNode(l)) unCheck(l)
    exec(NATIVE[cmd] as string)
    // the browser joins a new list to one next to it: a bulleted list next to a checklist stays its own
    const li = closestEl(this.#range()?.startContainer, 'li')
    const ul = li?.parentElement
    if (cmd === 'bullet' && li && ul?.matches(CHECKLIST) && !same) {
      const after = ul.cloneNode(false) as HTMLElement
      while (li.nextElementSibling) after.append(li.nextElementSibling)
      const own = document.createElement('ul')
      li.querySelector(':scope > input')?.remove()
      ul.after(own)
      own.append(li)
      if (after.childElementCount) own.after(after)
      if (!ul.childElementCount) ul.remove()
      const c = document.createRange()
      c.selectNodeContents(li)
      c.collapse(false)
      this.#restore(c)
    }
  }

  /** Inline code: wraps the selection, or unwraps the code the caret is in. */
  #inlineCode(r: Range) {
    const code = closestEl(r.startContainer, 'code')
    if (code && !closestEl(code, 'pre') && this.#visual?.contains(code)) {
      code.replaceWith(document.createTextNode(code.textContent ?? ''))
      return
    }
    const text = r.toString() || 'code'
    exec('insertHTML', `<code>${escText(text)}</code>`)
  }

  /** Blocks the browser put inside a paragraph (a list made from a line of bold text: <p><ul>…</ul></p>) lifted
   *  out of it; then each checklist item's box. */
  #syncChecks() {
    const v = this.#visual
    if (!v) return
    for (const p of v.querySelectorAll('p')) {
      const blocks = [...p.children].filter((c) => /^(ul|ol|blockquote|pre|h[1-6]|p|div)$/.test(c.localName))
      if (!blocks.length) continue
      const rest = [...p.childNodes].filter(
        (n) => !blocks.includes(n as Element) && (n.nodeType !== Node.TEXT_NODE || (n as Text).data.trim()),
      )
      if (rest.length) p.after(...blocks)
      else p.replaceWith(...p.childNodes)
    }
    for (const box of v.querySelectorAll('input')) if (!box.matches(`${CHECKLIST} > li > input`)) box.remove()
    for (const li of v.querySelectorAll(`${CHECKLIST} > li`)) {
      const [first, ...extra] = li.querySelectorAll(':scope > input')
      for (const x of extra) x.remove()
      const box = (first as HTMLInputElement) ?? document.createElement('input')
      if (!first) {
        box.type = 'checkbox'
        li.prepend(box)
      }
      box.contentEditable = 'false'
      box.setAttribute('aria-label', `Done: ${li.textContent?.trim() || 'task'}`)
    }
  }

  // ---- typing ------------------------------------------------------------------------------------------------------

  #beforeInput = (e: InputEvent) => {
    if (e.inputType === 'insertParagraph')
      this.#enterItem = closestEl(this.#range()?.startContainer, `${CHECKLIST} > li`)
  }

  #input = (e: Event) => {
    e.stopPropagation() // only our input event leaves the shadow root
    this.#syncChecks()
    if ((e as InputEvent).inputType === 'insertParagraph' && this.#enterItem) {
      // a new checklist item starts unticked
      const li = closestEl(this.#range()?.startContainer, `${CHECKLIST} > li`)
      const box = li && li !== this.#enterItem ? (li.querySelector(':scope > input') as HTMLInputElement | null) : null
      if (box) box.checked = box.defaultChecked = false
      this.#enterItem = null
    }
    this.#changed()
  }

  #checkChanged = (e: Event) => {
    const box = e.target as HTMLInputElement
    if (!box.matches?.(`${CHECKLIST} > li > input`)) return
    box.defaultChecked = box.checked
    this.#changed()
  }

  #key = (e: KeyboardEvent) => {
    if (e.isComposing || e.keyCode === 229) return
    const mod = e.metaKey || e.ctrlKey
    if (e.key === 'Enter' && !e.shiftKey && !mod) this.#leaveEmptyTask(e)
    else if (mod && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      e.stopPropagation()
      this.#openDialog('link')
    } else if (mod && !e.altKey && e.key.toLowerCase() === 'u' && this.format === 'markdown') e.preventDefault() // markdown has no underline
  }

  /** Enter in an empty checklist item ends the list there. */
  #leaveEmptyTask(e: KeyboardEvent) {
    const r = this.#range()
    const li = closestEl(r?.startContainer, `${CHECKLIST} > li`)
    if (!r?.collapsed || !li || li.textContent?.trim() || li.querySelector('img, ul, ol')) return
    e.preventDefault()
    const list = li.parentElement as HTMLElement
    const rest = list.cloneNode(false) as HTMLElement
    while (li.nextElementSibling) rest.append(li.nextElementSibling)
    li.remove()
    const p = document.createElement('p')
    p.append(document.createElement('br'))
    list.after(p)
    if (!list.childElementCount) list.remove()
    if (rest.childElementCount) p.after(rest)
    const c = document.createRange()
    c.setStart(p, 0)
    c.collapse(true)
    this.#restore(c)
    this.#changed()
  }

  #paste = (e: ClipboardEvent) => {
    if (!e.clipboardData) return
    e.preventDefault()
    const htmlIn = e.clipboardData.getData('text/html')
    const text = e.clipboardData.getData('text/plain')
    if (htmlIn) {
      const cleaned = toHTML(htmlIn)
      // a single paragraph goes in where the caret is, not as a new one
      const one = cleaned.match(/^<p>(.*)<\/p>$/s)
      exec('insertHTML', one && !one[1].includes('<p>') ? one[1] : cleaned)
    } else if (text) exec('insertText', text)
    this.#syncChecks()
    this.#changed()
  }

  #click = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.('a')
    if (!a) return
    e.preventDefault() // a click edits the link's text; ⌘ or Ctrl click opens it
    if (e.metaKey || e.ctrlKey) window.open(a.href, '_blank', 'noopener,noreferrer')
  }

  // ---- focus, the floating toolbar, commit -----------------------------------------------------------------------

  #focus = () => {
    exec('defaultParagraphSeparator', 'p') // Enter makes a paragraph, not a div
    this.#atFocus = this.#last ?? ''
    this.#showFloat()
  }

  #blur = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null
    if (to && this.shadowRoot?.contains(to)) return // the toolbar, the source view, the dialog
    queueMicrotask(() => {
      if (this.shadowRoot?.activeElement || this.#dlg.peek()) return
      this.#hideFloat()
      const value = this.text
      if (value !== this.#atFocus) {
        this.#atFocus = value
        this.emit('commit', { value, how: 'blur' })
      }
    })
  }

  #showFloat() {
    const bar = this.#float
    if (!bar || this.#floatOn) return
    this.#floatOn = true
    try {
      bar.showPopover?.()
    } catch {}
    bar.classList.add('show')
    this.#place()
    window.addEventListener('scroll', this.#place, true)
    window.addEventListener('resize', this.#place)
  }

  #hideFloat() {
    const bar = this.#float
    this.#floatOn = false
    window.removeEventListener('scroll', this.#place, true)
    window.removeEventListener('resize', this.#place)
    if (!bar) return
    bar.classList.remove('show')
    try {
      bar.hidePopover?.()
    } catch {}
  }

  /** Above (top) or below (bottom) the editor, inside the window; flipped when there's no room. */
  #place = () => {
    const bar = this.#float
    if (!bar || !this.#floatOn) return
    const a = typeof this.anchor === 'string' ? (this.anchor ? composedClosest(this, this.anchor) : null) : this.anchor
    const box = (a?.isConnected ? a : this).getBoundingClientRect()
    const h = bar.offsetHeight
    const w = bar.offsetWidth
    const gap = 8
    let top = this.toolbar === 'bottom' ? box.bottom + gap : box.top - h - gap
    if (this.toolbar === 'top' && top < 4) top = box.bottom + gap
    if (this.toolbar === 'bottom' && top + h > innerHeight - 4) top = box.top - h - gap
    const left = Math.max(4, Math.min(box.left, innerWidth - w - 4))
    bar.style.top = `${Math.round(top)}px`
    bar.style.left = `${Math.round(left)}px`
  }

  // ---- links and pictures ----------------------------------------------------------------------------------------

  #openDialog(kind: 'link' | 'image') {
    const range = this.#restore().cloneRange()
    const a = kind === 'link' ? (closestEl(range.startContainer, 'a') as HTMLAnchorElement | null) : null
    const existing = a && this.#visual?.contains(a) && a.contains(range.endContainer) ? a : null
    this.#dlg.value = {
      kind,
      range,
      existing,
      url: existing?.getAttribute('href') ?? '',
      text: existing?.textContent ?? (kind === 'link' ? range.toString() : ''),
    }
  }

  #form(d: Dlg) {
    const link = d.kind === 'link'
    const close = () => {
      this.#dlg.value = null // first: a re-render before the close event must not open it again
      this.shadowRoot?.querySelector('dialog')?.close()
    }
    const submit = (e: Event) => {
      e.preventDefault()
      const form = e.target as HTMLFormElement
      const urlIn = form.elements.namedItem('url') as HTMLInputElement
      const label = (form.elements.namedItem('text') as HTMLInputElement).value.trim()
      const url = safeURL(urlIn.value.trim(), link)
      if (!url) {
        urlIn.setCustomValidity(link ? 'An http, https or mailto address.' : 'An http or https address.')
        urlIn.reportValidity()
        return
      }
      close()
      // the saved range, not the selection: works the same where a browser won't put a selection back
      const r = d.range
      if (link && d.existing) {
        d.existing.setAttribute('href', url)
        if (label && label !== d.existing.textContent) d.existing.textContent = label
      } else if (link) {
        const a = document.createElement('a')
        a.setAttribute('href', url)
        if (!r.collapsed && (!label || label === r.toString().trim())) a.append(r.extractContents())
        else {
          if (!r.collapsed) r.deleteContents()
          a.textContent = label || url
        }
        r.insertNode(a)
        r.setStartAfter(a)
        r.collapse(true)
      } else {
        const img = document.createElement('img')
        img.setAttribute('src', url)
        img.setAttribute('alt', label)
        img.setAttribute('referrerpolicy', 'no-referrer')
        if (!r.collapsed) r.deleteContents()
        r.insertNode(img)
        r.setStartAfter(img)
        r.collapse(true)
      }
      this.#restore(r)
      this.#changed()
    }
    const remove = () => {
      close()
      if (!d.existing) return
      d.existing.replaceWith(...d.existing.childNodes) // the text stays, the link goes
      this.#changed()
    }
    return html`<form @submit=${submit}>
      <h2>${d.existing ? 'Edit link' : link ? 'Add a link' : 'Add a picture'}</h2>
      <label>${link ? 'Address' : 'Picture address'}
        <input type="url" name="url" required placeholder="https://" .value=${d.url}
          @input=${(e: Event) => (e.target as HTMLInputElement).setCustomValidity('')} />
      </label>
      <label>${link ? 'Text' : 'Description'}
        <input type="text" name="text" placeholder=${link ? 'The address, when empty' : 'What it shows'} .value=${d.text} />
      </label>
      <div class="acts">
        ${d.existing ? html`<button type="button" class="remove" @click=${remove}>Remove link</button>` : null}
        <button type="button" @click=${close}>Cancel</button>
        <button type="submit" class="primary">${d.existing ? 'Save' : 'Add'}</button>
      </div>
    </form>`
  }
}
