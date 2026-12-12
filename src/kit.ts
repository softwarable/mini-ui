// The kit's CSS as text, for a component's shadow styles. Components draw inside a shadow root, which a page's
// stylesheet doesn't reach; the tokens (CSS variables) do, so the kit is added to a component and themed by them.
//   static override styles = [kit, css`…the component's own rules…`]       the whole kit (css/kit.css)
//   static override styles = [controls, css`…`]                            buttons and fields only (css/controls.css)
// With mini v0.5 or later, each distinct piece of CSS is one stylesheet, parsed once and shared by every component
// that lists it.

import { controlsCss, kitCss } from './generated/css'

/** The whole kit: layout, surfaces, controls, prose, utilities. */
export const kit: string = kitCss

/** The controls' slice of the kit: .mini-btn, .mini-tool, .mini-hit, .mini-field, the focus ring. */
export const controls: string = controlsCss

/** Clear a joined native date/time field, notifying its existing state/autosave handlers. */
export function clearDateField(event: Event): void {
  event.preventDefault()
  const button = event.currentTarget as HTMLElement | null
  const field = button
    ?.closest('.mini-input-group')
    ?.querySelector<HTMLInputElement>('input[type="date"], input[type="time"], input[type="datetime-local"]')
  if (!field || field.disabled || field.readOnly || !field.value) return
  // Safari (WebKit): `value = ''` empties the field but leaves it half-filled inside, so its form
  // won't submit (it jumps back to the field, saying nothing); clearing it as a date doesn't.
  try {
    field.valueAsDate = null
  } catch {
    // (a datetime-local field has no date value)
  }
  field.value = ''
  field.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
  field.dispatchEvent(new Event('change', { bubbles: true, composed: true }))
}

/** A popover menu (.menu) opens at its button, inside the screen: under it, or over it when there's
 * more room above (scrolling inside when it's taller than the room). Place it before it shows, so
 * it never appears elsewhere first, and again once it has its size:
 * `<div class="menu" popover @beforetoggle=${place} @toggle=${place}>` with
 * `place = (e: Event) => placeMenu(e, button)`. */
export function placeMenu(e: Event, button: Element | null | undefined, gap = 6) {
  if ((e as ToggleEvent).newState !== 'open' || !button) return
  placePopover(e.target as HTMLElement, button, gap)
}

/** Place a top-layer popup at its field; also usable after its content or viewport changes. */
export function placePopover(menu: HTMLElement, button: Element, gap = 6, fitContent = false) {
  const r = button.getBoundingClientRect()
  const viewport = window.visualViewport
  const top = viewport?.offsetTop ?? 0,
    left = viewport?.offsetLeft ?? 0
  const height = viewport?.height ?? innerHeight,
    width = viewport?.width ?? innerWidth
  const anchorTop = Math.max(top, Math.min(r.top, top + height))
  const anchorBottom = Math.max(top, Math.min(r.bottom, top + height))
  const above = anchorTop - top,
    below = top + height - anchorBottom
  const down = below >= above
  if (fitContent) {
    // A compact picker should use the whole visible viewport when neither side has enough room.
    menu.style.maxHeight = 'none'
    menu.style.overflow = 'visible'
    const popupHeight = menu.offsetHeight
    const preferred =
      popupHeight + gap <= below
        ? anchorBottom + gap
        : popupHeight + gap <= above
          ? anchorTop - popupHeight - gap
          : (anchorTop + anchorBottom - popupHeight) / 2
    menu.style.top = `${Math.max(top + 8, Math.min(preferred, top + height - popupHeight - 8))}px`
    menu.style.bottom = 'auto'
  } else {
    menu.style.top = down ? `${anchorBottom + gap}px` : 'auto'
    menu.style.bottom = down ? 'auto' : `${innerHeight - anchorTop + gap}px`
    menu.style.maxHeight = `${Math.max(0, (down ? below : above) - gap - 8)}px`
    menu.style.overflowY = 'auto'
  }
  const popupWidth = menu.offsetWidth || 220 // before it shows it has no size
  menu.style.left = `${Math.max(left + 8, Math.min(r.left, left + width - popupWidth - 8))}px`
}

/** Keys for a row of tabs (role="tablist", the kit's .mini-tabs): ← → move to the previous or next tab (wrapping; the
 *  other way round in right-to-left text), Home and End to the first and last. The tab it moves to takes the focus
 *  and is clicked, so the app's own click handler selects it: `<div class="mini-tabs" role="tablist"
 *  @keydown=${tabKeys}>`. Disabled tabs are skipped. */
export function tabKeys(e: KeyboardEvent): void {
  const list = e.currentTarget as HTMLElement | null
  const tab = (e.target as Element | null)?.closest<HTMLElement>('[role="tab"]')
  if (!list || !tab || e.altKey || e.ctrlKey || e.metaKey) return
  const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')].filter(
    (t) => !t.hasAttribute('disabled') && t.getAttribute('aria-disabled') !== 'true',
  )
  const at = tabs.indexOf(tab)
  if (at < 0) return
  const rtl = getComputedStyle(list).direction === 'rtl'
  const step = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0
  const to =
    step !== 0 ? (at + step + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1
  if (to < 0) return
  e.preventDefault()
  tabs[to].focus()
  tabs[to].click()
}
