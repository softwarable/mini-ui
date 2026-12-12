// Which element has focus, also inside components. document.activeElement stops at a component's shadow root (the
// <mini-…> element itself), so an app that checks it can't tell that someone is typing in a component's search box.

/** The element that really has focus, looking inside shadow roots; null when nothing has. */
export function focusedElement(): Element | null {
  let a = document.activeElement
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement
  return a
}

/** True while someone is typing in a text field, also one inside a component: keyboard shortcuts should stand down. */
export function isTyping(): boolean {
  const a = focusedElement()
  return (
    a instanceof HTMLInputElement ||
    a instanceof HTMLTextAreaElement ||
    (a as HTMLElement | null)?.isContentEditable === true
  )
}
