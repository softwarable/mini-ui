import { afterEach, describe, expect, it } from 'vitest'
import './swatches'

const COLORS = [
  { key: 'red', color: 'rgb(220, 0, 0)', label: 'Red' },
  { key: 'blue', color: 'rgb(0, 0, 220)', label: 'Blue' },
]
const tick = () => new Promise((r) => setTimeout(r, 0))
async function swatches(props: Record<string, unknown> = {}) {
  const el = document.createElement('mini-swatches') as HTMLElement & Record<string, unknown>
  Object.assign(el, { colors: COLORS, ...props })
  document.body.appendChild(el)
  await tick()
  const root = el.shadowRoot as ShadowRoot
  const events: [string, unknown][] = []
  for (const t of ['pick', 'custom', 'none']) el.addEventListener(t, (e) => events.push([t, (e as CustomEvent).detail]))
  const kids = () => [...root.children].filter((c) => c.tagName !== 'STYLE')
  const marked = () => [...root.querySelectorAll('.on')].map((b) => b.getAttribute('aria-label'))
  const button = (label: string) =>
    root.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`) as HTMLButtonElement
  return { el, root, events, kids, marked, button }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-swatches>', () => {
  it("draws the app's colours and marks the value", async () => {
    const s = await swatches({ value: 'blue' })
    expect(s.kids().map((k) => k.getAttribute('aria-label'))).toEqual(['Red', 'Blue'])
    expect(s.button('Red').getAttribute('style')).toBe('--c:rgb(220, 0, 0)')
    expect(s.marked()).toEqual(['Blue'])
    expect(s.button('Blue').getAttribute('aria-pressed')).toBe('true')
    s.button('Red').click()
    expect(s.events).toEqual([['pick', { value: 'red' }]])
  })

  it('has an Automatic swatch first, marked by an empty value; mixed marks nothing', async () => {
    const s = await swatches({ auto: true })
    expect(s.kids()[0].getAttribute('aria-label')).toBe('Automatic')
    expect(s.marked()).toEqual(['Automatic'])
    s.button('Automatic').click()
    expect(s.events).toEqual([['pick', { value: null }]])
    s.el.mixed = true
    await tick()
    expect(s.marked()).toEqual([])
  })

  it('has a "none" swatch at the end, set apart, with its own mark', async () => {
    const s = await swatches({ value: 'red', none: 'No background', noneOn: true })
    expect(s.kids().map((k) => k.className.split(' ')[0])).toEqual(['sw', 'sw', 'sep', 'sw'])
    expect(s.marked()).toEqual(['Red', 'No background'])
    s.button('No background').click()
    expect(s.events).toEqual([['none', null]])
  })

  it('has a custom colour first, set apart, sending each change', async () => {
    const s = await swatches({ custom: '#336699' })
    expect(s.kids().map((k) => k.tagName)).toEqual(['LABEL', 'SPAN', 'BUTTON', 'BUTTON'])
    const input = s.root.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('#336699')
    input.value = '#112233'
    input.dispatchEvent(new Event('input'))
    expect(s.events).toEqual([['custom', { color: '#112233' }]])
  })

  it('lays the colours out in a grid with columns, the extras in a row above; arrow keys move', async () => {
    const colors = Array.from({ length: 6 }, (_, i) => ({ key: `c${i}`, color: '#888888', label: `C${i}` }))
    const s = await swatches({ colors, columns: 3, auto: true, none: 'None' })
    const grid = s.root.querySelector('.grid') as HTMLElement
    expect(grid.getAttribute('style')).toBe('--cols:3')
    expect(grid.querySelectorAll('.sw')).toHaveLength(6)
    expect([...(s.root.querySelector('.row')?.children ?? [])].map((b) => b.getAttribute('aria-label'))).toEqual([
      'Automatic',
      'None',
    ])
    expect(s.root.querySelector('.sep')).toBeNull()
    const key = (k: string) =>
      (s.root.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }))
    s.button('C1').focus()
    key('ArrowDown')
    expect(s.root.activeElement?.getAttribute('aria-label')).toBe('C4')
    key('ArrowLeft')
    expect(s.root.activeElement?.getAttribute('aria-label')).toBe('C3')
    key('ArrowDown') // no row below: stays
    expect(s.root.activeElement?.getAttribute('aria-label')).toBe('C3')
    key('ArrowUp')
    expect(s.root.activeElement?.getAttribute('aria-label')).toBe('C0')
  })
})
