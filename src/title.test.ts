import { titleParser } from '../test/title-parser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Title } from './title'
import './title'

const tick = () => new Promise((r) => setTimeout(r, 0))
async function title(props: Partial<Title> = {}) {
  const el = document.createElement('mini-title') as Title
  Object.assign(el, props)
  document.body.appendChild(el)
  await tick()
  const root = el.shadowRoot as ShadowRoot
  const events: [string, Record<string, unknown>][] = []
  for (const t of ['edit', 'input', 'commit', 'cancel', 'note-open', 'leave'])
    el.addEventListener(t, (e) => events.push([t, (e as CustomEvent).detail]))
  const view = () => root.querySelector('.view') as HTMLElement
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
  return { el, root, events, view, edit, key, type }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-title>', () => {
  it('shows the value, or the placeholder when empty', async () => {
    const t = await title({ value: 'Kickoff' })
    expect(t.view().textContent).toBe('Kickoff')
    expect(t.view().hidden).toBe(false)
    t.el.value = ''
    await tick()
    expect(t.view().textContent).toBe('Untitled')
  })

  it('line: the preview on one line, cut (reflected for the styles)', async () => {
    const t = await title({ value: 'A long title', line: true })
    expect(t.el.hasAttribute('line')).toBe(true)
  })

  it('asks to edit on double-click only when editable', async () => {
    const t = await title({ value: 'Kickoff' })
    t.view().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    expect(t.events).toEqual([])
    t.el.editable = true
    await tick()
    t.view().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    expect(t.events).toEqual([['edit', { part: 'title' }]])
  })

  it('ignores state="edit" unless editable', async () => {
    const t = await title({ value: 'Kickoff', state: 'edit' })
    expect(t.view().hidden).toBe(false)
    expect(t.edit().isContentEditable).toBe(false)
  })

  it('edits the edit-text, focused, and commits on Enter with what it typed', async () => {
    const t = await title({ value: 'Kickoff', editText: 'Kickoff #team', editable: true, state: 'edit' })
    expect(t.view().hidden).toBe(true)
    expect(t.edit().textContent).toBe('Kickoff #team')
    expect(t.edit().getAttribute('contenteditable')).toMatch(/plaintext-only|true/)
    expect(t.root.activeElement).toBe(t.edit())
    t.type('Kickoff meeting')
    const e = t.key('Enter')
    expect(e.defaultPrevented).toBe(true)
    expect(t.events).toEqual([
      ['input', { part: 'title', value: 'Kickoff meeting' }],
      ['commit', { part: 'title', value: 'Kickoff meeting', how: 'enter' }],
    ])
  })

  // Safari drops a selection put inside a shadow root with addRange(): the field was focused with no caret
  describe('the caret, set with setBaseAndExtent (Safari keeps it in a shadow root)', () => {
    afterEach(() => {
      vi.restoreAllMocks()
    })
    const selection = () => Object.getPrototypeOf(document.getSelection()) as Selection

    it('an empty new title: at its start, inside the field', async () => {
      const set = vi.spyOn(selection(), 'setBaseAndExtent')
      const add = vi.spyOn(selection(), 'addRange')
      const t = await title({ value: '', editable: true, state: 'edit' })
      expect(set).toHaveBeenCalledTimes(1)
      const [a, ao, b, bo] = set.mock.calls[0] as [Node, number, Node, number]
      expect(a.parentNode).toBe(t.edit())
      expect([ao, b, bo]).toEqual([0, a, 0])
      expect(add).not.toHaveBeenCalled()
    })

    it('select="all": the whole text', async () => {
      const set = vi.spyOn(selection(), 'setBaseAndExtent')
      const t = await title({ value: 'Kickoff', editable: true, state: 'edit', select: 'all' })
      const [a, ao, b, bo] = set.mock.calls[0] as [Node, number, Node, number]
      expect(a.parentNode).toBe(t.edit())
      expect([ao, b, bo]).toEqual([0, a, 'Kickoff'.length])
    })

    it('where setBaseAndExtent throws: addRange, on the same place', async () => {
      vi.spyOn(selection(), 'setBaseAndExtent').mockImplementation(() => {
        throw new Error('not here')
      })
      const add = vi.spyOn(selection(), 'addRange')
      const t = await title({ value: 'Kickoff', editable: true, state: 'edit' })
      expect(add).toHaveBeenCalledTimes(1)
      const r = add.mock.calls[0][0] as Range
      expect(r.startContainer.parentNode).toBe(t.edit())
      expect([r.startOffset, r.collapsed]).toEqual(['Kickoff'.length, true])
    })
  })

  it('Tab and Shift+Tab commit too; blur commits once', async () => {
    const t = await title({ value: 'A', editable: true, state: 'edit' })
    t.key('Tab')
    t.key('Tab', { shiftKey: true })
    expect(t.events.map(([n, d]) => [n, d.how])).toEqual([
      ['commit', 'tab'],
      ['commit', 'shift-tab'],
    ])
    t.edit().dispatchEvent(new FocusEvent('blur'))
    expect(t.events).toHaveLength(2) // already committed
    t.type('AB')
    t.edit().dispatchEvent(new FocusEvent('blur'))
    expect(t.events.at(-1)).toEqual(['commit', { part: 'title', value: 'AB', how: 'blur' }])
  })

  it('Esc cancels with the text it started from; Shift+Enter asks for the note', async () => {
    const t = await title({ value: 'Old', editable: true, state: 'edit' })
    t.type('New')
    t.key('Enter', { shiftKey: true })
    t.key('Escape')
    expect(t.events.slice(1)).toEqual([
      ['note-open', { part: 'title', value: 'New' }],
      ['cancel', { part: 'title', value: 'New', original: 'Old' }],
    ])
  })

  it('leaves Enter with a modifier, and other keys, to the app', async () => {
    const t = await title({ value: 'A', editable: true, state: 'edit' })
    expect(t.key('Enter', { metaKey: true }).defaultPrevented).toBe(false)
    expect(t.key('Delete').defaultPrevented).toBe(false)
    expect(t.events).toEqual([])
  })

  it('does not commit on Enter while composing (IME)', async () => {
    const t = await title({ value: 'A', editable: true, state: 'edit' })
    t.key('Enter', { isComposing: true })
    expect(t.events).toEqual([])
  })

  it('sends leave at the start (up) and the end (down)', async () => {
    const t = await title({ value: 'Plan', editable: true, state: 'edit', select: 'start' })
    t.key('ArrowDown')
    t.key('ArrowUp')
    expect(t.events).toEqual([['leave', { part: 'title', dir: 'up' }]])
  })

  it('with a parser: tints what it understood and commits the parts', async () => {
    const parser = titleParser({ now: new Date('2026-11-20T12:00:00') })
    const t = await title({ value: 'Trip', editable: true, state: 'edit', parser })
    t.type('Trip #travel @dec 2')
    const marks = [...t.root.querySelectorAll('.mirror mark')].map((m) => [m.className, m.textContent])
    expect(marks).toEqual([
      ['tag', '#travel'],
      ['date', '@dec 2'],
    ])
    t.key('Enter')
    expect(t.events.at(-1)).toEqual([
      'commit',
      {
        part: 'title',
        value: 'Trip #travel @dec 2',
        how: 'enter',
        parsed: { title: 'Trip', tags: ['travel'], when: { start: '2026-12-02' } },
      },
    ])
  })

  it('keeps typed text on one line', async () => {
    const t = await title({ value: '', editable: true, state: 'edit' })
    t.type('two\nlines')
    expect(t.edit().textContent).toBe('two lines')
  })

  it('back in preview: no longer editable', async () => {
    const t = await title({ value: 'A', editable: true, state: 'edit' })
    t.el.state = 'preview'
    await tick()
    expect(t.view().hidden).toBe(false)
    expect(t.edit().hasAttribute('contenteditable')).toBe(false)
  })
  it('only its own input event leaves the shadow root', async () => {
    const t = await title({ value: 'A', editable: true, state: 'edit' })
    const seen: unknown[] = []
    document.body.addEventListener('input', (e) => seen.push((e as unknown as CustomEvent).detail))
    t.edit().textContent = 'AB'
    t.edit().dispatchEvent(new Event('input', { bubbles: true, composed: true }))
    expect(seen).toEqual([{ part: 'title', value: 'AB' }])
  })
})
