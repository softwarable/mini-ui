// <mini-drawer>: a panel that slides in from the left edge, around the app's own content (its children, light DOM:
// a header, a list, a footer…, so the markup and styles stay the app's). The drawer brings the frame and the
// behaviour:
//
//   open          shows it (slides in; closed, it's hidden, so nothing in it can be tabbed to)
//   anchor        the button that opens it (a CSS selector, nearest first): focus goes back to it when the drawer
//                 closes with focus inside, and its aria-expanded follows `open` (unless it's a toggle, aria-pressed)
//   dismissable   a press outside it (not on the anchor, nor on anything matching `keep`) closes it, and so does
//                 Escape while focus is in it and nobody is typing. Without it the drawer stays until the app closes
//                 it (a list that stays open beside the main view)
//   keep          a selector for things outside the drawer that don't count as "outside": a toast's Undo, a dialog
//   full          full screen: as wide as the window allows (the same gap on the right as on the left), up to
//                 --mini-drawer-full-width (760px); still a floating card. The app decides when (a phone, an expand
//                 button) and what's behind it (the view, say, under a frosted layer)
//
// It sends `close` { reason: 'outside' | 'escape' } when it closes itself. The app places and sizes it with
// --mini-drawer-top (12px), --mini-drawer-width (320px) and --mini-drawer-gap (12px, from the left and the bottom), or with
// its own CSS on the element.
import { focusedElement, isTyping } from './lib/focus'
import { Component, css, define, html } from 'mini'
import { findNear } from './near'
import { base } from './styles'

export type DrawerCloseReason = 'outside' | 'escape'

// the motion tokens: none with reduced motion (tokens.css), so the drawer just appears and goes
const SLIDE =
  'transform var(--mini-duration-slow) var(--mini-ease-spring), opacity calc(var(--mini-duration-slow) * 0.66)'

export class Drawer extends Component {
  static override props = {
    open: { type: Boolean, reflect: true },
    anchor: { type: String, default: '' },
    dismissable: Boolean,
    keep: { type: String, default: '' },
    full: { type: Boolean, reflect: true },
  }
  declare open: boolean
  declare anchor: string
  declare dismissable: boolean
  declare keep: string
  declare full: boolean

  static override styles = [
    base,
    css`
      :host {
        position: fixed;
        z-index: var(--mini-z-drawer);
        top: var(--mini-drawer-top, 12px);
        left: calc(var(--mini-drawer-gap, 12px) + env(safe-area-inset-left));
        bottom: calc(var(--mini-drawer-gap, 12px) + env(safe-area-inset-bottom));
        width: min(var(--mini-drawer-width, 320px), calc(100vw - 2 * var(--mini-drawer-gap, 12px)));
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: var(--mini-surface);
        border: 1px solid var(--mini-border);
        border-radius: 14px;
        box-shadow: var(--mini-shadow-pop, var(--mini-shadow));
      }
      /* full screen: as wide as the window allows, the same gap on both sides, up to its full width */
      :host([full]) {
        width: min(
          var(--mini-drawer-full-width, 760px),
          calc(100vw - 2 * var(--mini-drawer-gap, 12px) - env(safe-area-inset-left) - env(safe-area-inset-right))
        );
      }
      /* closed: slid out and hidden */
      :host(:not([open])) {
        transform: translateX(calc(-100% - 2 * var(--mini-drawer-gap, 12px)));
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      /* it slides once it's on screen (not as the page opens with it open); hidden after the slide out */
      :host([ready]) {
        transition: ${SLIDE}, visibility 0s;
      }
      :host([ready]:not([open])) {
        transition: ${SLIDE}, visibility 0s var(--mini-duration-slow);
      }
    `,
  ]

  #wasOpen = false

  /** The button that opens the drawer, if it has one. */
  anchorElement(): HTMLElement | null {
    return this.anchor ? findNear(this, this.anchor) : null
  }

  #close(reason: DrawerCloseReason) {
    const focusInside = this.contains(focusedElement())
    this.open = false
    if (focusInside) this.anchorElement()?.focus()
    this.emit('close', { reason })
  }

  override mounted() {
    // two frames: the first style is drawn without a transition
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => this.setAttribute('ready', ''))
    })
    const onDown = (e: PointerEvent) => {
      if (!this.open || !this.dismissable) return
      const anchor = this.anchorElement()
      for (const el of e.composedPath()) {
        if (el === this || el === anchor) return
        if (this.keep && el instanceof Element && el.matches(this.keep)) return
      }
      this.#close('outside')
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !this.open || !this.dismissable) return
      if (!this.contains(focusedElement()) || isTyping()) return // a field in it handles its own Escape
      e.preventDefault()
      e.stopImmediatePropagation()
      this.#close('escape')
    }
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('keydown', onKey, true)
    return () => {
      cancelAnimationFrame(frame)
      this.removeAttribute('ready')
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('keydown', onKey, true)
    }
  }

  override render() {
    void this.open // so updated() runs when it opens or closes
    return html`<slot></slot>`
  }

  override updated() {
    if (this.open === this.#wasOpen) return
    this.#wasOpen = this.open
    const anchor = this.anchorElement()
    if (anchor && !anchor.hasAttribute('aria-pressed')) anchor.setAttribute('aria-expanded', String(this.open))
    // closed by the app (its own × or a toggle) with focus inside: back to the anchor rather than lost
    if (!this.open && this.contains(focusedElement())) anchor?.focus()
  }
}

define('mini-drawer', Drawer)
