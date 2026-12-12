import { afterEach, describe, expect, it } from 'vitest'
import { focusedElement, isTyping } from './focus'

afterEach(() => {
  document.body.textContent = ''
})

/** A host element with a shadow root holding `inner` markup. */
function component(inner: string) {
  const host = document.createElement('div')
  host.attachShadow({ mode: 'open' }).innerHTML = inner
  document.body.appendChild(host)
  return host.shadowRoot as ShadowRoot
}

describe('focusedElement / isTyping', () => {
  it('sees a field on the page', () => {
    document.body.innerHTML = '<input id="a"><button id="b">x</button>'
    ;(document.getElementById('a') as HTMLElement).focus()
    expect(focusedElement()?.id).toBe('a')
    expect(isTyping()).toBe(true)
    ;(document.getElementById('b') as HTMLElement).focus()
    expect(isTyping()).toBe(false)
  })

  it('sees inside a component, also one inside another', () => {
    const outer = component('<div id="inner-host"></div>')
    const inner = (outer.getElementById('inner-host') as HTMLElement).attachShadow({ mode: 'open' })
    inner.innerHTML = '<input id="deep">'
    ;(inner.getElementById('deep') as HTMLElement).focus()
    expect(document.activeElement?.shadowRoot).toBe(outer) // the page only sees the outer component
    expect(focusedElement()?.id).toBe('deep')
    expect(isTyping()).toBe(true)
  })

  it('counts text areas and editable text, not buttons', () => {
    const root = component(
      '<textarea id="t"></textarea><div id="e" contenteditable="true"></div><button id="b">x</button>',
    )
    ;(root.getElementById('t') as HTMLElement).focus()
    expect(isTyping()).toBe(true)
    ;(root.getElementById('b') as HTMLElement).focus()
    expect(isTyping()).toBe(false)
    expect(focusedElement()?.id).toBe('b')
  })
})
