// <mini-title>: a line of wrapping text that shows as text (`preview`) or is typed into (`edit`), the same size and
// wrapping in both, so nothing moves when editing starts. an app uses it for a name, a title, a row
// for any name edited in place (a list's, a lane's).
//
//   value        the text (never a line break)
//   edit-text    the text to start editing with (default: value); with a parser, parser.write(…) of the app's data,
//                such as "Title #tag @nov 20"
//   placeholder  shown when empty ("Untitled")
//   line         preview on one line, cut with an ellipsis (a row in a list); editing still wraps
//   editable     may be edited at all; without it, state="edit" is ignored and double-click does nothing
//   state        preview | edit (the app sets it: double-click only asks, with `edit`)
//   select       where the caret goes when editing starts: end (default), all, start, point (where the
//                double-click was)
//   click-edit   a single click in preview asks to edit, as a double-click does (an app that switches between a title and its note: the
//                node's note is being edited)
//   .parser      a TitleParser (lib/when.ts; the app's own): tints what it understood while typing, and `commit` carries
//                parsed: parser.read(value)
//
// Events (they bubble, and leave a shadow root; `part` is always "title"):
//   edit { part }                       double-click on an editable title in preview (with click-edit, a click)
//   input { part, value }               each change while editing
//   commit { part, value, how, parsed? } Enter (how "enter"), Tab ("tab" / "shift-tab"), leaving the field ("blur")
//   cancel { part, value, original }    Esc; the app decides whether that reverts
//   note-open { part, value, parsed? }  Shift+Enter
//   leave { part, dir }                 Up on the first line ("up"), Down on the last ("down")
// The keys it handles stop there. Enter with Ctrl, ⌘ or Alt, and every other key, reach the app.
// While composing (IME) Enter is part of typing. Paste is plain text, on one line.
//
// Looks: the editing box's ring and background are --mini-edit-ring and --mini-edit-bg; the tints --mini-mark-tag and
// --mini-mark-date. Parts: text (the preview), edit.
import type { TitleParser } from './lib/when'
import { Component, css, define, html } from 'mini'
import { base } from './styles'

export type EditState = 'preview' | 'edit'
export type SelectAt = 'end' | 'all' | 'start' | 'point'
export type CommitHow = 'enter' | 'tab' | 'shift-tab' | 'blur'

/** The selection's range, inside a shadow root too (Chromium has ShadowRoot.getSelection). */
export function selectionIn(root: ShadowRoot | null): Range | null {
  const s = (root as unknown as { getSelection?: () => Selection | null })?.getSelection?.() ?? document.getSelection()
  return s?.rangeCount ? s.getRangeAt(0) : null
}

/** Where a range starts, as an offset in el's text. */
export function offsetIn(el: Node, node: Node, offset: number): number {
  const r = document.createRange()
  r.selectNodeContents(el)
  try {
    r.setEnd(node, offset)
  } catch {
    return 0
  }
  return r.toString().length
}

/** Selects from..to in el's text (one text node: a plain field). */
export function selectText(el: HTMLElement, from: number, to = from) {
  let t = el.firstChild
  if (!t || t.nodeType !== Node.TEXT_NODE) {
    t = document.createTextNode(el.textContent ?? '')
    el.replaceChildren(t)
  }
  const len = (t.textContent ?? '').length
  const r = document.createRange()
  r.setStart(t, Math.min(from, len))
  r.setEnd(t, Math.min(to, len))
  // Safari keeps a selection inside a shadow root only when it's set with setBaseAndExtent (addRange is dropped, and
  // the field is left with focus but no caret)
  const s = document.getSelection()
  if (!s) return
  try {
    s.setBaseAndExtent(r.startContainer, r.startOffset, r.endContainer, r.endOffset)
  } catch {
    s.removeAllRanges()
    s.addRange(r)
  }
}

/** Makes el editable as plain text ('plaintext-only' where the browser has it). */
export function plainEditable(el: HTMLElement) {
  el.contentEditable = 'plaintext-only'
  if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'
}

/** Text on one line: line breaks (and the spaces around them) become a space. */
export const oneLine = (s: string) => s.replace(/\s*[\r\n]+\s*/g, ' ')

/** Tints what a parser understood in `text`: the mirror (under the typed text, same size) gets the text with a <mark>
 *  (class tag or date) around each part. */
