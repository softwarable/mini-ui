// <mini-add-row>: a row to add things by typing: a +, the text (it wraps), and the app's own controls at its start or
// end (slots "start" and "end": a list picker, say). Quiet until it's used: no box at rest, a light shade under the
// pointer, a filled field with the focus ring while typing. Enter adds and leaves the row ready for the next one; Esc
// empties it and leaves.
//
//   placeholder  shown when empty ("Add a task")
//   plus         where the + is: start (default: a mark before the text) or end (after it, a button that adds)
//   .parser      a TextParser (lib/text-parser.ts; the app's own): tints what it understood while typing, and `add` carries
//                parsed: parser.read(value)
//
// Events (they bubble, and leave the shadow root):
//   add { value, parsed? }   Enter (or Shift+Enter) with something typed; the field empties and keeps the focus
//   input { value }          each change
// Enter with Ctrl, ⌘ or Alt reaches the app. While composing (IME) Enter is part of typing. Paste is plain text, on
// one line. A click anywhere on the row but its slots puts the caret in the text; so does .focus().
//
// Looks: --mini-add-h (its least height, default --mini-control-h), --mini-add-hover (the shade under the pointer),
// --mini-edit-bg and --mini-edit-ring (the field while typing, as <mini-textedit>'s), --mini-mark-tag and --mini-mark-date. Parts:
// row, plus, edit.
import type { TextParser } from './lib/text-parser'
import { Plus } from './generated/lucide'
import { Component, css, define, html } from 'mini'
import { nodeIcon as icon } from './lib/svg'
import { base } from './styles'
import { oneLine, paintMarks, plainEditable, selectText, selectionIn, offsetIn } from './textedit'

export class AddRow extends Component {
  static override props = {
    placeholder: { type: String, default: 'Add a task' },
    plus: { type: String, default: 'start', reflect: true },
    parser: { type: Object, attribute: false },
  }
  declare placeholder: string
  declare plus: 'start' | 'end'
  declare parser: TextParser | null

  static override styles =
    base +
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .row {
        display: flex;
        align-items: center;
        min-height: var(--mini-add-h, var(--mini-control-h));
        border-radius: 8px;
        color: var(--mini-text-muted);
        cursor: text;
      }
      @media (hover: hover) {
        .row:hover {
          background: var(--mini-add-hover, color-mix(in srgb, var(--mini-text) 5%, transparent));
        }
      }
      .row:focus-within {
        background: var(--mini-edit-bg, var(--mini-surface));
        box-shadow: 0 0 0 1.5px var(--mini-edit-ring, var(--mini-accent));
      }
      .plus {
        display: grid;
        place-items: center;
        flex: none;
        align-self: stretch;
        width: 30px;
        padding: 0;
        border: 0;
        border-radius: 0 8px 8px 0;
        background: none;
        color: inherit;
        font: inherit;
      }
      .row:focus-within .plus {
        color: var(--mini-accent);
      }
      button.plus {
        cursor: pointer;
      }
      @media (hover: hover) {
        button.plus:hover {
          background: color-mix(in srgb, var(--mini-text) 7%, transparent);
        }
      }
      .field {
        --pl: 0px;
        position: relative;
        flex: 1;
        min-width: 0;
        padding: 6px 8px 6px var(--pl);
      }
      /* no + before the text: a margin of its own */
      :host([plus="end"]) .field {
        --pl: 10px;
      }
      .edit,
      .mirror {
        display: block;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .mirror {
        position: absolute;
        inset: 6px 8px 6px var(--pl);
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
      /* a block, selectable even where the app's page isn't (as <mini-textedit>'s field: Safari needs both for a caret) */
      .edit {
        position: relative;
        outline: none;
        min-height: 1lh;
        color: var(--mini-text);
        caret-color: currentColor;
        user-select: text;
        -webkit-user-select: text;
      }
      .edit:empty::before {
        content: attr(data-ph);
        color: var(--mini-text-muted);
      }
      /* a field's text on a touch screen: 16px, so iOS doesn't zoom in */
      @media (pointer: coarse) {
        .field {
          font-size: var(--mini-text-input, 16px);
        }
      }
      ::slotted([slot="start"]),
      ::slotted([slot="end"]) {
        flex: none;
        align-self: stretch;
      }
    `

  #ready = false

  get #edit() {
    return this.shadowRoot?.querySelector<HTMLElement>('.edit') ?? null
  }

  /** What's typed (one line). */
  get text(): string {
    return oneLine(this.#edit?.textContent ?? '')
  }

  override render() {
    const end = this.plus === 'end'
    return html`<div class="row" part="row" @click=${this.#click}>
      <slot name="start"></slot>
      ${end ? null : html`<span class="plus" part="plus" aria-hidden="true">${icon(Plus, 15)}</span>`}
      <span class="field"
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
        ></span
      ></span>
      ${
        end
          ? html`<button
              type="button"
              class="plus"
              part="plus"
              title="Add"
              aria-label="Add"
              tabindex="-1"
              @mousedown=${(e: MouseEvent) => e.preventDefault()}
              @click=${this.#plusClick}
            >
              ${icon(Plus, 16)}
            </button>`
          : null
      }
      <slot name="end"></slot>
    </div>`
  }

  override updated() {
    const el = this.#edit
    if (!el) return
    if (!this.#ready) {
      plainEditable(el)
      this.#ready = true
    }
    this.#paint() // the parser may have changed
  }

  /** The caret in the text, at its end. */
  override focus(options?: FocusOptions) {
    const el = this.#edit
    if (!el) return
    el.focus(options)
    selectText(el, this.text.length)
  }

  /** A click on the row (its +, around the text), not on its slots: the caret goes in the text. */
  #click = (e: MouseEvent) => {
    const path = e.composedPath()
    const el = this.#edit
    if (!el || path.includes(el)) return
    if (path.some((n) => n instanceof HTMLElement && (n.slot === 'start' || n.slot === 'end'))) return
    if (path.some((n) => n instanceof HTMLElement && n.matches('button.plus'))) return
    this.focus()
  }

  /** The + at the end: adds what's typed (the caret stays in the text), or puts the caret there. */
  #plusClick = () => {
    if (this.text.trim()) this.#add()
    this.focus()
  }

  #key = (e: KeyboardEvent) => {
    if (e.isComposing || e.keyCode === 229) return
    if (e.key === 'Enter') {
      e.preventDefault() // never a line break
      if (e.ctrlKey || e.metaKey || e.altKey) return
      e.stopPropagation()
      this.#add()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      this.#clear()
      this.#edit?.blur()
    }
  }

  #add() {
    const value = this.text.trim()
    if (!value) return
    this.emit('add', { value, ...(this.parser ? { parsed: this.parser.read(value) } : {}) })
    this.#clear()
  }

  #clear() {
    const el = this.#edit
    if (!el) return
    el.textContent = ''
    this.#paint()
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
    this.#paint()
    this.emit('input', { value: this.text })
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

  #paint() {
    const mirror = this.shadowRoot?.querySelector('.mirror')
    if (mirror) paintMarks(mirror, this.text, this.parser)
  }
}

define('mini-add-row', AddRow)
