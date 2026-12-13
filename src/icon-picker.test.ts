import { BookOpen, Cake, CircleHelp, Dumbbell, Flag, Phone, Plane, Star } from 'lucide'
import { afterEach, describe, expect, it } from 'vitest'
import type { IconPicker } from './icon-picker'
import { iconSet } from './icons'
import './icon-picker'

const SET = iconSet(
  { star: Star, flag: Flag, 'circle-help': CircleHelp, cake: Cake, dumbbell: Dumbbell, phone: Phone, plane: Plane },
  {
    groups: [
      ['Mark', ['star', 'flag', 'no-such']],
      ['Status', ['circle-help']],
      ['Life', ['cake', 'dumbbell', 'phone', 'plane']],
    ],
    words: { dumbbell: 'Gym workout' },
    aliases: { 'circle-question-mark': 'circle-help' },
  },
)

const tick = () => new Promise((r) => setTimeout(r, 0))
async function picker(attrs: Record<string, string> = {}, icons: IconPicker['icons'] = SET) {
  const el = document.createElement('mini-icon-picker') as IconPicker
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  el.icons = icons
  document.body.appendChild(el)
  await tick()
  const root = el.shadowRoot as ShadowRoot
  const picks: (string | null)[] = []
  el.addEventListener('pick', (e) => picks.push((e as CustomEvent).detail.icon))
  return {
    el,
    root,
    picks,
    groups: () => [...root.querySelectorAll('.group')].map((g) => g.textContent),
    names: () => [...root.querySelectorAll('.icons button')].map((b) => b.getAttribute('title')),
  }
}
const type = async (root: ShadowRoot, text: string) => {
  const search = root.querySelector<HTMLInputElement>('.search') as HTMLInputElement
  search.value = text
  search.dispatchEvent(new Event('input'))
  await tick()
  return search
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-icon-picker>', () => {
  it('full: the set’s groups under their headings (an unknown name left out), with search and Remove', async () => {
    const { root, groups, names } = await picker()
    expect(groups()).toEqual(['Mark', 'Status', 'Life'])
    expect(names()).toEqual(['star', 'flag', 'circle help', 'cake', 'dumbbell', 'phone', 'plane'])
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
    const search = await type(root, 'cake')
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    search.dispatchEvent(enter)
    expect(picks).toEqual(['cake', null, 'cake'])
    expect(enter.defaultPrevented).toBe(true)
  })

  it('search finds by name, group or word, and says when nothing matches', async () => {
    const { root, names } = await picker()
    await type(root, 'gym')
    expect(names()).toEqual(['dumbbell'])
    await type(root, 'circle help')
    expect(names()).toEqual(['circle help'])
    await type(root, 'status')
    expect(names()).toEqual(['circle help'])
    await type(root, 'zzz')
    expect(root.querySelector('.none')?.textContent).toBe('No icons match.')
  })

  it('groups: only those groups', async () => {
    const { groups } = await picker({ groups: '["Status","Life"]' })
    expect(groups()).toEqual(['Status', 'Life'])
  })

  it('a plain map: its icons in one grid, no heading', async () => {
    const { root, names, picks } = await picker({}, { phone: Phone, plane: Plane, 'book-open': BookOpen })
    expect(names()).toEqual(['phone', 'plane', 'book open'])
    expect(root.querySelectorAll('.icons')).toHaveLength(1)
    expect(root.querySelector('.group')).toBeNull()
    root.querySelector<HTMLButtonElement>('button[title="book open"]')?.click()
    expect(picks).toEqual(['book-open'])
  })

  it('compact: one grid, no headings or search', async () => {
    const { root, names } = await picker({ compact: '', noremove: '', groups: '["Mark","Status"]' })
    expect(names()).toEqual(['star', 'flag', 'circle help'])
    expect(root.querySelectorAll('.icons')).toHaveLength(1)
    expect(root.querySelector('.group')).toBeNull()
    expect(root.querySelector('.head')).toBeNull()
  })

  it('no icons given: says so', async () => {
    const { root, names } = await picker({}, null)
    expect(names()).toEqual([])
    expect(root.querySelector('.none')?.textContent).toBe('No icons.')
  })
})
