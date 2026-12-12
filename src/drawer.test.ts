import { afterEach, describe, expect, it } from 'vitest'
import './drawer'
import type { Drawer } from './drawer'

const tick = () => new Promise((r) => setTimeout(r, 0))
async function setup(attrs = '') {
  document.body.innerHTML = `<button id="toggle">Lists</button><div id="toast">Undo</div><div id="out">outside</div>
    <mini-drawer anchor="#toggle" ${attrs}><button id="inside">New</button><input id="name" /></mini-drawer>`
  await tick()
  const drawer = document.querySelector('mini-drawer') as Drawer
  const closes: string[] = []
  drawer.addEventListener('close', (e) => closes.push((e as CustomEvent<{ reason: string }>).detail.reason))
  const $ = (id: string) => document.getElementById(id) as HTMLElement
  const press = (id: string) => $(id).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }))
  const key = (k: string) =>
    (document.activeElement ?? document.body).dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true, cancelable: true }),
    )
  drawer.open = true
  await tick()
  return { drawer, closes, $, press, key }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-drawer>', () => {
  it("reflects `full` (full screen), for the app's styles", async () => {
    const t = await setup()
    expect(t.drawer.hasAttribute('full')).toBe(false)
    t.drawer.full = true
    await tick()
    expect(t.drawer.hasAttribute('full')).toBe(true)
  })

  it('opens and closes with `open`; the anchor follows in aria-expanded', async () => {
    const t = await setup()
    expect(t.drawer.hasAttribute('open')).toBe(true)
    expect(t.$('toggle').getAttribute('aria-expanded')).toBe('true')
    t.drawer.open = false
    await tick()
    expect(t.$('toggle').getAttribute('aria-expanded')).toBe('false')
  })

  it('leaves a toggle anchor (aria-pressed) to the app', async () => {
    document.body.innerHTML =
      '<button id="toggle" aria-pressed="true"></button><mini-drawer anchor="#toggle" open></mini-drawer>'
    await tick()
    expect(document.getElementById('toggle')?.hasAttribute('aria-expanded')).toBe(false)
  })

  it('stays open on presses outside and Escape, unless dismissable', async () => {
    const t = await setup()
    t.press('out')
    t.$('inside').focus()
    t.key('Escape')
    expect(t.drawer.open).toBe(true)
    expect(t.closes).toEqual([])
  })

  it('dismissable: a press outside closes it; not inside, on the anchor or on what `keep` names', async () => {
    const t = await setup('dismissable keep="#toast"')
    for (const id of ['inside', 'toggle', 'toast']) t.press(id)
    expect(t.drawer.open).toBe(true)
    t.press('out')
    expect(t.drawer.open).toBe(false)
    expect(t.closes).toEqual(['outside'])
  })

  it('dismissable: Escape closes it while focus is in it and nobody types; focus goes back to the anchor', async () => {
    const t = await setup('dismissable')
    t.$('name').focus()
    t.key('Escape')
    expect(t.drawer.open).toBe(true) // typing: the field's own Escape
    t.$('inside').focus()
    t.key('Escape')
    expect(t.drawer.open).toBe(false)
    expect(t.closes).toEqual(['escape'])
    expect(document.activeElement).toBe(t.$('toggle'))
  })

  it('closed by the app with focus inside: focus goes back to the anchor', async () => {
    const t = await setup()
    t.$('inside').focus()
    t.drawer.open = false
    await tick()
    expect(document.activeElement).toBe(t.$('toggle'))
  })
})