export function paintMarks(mirror: Element, text: string, parser: TitleParser | null) {
  const marks = parser?.marks(text) ?? []
  const parts: Node[] = []
  let at = 0
  for (const m of marks) {
    if (m.from < at) continue
    parts.push(document.createTextNode(text.slice(at, m.from)))
    const mark = document.createElement('mark')
    mark.className = m.kind
    mark.textContent = text.slice(m.from, m.to)
    parts.push(mark)
    at = m.to
  }
  parts.push(document.createTextNode(text.slice(at)))
  mirror.replaceChildren(...parts)
}

export class Title extends Component {
  static override props = {
    value: { type: String, default: '' },
    editText: { type: String, default: '' },
    placeholder: { type: String, default: 'Untitled' },
    editable: { type: Boolean, reflect: true },
    state: { type: String, default: 'preview', reflect: true },
    select: { type: String, default: 'end' },
    parser: { type: Object, attribute: false },
    line: { type: Boolean, reflect: true },
    clickEdit: Boolean,
  }
  declare value: string
  declare editText: string
  declare placeholder: string
  declare editable: boolean
  declare state: EditState
  declare select: SelectAt
  declare line: boolean
  declare clickEdit: boolean
  declare parser: TitleParser | null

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
      .view,
      .edit,
      .mirror {
        display: block;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      :host([line]) .view {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ph {
        color: var(--mini-text-muted);
      }
      .box {
        position: relative;
        display: block;
        margin: -2px -5px;
        padding: 2px 5px;
        border-radius: 5px;
        background: var(--mini-edit-bg, var(--mini-surface));
        box-shadow: 0 0 0 1.5px var(--mini-edit-ring, var(--mini-accent));
      }
      .mirror {
        position: absolute;
        inset: 2px 5px;
        color: transparent;
        pointer-events: none;
      }
      .mirror mark {
        color: transparent;
        border-radius: 3px;
        background: var(--mini-mark-tag, var(--mini-accent-soft));
      }
      .mirror mark.date {
        background: var(--mini-mark-date, color-mix(in srgb, var(--mini-warn, #d97706) 24%, transparent));
      }
      /* The field: a block (an empty inline one has no line for Safari to put a caret on), and selectable even where
         the app's row isn't (Safari won't focus or place a caret in text under user-select: none; Chrome does). */
      .edit {
        position: relative;
        display: block;
        outline: none;
        min-height: 1lh;
        caret-color: currentColor;
        user-select: text;
        -webkit-user-select: text;
        cursor: text;
      }
      .edit:empty::before {
        content: attr(data-ph);
        color: var(--mini-text-muted);
      }
    `

  #editing = false
  #done = false
  #original = ''
  #point: number | null = null

  get #edit() {
    return this.shadowRoot?.querySelector<HTMLElement>('.edit') ?? null
  }

  /** The text being typed (one line). */
  get text(): string {
    return oneLine(this.#edit?.textContent ?? '')
  }

  override render() {
    const editing = this.#wantsEdit()
    return html`<span class="view" part="text" ?hidden=${editing} @click=${this.#click} @dblclick=${this.#dbl}
        >${this.value ? this.value : html`<span class="ph">${this.placeholder}</span>`}</span
      ><span class="box" ?hidden=${!editing}
        ><span class="mirror" aria-hidden="true"></span
        ><span
          class="edit"
          part="edit"
          role="textbox"
          aria-label=${this.placeholder}
          data-ph=${this.placeholder}
          spellcheck="false"
          @keydown=${this.#key}
          @input=${this.#input}
          @paste=${this.#paste}
          @blur=${this.#blur}
        ></span
      ></span>`
  }

  override updated() {
    const want = this.#wantsEdit()
    if (want && !this.#editing) this.#start()
    else if (!want && this.#editing) this.#stop()
  }

  #wantsEdit = () => this.editable && this.state === 'edit'

  #start() {
    const el = this.#edit
    if (!el) return
    this.#editing = true
    this.#done = false
    const text = oneLine(this.editText || this.value)
    this.#original = text
    el.textContent = text
    plainEditable(el)
    this.#paint()
    el.focus({ preventScroll: true })
    const len = text.length
    const at = this.select
    if (at === 'all') selectText(el, 0, len)
    else if (at === 'start') selectText(el, 0)
    else if (at === 'point' && this.#point !== null) selectText(el, this.#point)
    else selectText(el, len)
    this.#point = null
  }

  #stop() {
    const el = this.#edit
    this.#editing = false
    if (!el) return
    el.removeAttribute('contenteditable')
    if (this.shadowRoot?.activeElement === el) el.blur()
  }

  #click = (e: MouseEvent) => {
    if (this.clickEdit) this.#dbl(e)
  }

  #dbl = (e: MouseEvent) => {
    if (!this.editable) return
    this.#point = this.#pointAt(e)
    this.emit('edit', { part: 'title' })
  }

  /** The offset in the preview's text under the pointer, where the browser can tell. */
  #pointAt(e: MouseEvent): number | null {
    const view = this.shadowRoot?.querySelector('.view')
    const doc = document as Document & {
      caretPositionFromPoint?: (x: number, y: number, o?: unknown) => { offsetNode: Node; offset: number } | null
    }
    const p = doc.caretPositionFromPoint?.(e.clientX, e.clientY, { shadowRoots: [this.shadowRoot] })
    if (!view || !p || !view.contains(p.offsetNode)) return null
    return offsetIn(view, p.offsetNode, p.offset)
  }

  #parsed = (value: string) => (this.parser ? { parsed: this.parser.read(value) } : {})

  #commit(how: CommitHow) {
    this.#done = true
    const value = this.text
    this.emit('commit', { part: 'title', value, how, ...this.#parsed(value) })
  }

  #key = (e: KeyboardEvent) => {
    if (e.isComposing || e.keyCode === 229) return
    const mod = e.ctrlKey || e.metaKey || e.altKey
    const stop = () => {
      e.preventDefault()
      e.stopPropagation()
    }
    if (e.key === 'Enter') {
      if (mod) return
      stop()
      if (e.shiftKey) this.emit('note-open', { part: 'title', value: this.text, ...this.#parsed(this.text) })
      else this.#commit('enter')
    } else if (e.key === 'Escape') {
      stop()
      this.#done = true
      this.emit('cancel', { part: 'title', value: this.text, original: this.#original })
    } else if (e.key === 'Tab' && !mod) {
      stop()
      this.#commit(e.shiftKey ? 'shift-tab' : 'tab')
    } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.shiftKey && !mod) {
      const up = e.key === 'ArrowUp'
      if (!this.#atEdge(up)) return
      stop()
      this.emit('leave', { part: 'title', dir: up ? 'up' : 'down' })
    }
  }

  /** The caret is on the first line (up) or the last (down). Without layout (tests): at the start or the end. */
  #atEdge(up: boolean): boolean {
    const el = this.#edit
    const r = selectionIn(this.shadowRoot)
    if (!el || !r?.collapsed) return false
    const len = this.text.length
    const at = offsetIn(el, r.startContainer, r.startOffset)
    if (!len) return true
    const caret = r.getClientRects()[0] ?? r.getBoundingClientRect()
    const box = el.getBoundingClientRect()
    if (!caret?.height || !box.height) return up ? at === 0 : at === len
    const line = parseFloat(getComputedStyle(el).lineHeight) || caret.height
    return up ? caret.top - box.top < line * 0.75 : box.bottom - caret.bottom < line * 0.75
  }

  #input = (e?: Event) => {
    e?.stopPropagation() // the native input event would leave the shadow root too: only ours goes out
    const el = this.#edit
    if (!el) return
    const raw = el.textContent ?? ''
    if (/[\r\n]/.test(raw)) {
      // a line break got in (dropped text): keep it on one line, caret at the end
      el.textContent = oneLine(raw)
      selectText(el, el.textContent.length)
    }
    this.#done = false
    this.#paint()
    this.emit('input', { part: 'title', value: this.text })
  }

  #paste = (e: ClipboardEvent) => {
    e.preventDefault()
    const text = oneLine(e.clipboardData?.getData('text/plain') ?? '')
    if (!text) return
    if (!document.execCommand?.('insertText', false, text)) {
      const el = this.#edit
      const r = selectionIn(this.shadowRoot)
      if (!el || !r) return
      const a = offsetIn(el, r.startContainer, r.startOffset)
      const b = offsetIn(el, r.endContainer, r.endOffset)
      const t = this.text
      el.textContent = t.slice(0, a) + text + t.slice(b)
      selectText(el, a + text.length)
      this.#input()
    }
  }

  #blur = () => {
    if (this.#editing && !this.#done) this.#commit('blur')
  }

  /** Tints what the parser understood, in a copy of the text under the typed one. */
  #paint() {
    const mirror = this.shadowRoot?.querySelector('.mirror')
    if (mirror) paintMarks(mirror, this.text, this.parser)
  }
}

define('mini-title', Title)
