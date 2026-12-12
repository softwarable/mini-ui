// <mini-menu> in a real browser: in the top layer at its anchor, so a box's overflow: hidden doesn't cut it.
import '../css/tokens.css'
import { afterEach, describe, expect, it } from 'vitest'
import type { Menu } from '../src/menu'
import '../src/menu'

const tick = () => new Promise((r) => setTimeout(r, 0))

const setup = async (boxStyle: string, menuAttrs = '') => {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="box" style="${boxStyle}">
      <button id="anchor">Options</button>
      <mini-menu ${menuAttrs}><button role="menuitem">Rename</button><button role="menuitem">Duplicate</button>
        <button role="menuitem">Move</button><button role="menuitem">Delete</button></mini-menu>
    </div>`,
  )
  const menu = document.querySelector('mini-menu') as Menu
  const anchor = document.getElementById('anchor') as HTMLButtonElement
  menu.open = true
  await tick()
  return { menu, anchor, box: document.querySelector('.box') as HTMLElement }
}

afterEach(() => document.body.replaceChildren())

describe('<mini-menu>', () => {
  it('opens in the top layer under its button, whole though its box cuts what overflows', async () => {
    const { menu, anchor, box } = await setup(
      'position: absolute; top: 20px; left: 20px; height: 40px; overflow: hidden',
    )
    expect(menu.matches(':popover-open')).toBe(true)
    const m = menu.getBoundingClientRect()
    expect(m.top).toBeGreaterThanOrEqual(anchor.getBoundingClientRect().bottom)
    expect(m.bottom).toBeGreaterThan(box.getBoundingClientRect().bottom) // reaches past the box…
    const last = menu.querySelector('button:last-child') as HTMLElement
    const r = last.getBoundingClientRect()
    expect(document.elementFromPoint(r.left + 5, r.top + r.height / 2)).toBe(last) // …and is drawn there
  })

  it('opens over its button when there’s no room under it', async () => {
    const { menu, anchor } = await setup('position: fixed; bottom: 4px; left: 20px')
    expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(anchor.getBoundingClientRect().top)
  })

  it('leaves the top layer when it closes', async () => {
    const { menu } = await setup('')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await tick()
    expect(menu.open).toBe(false)
    expect(menu.matches(':popover-open')).toBe(false)
  })

  it('with placement="none", stays in the page, where its CSS puts it', async () => {
    const { menu } = await setup('position: relative', 'placement="none"')
    expect(menu.hasAttribute('popover')).toBe(false)
    expect(getComputedStyle(menu).display).toBe('flex')
  })
})
