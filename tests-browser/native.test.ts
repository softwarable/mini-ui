// The browser's own behaviour that the kit draws: <dialog>, popover, focus between tabs, <details> as an accordion.
import '../css/tokens.css'
import '../css/base.css'
import '../css/kit.css'
import { afterEach, describe, expect, it } from 'vitest'
import { placePopover, tabKeys } from '../src/kit'

const add = <T extends HTMLElement>(html: string): T => {
  const box = document.createElement('div')
  box.innerHTML = html
  document.body.append(box)
  return box.firstElementChild as T
}

afterEach(() => document.body.replaceChildren())

describe('dialog.mini-dialog', () => {
  it('opens modal over a dimmed page, and a form inside closes it with the button pressed', () => {
    const dialog = add<HTMLDialogElement>(`<dialog class="mini-dialog">
      <form method="dialog">
        <div class="mini-dialog-body">Sure?</div>
        <div class="mini-dialog-foot"><button class="mini-btn" value="no">No</button><button class="mini-btn primary" value="yes">Yes</button></div>
      </form></dialog>`)
    dialog.showModal()
    expect(dialog.open).toBe(true)
    expect(getComputedStyle(dialog).display).toBe('flex')
    expect(getComputedStyle(dialog, '::backdrop').backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    dialog.querySelector<HTMLButtonElement>('[value="yes"]')?.click()
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('yes')
  })

  it('is no wider than the window allows', () => {
    const dialog = add<HTMLDialogElement>(
      '<dialog class="mini-dialog lg"><div class="mini-dialog-body">Hi</div></dialog>',
    )
    dialog.showModal()
    expect(dialog.getBoundingClientRect().width).toBeLessThanOrEqual(window.innerWidth)
    dialog.close()
  })
})

describe('.mini-popover', () => {
  it('opens in the top layer and is placed at its button, inside the window', () => {
    const button = add<HTMLButtonElement>(
      '<button class="mini-btn" style="position: fixed; right: 4px; bottom: 4px">Open</button>',
    )
    const pop = add<HTMLElement>('<div class="mini-popover" popover style="width: 260px">Panel</div>')
    pop.showPopover()
    placePopover(pop, button)
    const r = pop.getBoundingClientRect()
    expect(pop.matches(':popover-open')).toBe(true)
    expect(r.left).toBeGreaterThanOrEqual(0)
    expect(r.right).toBeLessThanOrEqual(window.innerWidth)
    expect(r.bottom).toBeLessThanOrEqual(button.getBoundingClientRect().top) // above: no room under it
    pop.hidePopover()
  })
})

describe('.mini-tabs with tabKeys()', () => {
  it('moves the focus with the arrows and selects by clicking', () => {
    const list = add<HTMLElement>(`<div class="mini-tabs" role="tablist">
      <button role="tab" aria-selected="true">One</button><button role="tab" aria-selected="false" tabindex="-1">Two</button></div>`)
    const [one, two] = list.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    const clicked: string[] = []
    list.addEventListener('keydown', tabKeys)
    list.addEventListener('click', (e) => clicked.push((e.target as HTMLElement).textContent ?? ''))
    one.focus()
    one.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    expect(document.activeElement).toBe(two)
    expect(clicked).toEqual(['Two'])
    expect(getComputedStyle(one).borderBottomColor).not.toBe(getComputedStyle(two).borderBottomColor)
  })
})

describe('details.mini-details', () => {
  it('opens one at a time when they share a name', () => {
    const box = add<HTMLElement>(`<div>
      <details class="mini-details" name="faq" open><summary>A</summary>a</details>
      <details class="mini-details" name="faq"><summary>B</summary>b</details></div>`)
    const [a, b] = box.querySelectorAll('details')
    b.open = true
    expect([a.open, b.open]).toEqual([false, true])
  })
})
