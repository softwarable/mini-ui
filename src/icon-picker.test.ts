import { afterEach, describe, expect, it } from 'vitest'
import { ICON_GROUPS } from './icons'
import './icon-picker'

const tick = () => new Promise((r) => setTimeout(r, 0))
async function picker(attrs: Record<string, string> = {}) {
  const el = document.createElement('mini-icon-picker')
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  document.body.appendChild(el)
  await tick()
  const root = el.shadowRoot as ShadowRoot
  const picks: (string | null)[] = []
  el.addEventListener('pick', (e) => picks.push((e as CustomEvent).detail.icon))
  return {
    el,
    root,
    picks,
    names: () => [...root.querySelectorAll('.icons button')].map((b) => b.getAttribute('title')),
  }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-icon-picker>', () => {
  it('full: every group under its heading, with search and Remove', async () => {
    const { root, names } = await picker()
    expect([...root.querySelectorAll('.group')].map((g) => g.textContent)).toEqual(ICON_GROUPS.map(([g]) => g))
    expect(names()).toHaveLength(ICON_GROUPS.flatMap(([, n]) => n).length)
    expect(root.querySelector('.search')).not.toBeNull()
    expect(root.querySelector('.remove')).not.toBeNull()
  })

  it('marks the icon now, found by an older name too', async () => {
    const { root } = await picker({ value: 'circle-question-mark' })
    expect(root.querySelector('button.on')?.getAttribute('title')).toBe('circle help')
  })

  it('picks, removes, and takes the first found on Enter', async () => {
    const { root, picks } = await picker()
    root.querySelector<HTMLButtonElement>('button[title="cake"]')?.click()
    root.querySelector<HTMLButtonElement>('.remove')?.click()
    const search = root.querySelector<HTMLInputElement>('.search') as HTMLInputElement
    search.value = 'cake'
    search.dispatchEvent(new Event('input'))
    await tick()
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    search.dispatchEvent(enter)
    expect(picks).toEqual(['cake', null, 'cake'])
    expect(enter.defaultPrevented).toBe(true)
  })

  it('search finds by name, group or word, and says when nothing matches', async () => {
    const { root, names } = await picker()
    const search = root.querySelector<HTMLInputElement>('.search') as HTMLInputElement
    search.value = 'gym'
    search.dispatchEvent(new Event('input'))
    await tick()
    expect(names()).toEqual(['dumbbell'])
    search.value = 'zzz'
    search.dispatchEvent(new Event('input'))
    await tick()
    expect(root.querySelector('.none')?.textContent).toBe('No icons match.')
  })

  it('groups: only those groups', async () => {
    const { root } = await picker({ groups: '["Status","Life"]' })
    expect([...root.querySelectorAll('.group')].map((g) => g.textContent)).toEqual(['Status', 'Life'])
  })

  it('compact with icons: exactly those, one grid, no headings or search', async () => {
    const { root, names } = await picker({
      compact: '',
      noremove: '',
      icons: '["phone","plane","no-such","book-open"]',
    })
    expect(names()).toEqual(['phone', 'plane', 'book open'])
    expect(root.querySelectorAll('.icons')).toHaveLength(1)
    expect(root.querySelector('.group')).toBeNull()
    expect(root.querySelector('.head')).toBeNull()
  })
})
