// <mini-toast>: a short message at the bottom of the screen, with an optional action ("Undo"). Show one with
// toast('Saved') or toast('Deleted 3 ideas', { action: 'Undo', onAction: undo }). Its colours: --mini-toast-bg and
// --mini-toast-color (default: the inverted surface, --mini-inverse and --mini-inverse-text); with a tone, a solid
// fill in it (--mini-ok and --mini-ok-text…) and an icon, so the meaning doesn't rest on colour alone.
import { Component, css, define, html, signal } from 'mini'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from './generated/lucide'
import { nodeIcon as icon } from './lib/svg'
import { base, fadeIn } from './styles'

/** A toast's meaning: the accent (information), ok (done), warn (careful), danger (failed). */
export type ToastTone = 'accent' | 'ok' | 'warn' | 'danger'

const TONE_ICON = { accent: Info, ok: CircleCheck, warn: TriangleAlert, danger: CircleAlert }

export interface ToastOptions {
  /** How long it shows: 2.6 s, or 5 s with an action; 0 keeps it until hideToast() or another toast. */
  ms?: number
  /** A button in the toast, e.g. "Undo"; pressing it hides the toast and calls onAction. */
  action?: string
  onAction?: () => void
  /** A solid fill in this colour, with its icon; without one, the neutral inverted toast. */
  tone?: ToastTone
}

/** The message being shown, or null. */
export const toastMessage = signal<{
  text: string
  id: number
  action?: string
  onAction?: () => void
  tone?: ToastTone
} | null>(null)
let timer: ReturnType<typeof setTimeout>
let n = 0

/** Show a message (a newer one replaces it). A number is the time in ms, as before options. */
export function toast(text: string, options: number | ToastOptions = {}): void {
  const o = typeof options === 'number' ? { ms: options } : options
  toastMessage.value = { text, id: ++n, action: o.action, onAction: o.onAction, tone: o.tone }
  clearTimeout(timer)
  const ms = o.ms ?? (o.action ? 5000 : 2600)
  if (ms !== 0) timer = setTimeout(hideToast, ms)
}

/** Hide the toast now. */
export function hideToast(): void {
  clearTimeout(timer)
  toastMessage.value = null
}

export class Toast extends Component {
  static override styles = [
    base,
    fadeIn,
    css`
      :host {
        display: contents;
      }
      #toast {
        position: fixed;
        left: 50%;
        bottom: calc(24px + env(safe-area-inset-bottom));
        transform: translateX(-50%);
        z-index: var(--mini-z-toast);
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: calc(100vw - 32px);
        background: var(--mini-toast-bg, var(--mini-inverse));
        color: var(--mini-toast-color, var(--mini-inverse-text));
        padding: 9px 14px;
        border-radius: 10px;
        font-size: var(--mini-text-sm);
        box-shadow: var(--mini-shadow-pop);
        animation: mini-fade-in var(--mini-duration) var(--mini-ease);
      }
      #toast[hidden] {
        display: none;
      }
      #toast.action {
        padding: 6px 6px 6px 14px;
      }
      #toast.action > span {
        margin-inline-end: 4px; /* 12px from the action */
      }
      #toast > svg {
        flex: none;
        margin-inline-start: -2px;
      }
      #toast.tone.accent {
        background: var(--mini-accent);
        color: var(--mini-accent-text);
      }
      #toast.tone.ok {
        background: var(--mini-ok);
        color: var(--mini-ok-text);
      }
      #toast.tone.warn {
        background: var(--mini-warn);
        color: var(--mini-warn-text);
      }
      #toast.tone.danger {
        background: var(--mini-danger);
        color: var(--mini-danger-text);
      }
      button {
        font: inherit;
        font-weight: var(--mini-weight-semibold);
        color: inherit;
        background: color-mix(in srgb, currentColor 14%, transparent);
        border: 0;
        border-radius: 7px;
        height: 26px;
        padding: 0 10px;
        cursor: pointer;
      }
      button:hover {
        background: color-mix(in srgb, currentColor 24%, transparent);
      }
      /* a finger: the action as tall as a small control (36px) */
      @media (pointer: coarse) {
        button {
          height: var(--mini-control-h-sm);
        }
      }
    `,
  ]

  override render() {
    const m = toastMessage.value
    const act = () => {
      const run = m?.onAction
      hideToast()
      run?.()
    }
    const cls = [m?.action && 'action', m?.tone && `tone ${m.tone}`].filter(Boolean).join(' ')
    return html`<div id="toast" class=${cls} role="status" ?hidden=${!m}>${m?.tone ? icon(TONE_ICON[m.tone], 16) : null}<span
        >${m?.text}</span
      >${m?.action ? html`<button type="button" @click=${act}>${m.action}</button>` : null}</div>`
  }
}

define('mini-toast', Toast)
