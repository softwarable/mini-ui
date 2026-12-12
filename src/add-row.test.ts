import { titleParser } from '../test/title-parser'
import { afterEach, describe, expect, it } from 'vitest'
import type { AddRow } from './add-row'
import './add-row'

const tick = () => new Promise((r) => setTimeout(r, 0))
async function row(props: Partial<AddRow> = {}, end = '') {
  const el = document.createElement('mini-add-row') as AddRow
  Object.assign(el, props)
  el.innerHTML = end
  document.body.appendChild(el)
  await tick()
  const root = el.shadowRoot as ShadowRoot
  const events: [string, Record<string, unknown>][] = []
  for (const t of ['add', 'input']) el.addEventListener(t, (e) => events.push([t, (e as CustomEvent).detail]))
  const edit = () => root.querySelector('.edit') as HTMLElement
  const key = (key: string, o: KeyboardEventInit = {}) => {
    const e = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...o })
    edit().dispatchEvent(e)
    return e
  }
  const type = (text: string) => {
    edit().textContent = text
    edit().dispatchEvent(new Event('input', { bubbles: true }))
  }
  return { el, root, events, edit, key, type }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-add-row>', () => {
  it('an editable field with the placeholder, a + before it', async () => {
    const r = await row({ placeholder: 'Add to Work…' })
    expect(r.edit().getAttribute('contenteditable')).toMatch(/plaintext-only|true/)
    expect(r.edit().dataset.ph).toBe('Add to Work…')
    expect(r.edit().getAttribute('aria-label')).toBe('Add to Work…')
    expect(r.root.querySelector('.plus svg')).not.toBeNull()
  })

  it('Enter adds what was typed, trimmed, and empties the field', async () => {
    const r = await row()
    r.type('  Call Sam ')
    const e = r.key('Enter')
    expect(e.defaultPrevented).toBe(true)
    expect(r.events).toEqual([
      ['input', { value: '  Call Sam ' }],
      ['add', { value: 'Call Sam' }],
    ])
    expect(r.edit().textContent).toBe('')
  })

  it('Shift+Enter adds too; with ⌘, Ctrl or Alt Enter is the app’s (no line break either way)', async () => {
    const r = await row()
    r.type('A')
    r.key('Enter', { shiftKey: true })
    r.type('B')
    const e = r.key('Enter', { metaKey: true })
    expect(e.defaultPrevented).toBe(true)
    expect(r.events.filter(([n]) => n === 'add')).toEqual([['add', { value: 'A' }]])
    expect(r.edit().textContent).toBe('B')
  })

  it('nothing typed (or only spaces): Enter adds nothing', async () => {
    const r = await row()
    r.key('Enter')
    r.type('   ')
    r.key('Enter')
    expect(r.events.filter(([n]) => n === 'add')).toEqual([])
  })

  it('does not add on Enter while composing (IME)', async () => {
    const r = await row()
    r.type('か')
    r.key('Enter', { isComposing: true })
    expect(r.events.filter(([n]) => n === 'add')).toEqual([])
  })

  it('Esc empties the field and leaves it', async () => {
    const r = await row()
    r.el.focus()
    r.type('Never mind')
    r.key('Escape')
    expect(r.edit().textContent).toBe('')
    expect(r.root.activeElement).toBeNull()
    expect(r.events.filter(([n]) => n === 'add')).toEqual([])
  })

  it('with a parser: tints what it understood and adds the parts', async () => {
    const parser = titleParser({ now: new Date('2026-12-04T12:00:00') })
    const r = await row({ parser })
    r.type('Pick tiles #home @sat')
    const marks = [...r.root.querySelectorAll('.mirror mark')].map((m) => [m.className, m.textContent])
    expect(marks).toEqual([
      ['tag', '#home'],
      ['date', '@sat'],
    ])
    r.key('Enter')
    expect(r.events.at(-1)).toEqual([
      'add',
      {
        value: 'Pick tiles #home @sat',
        parsed: { title: 'Pick tiles', tags: ['home'], when: { start: '2026-12-05' } },
      },
    ])
    expect(r.root.querySelectorAll('.mirror mark')).toHaveLength(0)
  })

  it('keeps typed text on one line', async () => {
    const r = await row()
    r.type('two\nlines')
    expect(r.edit().textContent).toBe('two lines')
  })

  it('a click on the row puts the caret in the text; one on its end is the app’s', async () => {
    const r = await row({}, '<button slot="end">List</button>')
    ;(r.root.querySelector('.plus') as HTMLElement).click()
    expect(r.root.activeElement).toBe(r.edit())
    r.edit().blur()
    ;(r.el.querySelector('button') as HTMLElement).click()
    expect(r.root.activeElement).toBeNull()
  })

  it('plus="end": the + after the text is a button that adds; a click on the start slot is the app’s', async () => {
    const r = await row({ plus: 'end' }, '<button slot="start">List</button>')
    const plus = r.root.querySelector('button.plus') as HTMLButtonElement
    expect(r.root.querySelector('.field')?.nextElementSibling).toBe(plus)
    plus.click() // nothing typed: the caret goes in
    expect(r.root.activeElement).toBe(r.edit())
    expect(r.events).toEqual([])
    r.type('Call Sam')
    plus.click()
    expect(r.events.at(-1)).toEqual(['add', { value: 'Call Sam' }])
    expect(r.edit().textContent).toBe('')
    r.edit().blur()
    ;(r.el.querySelector('button') as HTMLElement).click()
    expect(r.root.activeElement).toBeNull()
  })

  it('only its own input event leaves the shadow root', async () => {
    const r = await row()
    const seen: unknown[] = []
    document.body.addEventListener('input', (e) => seen.push((e as unknown as CustomEvent).detail))
    r.edit().textContent = 'AB'
    r.edit().dispatchEvent(new Event('input', { bubbles: true, composed: true }))
    expect(seen).toEqual([{ value: 'AB' }])
  })
})
