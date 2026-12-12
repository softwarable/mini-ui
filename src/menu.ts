// <mini-menu>: a pop-up menu around the app's own items. The items are the element's children (light DOM), so the
// app's markup and styles stay its own; the menu brings the frame and the behaviour:
//
//   open      shows it (an attribute: <mini-menu open>, or .open=${…})
//   anchor    the button that opens it: a CSS selector, looked up from the menu's parent outwards (".lh-more" finds
//             the one in the same list); without it, the element just before the menu
//
// While it's open: a press outside it (and outside the anchor) closes it; Escape closes it and puts focus back on the
// anchor; ↓ ↑ Home End move between the items (from the anchor too), wrapping around; Tab away closes it. Opened from
// the keyboard, focus goes to the first item. Activating an item with role="menuitem" closes it (others, such as a
// theme switch or a colour row, leave it open). Each close sends `close` { reason: 'outside' | 'escape' | 'blur' |
// 'pick' }; the anchor's aria-expanded follows `open`.
import { focusedElement } from './lib/focus'
import { Component, css, define, html } from 'mini'
import { findNear } from './near'
import { base } from './styles'

const ITEMS = 'button, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], a[href], input'

export type MenuCloseReason = 'outside' | 'escape' | 'blur' | 'pick'

export class Menu extends Component {
  static override props = {
    open: { type: Boolean, reflect: true },
    anchor: { type: String, default: '' },
  }
  declare open: boolean
  declare anchor: string

  static override styles = [
    base,
    css`
      :host {
        display: flex;
        flex-direction: column;
        padding: 6px;
        z-index: var(--mini-z-menu); /* when the app positions it */
        background: var(--mini-menu-bg, var(--mini-surface));
        border: 1px solid var(--mini-border);
        border-radius: var(--mini-menu-radius, 10px); /* the kit's .mini-menu */
        box-shadow: var(--mini-menu-shadow, var(--mini-shadow-pop));
      }
      /* closed: gone, whatever the app's own CSS says about display */
      :host(:not([open])) {
        display: none !important;
      }
      :host([open]) {
        animation: mini-menu-in var(--mini-duration) var(--mini-ease);
      }
      @keyframes mini-menu-in {
        from {
          opacity: 0;
          transform: translateY(-4px);
        }
      }
    `,
  ]

  #wasOpen = false

  /** The button that opens the menu. */
  anchorElement(): HTMLElement | null {
    return this.anchor ? findNear(this, this.anchor) : (this.previousElementSibling as HTMLElement | null)
  }

  /** The items that take focus, in order. */
  #items(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>(ITEMS)].filter(
      (el) => !(el as HTMLButtonElement).disabled && el.tabIndex >= 0 && (el.checkVisibility?.() ?? true),
    )
  }

  #close(reason: MenuCloseReason) {
    const anchor = this.anchorElement()
    const focusInside = this.contains(focusedElement())
    this.open = false
    // back to the anchor after Escape, or when the item picked kept focus (it didn't open something of its own)
    if (anchor && (reason === 'escape' || (reason === 'pick' && focusInside))) anchor.focus()
    this.emit('close', { reason })
  }

  override mounted() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'menu')
    const onDown = (e: PointerEvent) => {
      if (!this.open) return
      const path = e.composedPath()
      const anchor = this.anchorElement()
      if (path.includes(this) || (anchor && path.includes(anchor))) return
      this.#close('outside')
    }
    const onKey = (e: KeyboardEvent) => {
      if (!this.open) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopImmediatePropagation()
        this.#close('escape')
        return
      }
      const path = e.composedPath()
      const anchor = this.anchorElement()
      const inMenu = path.includes(this)
      if (!inMenu && !(anchor && path.includes(anchor))) return
      const items = this.#items()
      if (!items.length) return
      const i = inMenu ? items.indexOf(focusedElement() as HTMLElement) : -1
      let next: HTMLElement | undefined
      if (e.key === 'ArrowDown') next = items[i < 0 ? 0 : (i + 1) % items.length]
      else if (e.key === 'ArrowUp') next = items[i < 0 ? items.length - 1 : (i - 1 + items.length) % items.length]
      else if (inMenu && e.key === 'Home') next = items[0]
      else if (inMenu && e.key === 'End') next = items[items.length - 1]
      if (!next) return
      e.preventDefault()
      e.stopImmediatePropagation() // the app's own arrow keys (moving a selection) wait
      next.focus()
    }
    const onFocusOut = (e: FocusEvent) => {
      const to = e.relatedTarget as Node | null
      if (!this.open || !to || this.contains(to) || this.anchorElement()?.contains(to)) return
      this.#close('blur')
    }
    const onClick = (e: MouseEvent) => {
      if (this.open && (e.target as Element).closest?.('[role^="menuitem"]')) this.#close('pick')
    }
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('keydown', onKey, true)
    this.addEventListener('focusout', onFocusOut)
    this.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('keydown', onKey, true)
      this.removeEventListener('focusout', onFocusOut)
      this.removeEventListener('click', onClick)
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
    anchor?.setAttribute('aria-expanded', String(this.open))
    // opened from the keyboard (the anchor shows a focus ring): start at the first item
    if (this.open && anchor?.matches(':focus-visible')) this.#items()[0]?.focus()
  }
}

define('mini-menu', Menu)
