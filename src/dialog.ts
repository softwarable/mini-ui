// <mini-dialog>: the in-page "are you sure?" dialog (window.confirm is blocked in some embeds and looks out of
// place). Ask with confirmDialog(); Enter confirms (the confirm button has focus), Esc or a click outside cancels.
// While it's open, focus stays on its two buttons (Tab moves between them) and Esc cancels wherever focus is.
import { Component, css, define, html, signal } from 'mini'
import { controls } from './kit'
import { fadeIn } from './styles'

export interface ConfirmOptions {
  title: string
  body?: string
  /** The confirm button's text (default "OK"). */
  confirmLabel?: string
  /** A red confirm button, for deleting or replacing work. */
  danger?: boolean
}

export const dialogRequest = signal<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null)

export const isDialogOpen = (): boolean => dialogRequest.peek() !== null

/** Resolves true if the person confirms. Asking again cancels the open question. */
export function confirmDialog(o: ConfirmOptions): Promise<boolean> {
  dialogRequest.peek()?.resolve(false)
  return new Promise((resolve) => {
    dialogRequest.value = { ...o, resolve }
  })
}

export function closeDialog(ok: boolean): void {
  const r = dialogRequest.peek()
  if (!r) return
  dialogRequest.value = null
  r.resolve(ok)
}

export class Dialog extends Component {
  static override styles = [
    controls,
    fadeIn,
    css`
      :host {
        display: contents;
      }
      #confirm {
        position: fixed;
        inset: 0;
        z-index: var(--mini-z-dialog);
        background: var(--mini-backdrop);
        display: grid;
        place-items: center;
        animation: mini-fade-in var(--mini-duration-fast) var(--mini-ease);
      }
      #confirm[hidden] {
        display: none;
      }
      .card {
        width: 340px;
        max-width: calc(100% - 32px);
        background: var(--mini-surface);
        border: 1px solid var(--mini-border);
        border-radius: 14px;
        box-shadow: var(--mini-shadow-pop);
        padding: 18px;
        font-size: var(--mini-text-sm); /* the same in every app, whatever its page text size */
        line-height: 1.4;
      }
      .title {
        font-weight: var(--mini-weight-semibold);
        font-size: var(--mini-text-md);
        overflow-wrap: anywhere;
      }
      .body {
        color: var(--mini-text-muted);
        margin-top: 4px;
      }
      .buttons {
        display: flex;
        flex-wrap: wrap; /* a long label: the buttons go one under the other */
        justify-content: flex-end;
        gap: 8px;
        margin-top: 16px;
      }
      .buttons .mini-btn {
        max-width: 100%;
        white-space: normal; /* and a very long one wraps inside its button */
        text-align: center;
      }
    `,
  ]
  #wasOpen = false

  override render() {
    const r = dialogRequest.value
    return html`<div
      id="confirm"
      ?hidden=${!r}
      role="dialog"
      aria-modal="true"
      aria-labelledby="title"
      @pointerdown=${(e: PointerEvent) => e.target === e.currentTarget && closeDialog(false)}
    >
      <div class="card">
        <div class="title" id="title">${r?.title}</div>
        ${r?.body ? html`<div class="body">${r.body}</div>` : null}
        <div class="buttons">
          <button type="button" id="no" class="mini-btn" @click=${() => closeDialog(false)}>Cancel</button
          ><button type="button" id="yes" class=${r?.danger ? 'mini-btn primary danger' : 'mini-btn primary'} @click=${() => closeDialog(true)}>
            ${r?.confirmLabel ?? 'OK'}
          </button>
        </div>
      </div>
    </div>`
  }

  /** Keys while a question is open, wherever focus is: Esc cancels, Tab stays on the two buttons. */
  #onKey = (e: KeyboardEvent) => {
    if (!dialogRequest.peek()) return
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      closeDialog(false)
    } else if (e.key === 'Tab') {
      const buttons = [...(this.shadowRoot?.querySelectorAll<HTMLElement>('.buttons button') ?? [])]
      const at = buttons.indexOf(this.shadowRoot?.activeElement as HTMLElement)
      const next = buttons[(at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]
      if (!next) return
      e.preventDefault()
      next.focus()
    }
  }

  override mounted() {
    document.addEventListener('keydown', this.#onKey, true)
    return () => document.removeEventListener('keydown', this.#onKey, true)
  }

  override updated() {
    const open = dialogRequest.peek() !== null
    if (open && !this.#wasOpen) this.shadowRoot?.querySelector<HTMLElement>('#yes')?.focus()
    this.#wasOpen = open
  }
}

define('mini-dialog', Dialog)
