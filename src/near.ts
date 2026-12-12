// Finding the element a component points at by selector, nearest first (internal).

/** The first match for `selector` inside `from`'s parent, then its parent, and so on outwards. */
export function findNear(from: Element, selector: string): HTMLElement | null {
  for (let el = from.parentElement; el; el = el.parentElement) {
    const found = el.querySelector<HTMLElement>(selector)
    if (found) return found
  }
  return null
}
