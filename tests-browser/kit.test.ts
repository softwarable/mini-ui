// The kit's layout as drawn: a label's words on one line over its field, tabs that are links, text only a screen
// reader reads, and the confirm dialog with a long label.
import '../css/tokens.css'
import '../css/kit.css'
import { afterEach, describe, expect, it } from 'vitest'
import { closeDialog, confirmDialog } from '../src/dialog'
import '../src/dialog'

const tick = () => new Promise((r) => setTimeout(r, 0))
const add = <T extends HTMLElement>(html: string): T => {
  const box = document.createElement('div')
  box.innerHTML = html
  document.body.append(box)
  return box.firstElementChild as T
}
/** The accent as the browser draws a colour. */
const accent = () => {
  const probe = add<HTMLElement>('<span style="color: var(--mini-accent)"></span>')
  const c = getComputedStyle(probe).color
  probe.remove()
  return c
}

afterEach(() => {
  closeDialog(false)
  document.body.replaceChildren()
})

describe('label.mini-label', () => {
  it('keeps its words on one line, a note in a span too, and puts the field under them', () => {
    const label = add<HTMLLabelElement>(
      '<label class="mini-label" style="width: 320px">Email <span>(optional)</span><input class="mini-field"><span class="mini-hint">We never share it.</span></label>',
    )
    const words = document.createRange()
    words.selectNodeContents(label.firstChild as Text)
    const [note, hint] = label.querySelectorAll('span')
    const field = label.querySelector('input') as HTMLInputElement
    expect(Math.abs(note.getBoundingClientRect().top - words.getBoundingClientRect().top)).toBeLessThan(3)
    expect(field.getBoundingClientRect().top).toBeGreaterThan(note.getBoundingClientRect().bottom)
    expect(hint.getBoundingClientRect().top).toBeGreaterThan(field.getBoundingClientRect().bottom)
  })
})

describe('.mini-tabs of links', () => {
  it('draws the page on show as the selected tab, and no link underlined', () => {
    const nav = add<HTMLElement>(
      '<nav class="mini-tabs" aria-label="Project"><a href="#a" aria-current="page">Overview</a><a href="#b">Logs</a></nav>',
    )
    const [on, off] = nav.querySelectorAll('a')
    expect(getComputedStyle(on).borderBottomColor).toBe(accent())
    expect(getComputedStyle(off).borderBottomColor).not.toBe(accent())
    expect(getComputedStyle(off).textDecorationLine).toBe('none')
  })
})

describe('.mini-visually-hidden', () => {
  it('keeps text for a screen reader out of sight, and shows a focusable one when it takes the focus', () => {
    const hidden = add<HTMLElement>('<span class="mini-visually-hidden">Opens in a new tab</span>')
    expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1)
    expect(hidden.textContent).toBe('Opens in a new tab')
    const skip = add<HTMLAnchorElement>('<a class="mini-visually-hidden-focusable" href="#main">Skip to content</a>')
    expect(skip.getBoundingClientRect().width).toBeLessThanOrEqual(1)
    skip.focus()
    expect(skip.getBoundingClientRect().width).toBeGreaterThan(20)
  })
})

describe('confirmDialog', () => {
  it('keeps a long label inside the card: the buttons wrap, and the label inside its button', async () => {
    const el = add<HTMLElement>('<mini-dialog></mini-dialog>')
    void confirmDialog({
      title: 'Remove this person?',
      confirmLabel: 'Remove them from the project and every one of its environments, now and for good',
    })
    await tick()
    const card = el.shadowRoot?.querySelector('.card') as HTMLElement
    const c = card.getBoundingClientRect()
    for (const b of el.shadowRoot?.querySelectorAll('.buttons button') ?? []) {
      const r = b.getBoundingClientRect()
      expect(r.left).toBeGreaterThanOrEqual(c.left)
      expect(r.right).toBeLessThanOrEqual(c.right)
    }
  })
})
