import { afterEach, describe, expect, it } from 'vitest'
import './menu'
import type { Menu } from './menu'

const tick = () => new Promise((r) => setTimeout(r, 0))
async function setup(extra = '') {
  document.body.innerHTML = `<div id="out">outside</div>
    <div class="wrap"><button id="more">⋯</button>
    <mini-menu ${extra}>
      <button role="menuitem" id="a">A</button>
      <button role="menuitem" id="b" disabled>B</button>
      <button id="theme">Theme</button>
      <button role="menuitem" id="c">C</button>
    </mini-menu></div>`
  await tick()
  const menu = document.querySelector('mini-menu') as Menu
  const closes: string[] = []
  menu.addEventListener('close', (e) => closes.push((e as CustomEvent<{ reason: string }>).detail.reason))
  const $ = (id: string) => document.getElementById(id) as HTMLElement
  const key = (key: string, target: EventTarget = document.activeElement ?? document.body) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }))
  const open = async () => {
    menu.open = true
    await tick()
  }
  return { menu, closes, $, key, open }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-menu>', () => {
  it('opens and closes with `open`; the anchor (the element before it) follows in aria-expanded', async () => {
    const t = await setup()
    expect(t.menu.getAttribute('role')).toBe('menu')
    expect(t.menu.anchorElement()).toBe(t.$('more'))
    await t.open()
    expect(t.menu.hasAttribute('open')).toBe(true)
    expect(t.$('more').getAttribute('aria-expanded')).toBe('true')
    t.menu.open = false
    await tick()
    expect(t.$('more').getAttribute('aria-expanded')).toBe('false')
  })

  it('finds an anchor by selector, nearest first', async () => {
    const t = await setup('anchor="#more"')
    expect(t.menu.anchorElement()).toBe(t.$('more'))
  })

  it('closes on a press outside, not on the anchor or inside', async () => {
    const t = await setup()
    await t.open()
    for (const id of ['more', 'a'])
      t.$(id).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }))
    expect(t.menu.open).toBe(true)
    t.$('out').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }))
    expect(t.menu.open).toBe(false)
    expect(t.closes).toEqual(['outside'])
  })

  it('closes on Escape, before the page sees it, and focuses the anchor', async () => {
    const t = await setup()
    let pageSaw = false
    window.addEventListener('keydown', () => (pageSaw = true), { once: true })
    await t.open()
    t.$('a').focus()
    t.key('Escape')
    expect(t.menu.open).toBe(false)
    expect(document.activeElement).toBe(t.$('more'))
    expect(t.closes).toEqual(['escape'])
    expect(pageSaw).toBe(false)
  })

  it('moves with the arrow keys, Home and End, skipping disabled items and wrapping', async () => {
    const t = await setup()
    await t.open()
    t.$('more').focus()
    t.key('ArrowDown')
    expect(document.activeElement?.id).toBe('a')
    t.key('ArrowDown')
    expect(document.activeElement?.id).toBe('theme')
    t.key('End')
    expect(document.activeElement?.id).toBe('c')
    t.key('ArrowDown')
    expect(document.activeElement?.id).toBe('a')
    t.key('ArrowUp')
    expect(document.activeElement?.id).toBe('c')
    t.key('Home')
    expect(document.activeElement?.id).toBe('a')
  })

  it('closes when a menuitem is picked (focus back on the anchor), not for other buttons', async () => {
    const t = await setup()
    await t.open()
    t.$('theme').click()
    expect(t.menu.open).toBe(true)
    t.$('c').focus()
    t.$('c').click()
    expect(t.menu.open).toBe(false)
    expect(t.closes).toEqual(['pick'])
    expect(document.activeElement).toBe(t.$('more'))
  })

  it('closes when focus leaves it', async () => {
    const t = await setup()
    await t.open()
    t.$('a').focus()
    t.$('a').dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: t.$('out') }))
    expect(t.closes).toEqual(['blur'])
  })
})
