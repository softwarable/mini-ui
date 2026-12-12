import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Editor } from './editor'
import { type Note, inlineText, oneLine } from './note'
import { command, newline, textEngine } from './note-engine'
import './note'

const tick = () => new Promise((r) => setTimeout(r, 0))
const settle = async () => {
  for (let i = 0; i < 5; i++) await tick() // the editor loads on first edit
}
async function note(props: Partial<Note> = {}) {
  const el = document.createElement('mini-note') as Note
  Object.assign(el, { editor: 'text', ...props }) // these tests are the text engine's; the rich one's are below
  document.body.appendChild(el)
  await settle()
  const root = el.shadowRoot as ShadowRoot
  const events: [string, Record<string, unknown>][] = []
  for (const t of ['edit', 'input', 'commit', 'cancel', 'leave', 'change'])
    el.addEventListener(t, (e) => events.push([t, (e as CustomEvent).detail]))
  const view = () => root.querySelector('.view') as HTMLElement
  const ta = () => root.querySelector('textarea') as HTMLTextAreaElement
  const key = (key: string, o: KeyboardEventInit = {}) => {
    const e = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...o })
    ta().dispatchEvent(e)
    return e
  }
  const type = (text: string, caret = text.length) => {
    ta().value = text
    ta().setSelectionRange(caret, caret)
    ta().dispatchEvent(new Event('input', { bubbles: true }))
  }
  return { el, root, events, view, ta, key, type }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-note> preview', () => {
  it('renders markdown, or plain lines', async () => {
    const n = await note({ value: '**Agenda**\n- owners' })
    expect(n.view().querySelector('strong')?.textContent).toBe('Agenda')
    expect(n.view().querySelector('li')?.textContent).toBe('owners')
    n.el.format = 'plain'
    await tick()
    expect([...n.view().querySelectorAll('.line')].map((l) => l.textContent)).toEqual(['**Agenda**', '- owners'])
  })

  it('line: one line, marks left out', async () => {
    const n = await note({ value: '# Plan\n- [ ] zoom\n\n1. drag', line: true })
    expect(n.view().textContent?.trim()).toBe('Plan · zoom · drag')
    expect(n.view().classList.contains('line')).toBe(true)
  })

  it('clamp: formatted as in full, cut after a few lines by its styles', async () => {
    const n = await note({ value: '**Agenda**\n- owners', clamp: true })
    expect(n.view().querySelector('strong')?.textContent).toBe('Agenda')
    expect(n.view().classList.contains('clamp')).toBe(true)
  })

  it('line, plain: lines kept as typed, joined', async () => {
    const n = await note({ value: 'First\n- then\n\n[ ] shots', format: 'plain', line: true })
    expect(n.view().textContent?.trim()).toBe('First · - then · [ ] shots')
  })

  it('ticks a task without editing: change with the new note', async () => {
    const n = await note({ value: 'Plan\n- [ ] zoom\n- [x] drag' })
    const boxes = n.view().querySelectorAll<HTMLElement>('.mdchk')
    boxes[0].click()
    boxes[1].click()
    expect(n.events).toEqual([
      ['change', { part: 'note', value: 'Plan\n- [x] zoom\n- [x] drag' }],
      ['change', { part: 'note', value: 'Plan\n- [ ] zoom\n- [ ] drag' }],
    ])
  })

  it('asks to edit on double-click when editable; shows the placeholder when empty and editable', async () => {
    const n = await note({ value: '' })
    expect(n.view().textContent?.trim()).toBe('')
    n.view().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    n.el.editable = true
    await tick()
    expect(n.view().textContent?.trim()).toBe('Add a note…')
    n.view().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    expect(n.events).toEqual([['edit', { part: 'note' }]])
  })
})

describe('<mini-note> editing', () => {
  it('loads the editor only when editing starts, focused, with the note', async () => {
    const n = await note({ value: 'Agenda', editable: true })
    expect(n.ta()).toBeNull()
    n.el.state = 'edit'
    await settle()
    expect(n.ta().value).toBe('Agenda')
    expect(n.root.activeElement).toBe(n.ta())
    expect(n.view().hidden).toBe(true)
    n.el.state = 'preview'
    await tick()
    expect(n.ta()).toBeNull()
  })

  it('Enter commits; Shift+Enter is a new line that carries a list on', async () => {
    const n = await note({ value: '', editable: true, state: 'edit' })
    n.type('- owners')
    expect(n.key('Enter', { shiftKey: true }).defaultPrevented).toBe(true)
    expect(n.ta().value).toBe('- owners\n- ')
    n.key('Enter')
    expect(n.events.map(([t]) => t)).toEqual(['input', 'input', 'commit'])
    expect(n.events.at(-1)).toEqual(['commit', { part: 'note', value: '- owners\n- ', how: 'enter' }])
  })

  it('enter="newline": Enter is a new line, ⌘Enter commits', async () => {
    const n = await note({ value: 'a', editable: true, state: 'edit', enter: 'newline' })
    n.key('Enter')
    expect(n.ta().value).toBe('a\n')
    n.key('Enter', { metaKey: true })
    expect(n.events.at(-1)?.[0]).toBe('commit')
  })

  it('Esc cancels with the note it started from; Backspace when empty and Up at the start leave', async () => {
    const n = await note({ value: 'x', editable: true, state: 'edit' })
    n.type('')
    n.key('Backspace')
    n.type('abc', 0)
    n.key('ArrowUp')
    n.key('Escape')
    expect(n.events.filter(([t]) => t !== 'input')).toEqual([
      ['leave', { part: 'note', dir: 'up' }],
      ['leave', { part: 'note', dir: 'up' }],
      ['cancel', { part: 'note', value: 'abc', original: 'x' }],
    ])
  })

  it('commits on leaving it, but not when focus stays in its toolbar', async () => {
    const n = await note({ value: 'x', editable: true, state: 'edit', toolbar: true })
    const tool = n.root.querySelector('.bar button') as HTMLButtonElement
    n.ta().dispatchEvent(new FocusEvent('blur', { relatedTarget: tool }))
    expect(n.events).toEqual([])
    n.ta().dispatchEvent(new FocusEvent('blur'))
    expect(n.events).toEqual([['commit', { part: 'note', value: 'x', how: 'blur' }]])
  })

  it('the toolbar runs its commands on the selection', async () => {
    const n = await note({ value: 'make this bold', editable: true, state: 'edit', toolbar: true })
    n.ta().setSelectionRange(10, 14)
    ;(n.root.querySelector('.bar button[aria-label^="Bold"]') as HTMLButtonElement).click()
    expect(n.ta().value).toBe('make this **bold**')
  })

  it('⌘B, ⌘I and ⌘K wrap the selection; plain notes have no toolbar and no list help', async () => {
    const n = await note({ value: 'word', editable: true, state: 'edit', toolbar: true })
    n.ta().setSelectionRange(0, 4)
    n.key('i', { metaKey: true })
    expect(n.ta().value).toBe('_word_')
    const p = await note({ value: '- a', format: 'plain', editable: true, state: 'edit', toolbar: true })
    expect((p.root.querySelector('.bar') as HTMLElement).hidden).toBe(true)
    expect(p.key('Enter', { shiftKey: true }).defaultPrevented).toBe(false)
  })

  it('takes another engine', async () => {
    const made: string[] = []
    const n = await note({
      value: 'x',
      editable: true,
      state: 'edit',
      engine: () => {
        const e = textEngine()
        made.push('mine')
        return e
      },
    })
    expect(made).toEqual(['mine'])
    expect(n.ta().value).toBe('x')
  })
})

describe('the text engine', () => {
  it('carries lists on, and ends them on an empty item', () => {
    expect(newline('- a', 3, 3).text).toBe('- a\n- ')
    expect(newline('  * a', 5, 5).text).toBe('  * a\n  * ')
    expect(newline('1. a', 4, 4).text).toBe('1. a\n2. ')
    expect(newline('3) a', 4, 4).text).toBe('3) a\n4) ')
    expect(newline('- [x] a', 7, 7).text).toBe('- [x] a\n- [ ] ')
    expect(newline('> a', 3, 3).text).toBe('> a\n> ')
    expect(newline('plain', 5, 5).text).toBe('plain\n')
    expect(newline('- a\n- ', 6, 6)).toEqual({ text: '- a\n', from: 4, to: 4 })
  })

  it('wraps and marks lines', () => {
    expect(command('bold', 'a b', 2, 3)).toEqual({ text: 'a **b**', from: 4, to: 5 })
    expect(command('italic', 'ab', 1, 1).text).toBe('a__b')
    expect(command('link', 'see docs', 4, 8)).toEqual({ text: 'see [docs](https://)', from: 11, to: 19 })
    expect(command('list', 'a\nb', 0, 3).text).toBe('- a\n- b')
    expect(command('list', '- a\n- b', 0, 7).text).toBe('a\nb')
    expect(command('task', '- a', 0, 0).text).toBe('- [ ] a')
  })
  it('only its own input event leaves the shadow root', async () => {
    const n = await note({ value: 'a', editable: true, state: 'edit' })
    const seen: unknown[] = []
    document.body.addEventListener('input', (e) => seen.push((e as unknown as CustomEvent).detail))
    n.ta().value = 'ab'
    n.ta().dispatchEvent(new Event('input', { bubbles: true, composed: true }))
    expect(seen).toEqual([{ part: 'note', value: 'ab' }])
  })
})

describe('<mini-note> loading its editor', () => {
  it('once an editor is loaded, editing starts at once: keys typed straight after land in it', async () => {
    const first = await note({ value: 'a', format: 'plain', editable: true, state: 'edit' })
    await vi.waitFor(() => expect(first.ta()).not.toBeNull()) // loads the text editor
    const n = await note({ value: 'b', format: 'plain', editable: true })
    n.el.state = 'edit'
    for (let i = 0; i < 10; i++) await Promise.resolve() // microtasks only: no task for a key to slip into
    expect(n.ta()).not.toBeNull()
    expect(n.el.shadowRoot?.activeElement).toBe(n.ta())
  })
})

describe('<mini-note> rich (the default for markdown)', () => {
  async function rich(props: Partial<Note> = {}) {
    const el = document.createElement('mini-note') as Note
    Object.assign(el, { value: 'Plan\n- [ ] zoom', editable: true, ...props })
    document.body.appendChild(el)
    const ed = () => el.shadowRoot?.querySelector('mini-editor') as Editor
    // the first edit imports the editor, which can take more than a few ticks under load
    const mounted = () =>
      vi.waitFor(() => expect(el.shadowRoot?.querySelector('.host :is(mini-editor, textarea)')).not.toBeNull())
    await settle()
    if (props.state === 'edit') await mounted()
    const events: [string, Record<string, unknown>][] = []
    for (const t of ['input', 'commit', 'cancel', 'leave'])
      el.addEventListener(t, (e) => events.push([t, (e as CustomEvent).detail]))
    const visual = () => ed()?.shadowRoot?.querySelector('.visual') as HTMLElement
    const key = (key: string, o: KeyboardEventInit = {}) => {
      const e = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...o })
      visual().dispatchEvent(e)
      return e
    }
    return { el, events, ed, visual, key, mounted }
  }

  it('edits with a flush markdown <mini-editor>, its toolbar floating above the node', async () => {
    const n = await rich()
    expect(n.ed()).toBeNull()
    n.el.state = 'edit'
    await n.mounted()
    const ed = n.ed()
    expect(ed).not.toBeNull()
    expect([ed.flush, ed.format, ed.tools, ed.toolbar, ed.anchor]).toEqual([
      true,
      'markdown',
      'notes',
      'top',
      'mini-node',
    ])
    expect(n.visual().querySelector('ul[data-checklist] input')).not.toBeNull()
    expect(n.el.shadowRoot?.querySelector('.host')?.classList.contains('rich')).toBe(true)
    expect(n.el.shadowRoot?.querySelector<HTMLElement>('.bar')?.hidden).toBe(true) // the editor's toolbar, not the note's
  })

  it('keeps the preview until the editor is mounted: no blank moment while it loads', async () => {
    const n = await rich()
    const view = () => n.el.shadowRoot?.querySelector<HTMLElement>('.view')
    n.el.state = 'edit'
    for (let i = 0; i < 50 && !n.ed(); i++) {
      expect(view()?.hidden).toBe(false)
      await new Promise<void>((r) => queueMicrotask(r))
    }
    await n.mounted()
    expect(view()?.hidden).toBe(true)
    expect(n.el.shadowRoot?.querySelector<HTMLElement>('.ed')?.hidden).toBe(false)
  })

  it('sends one input event, the note’s, with the markdown', async () => {
    const n = await rich({ state: 'edit' })
    ;(n.visual().querySelector('p') as HTMLElement).textContent = 'Plan B'
    n.visual().dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }))
    expect(n.events).toEqual([['input', { part: 'note', value: 'Plan B\n- [ ] zoom' }]])
  })

  it('Enter commits, Esc cancels, Backspace in an empty note leaves; the note’s keys come first', async () => {
    const n = await rich({ state: 'edit' })
    expect(n.key('Enter').defaultPrevented).toBe(true)
    n.key('Escape')
    n.visual().replaceChildren(Object.assign(document.createElement('p'), { innerHTML: '<br>' }))
    n.key('Backspace')
    expect(n.events.map(([t, d]) => [t, d.value ?? d.dir])).toEqual([
      ['commit', 'Plan\n- [ ] zoom'],
      ['cancel', 'Plan\n- [ ] zoom'],
      ['leave', 'up'],
    ])
  })

  it('Esc with the link dialog open closes the dialog, not the note', async () => {
    const n = await rich({ state: 'edit' })
    n.ed().run('link')
    await tick()
    expect(n.ed().dialogOpen).toBe(true)
    n.key('Escape')
    expect(n.events).toEqual([])
  })

  it('commits when focus leaves the editor, not when it moves into the editor’s toolbar', async () => {
    const n = await rich({ state: 'edit' })
    const tool = n.ed().shadowRoot?.querySelector('.bar .tool') as HTMLElement
    n.ed().dispatchEvent(new FocusEvent('focusout', { relatedTarget: tool, bubbles: true }))
    await tick()
    expect(n.events).toEqual([])
    n.visual().blur()
    n.ed().dispatchEvent(new FocusEvent('focusout', { relatedTarget: document.body, bubbles: true }))
    await tick()
    expect(n.events.map(([t, d]) => [t, d.how])).toEqual([['commit', 'blur']])
  })

  it('plain notes, and editor="text", keep the text box; toolbar places the rich one', async () => {
    const p = await rich({ format: 'plain', state: 'edit' })
    expect(p.ed()).toBeNull()
    expect(p.el.shadowRoot?.querySelector('textarea')).not.toBeNull()
    const t = await rich({ editor: 'text', state: 'edit' })
    expect(t.ed()).toBeNull()
    const d = await rich({ toolbar: 'docked', state: 'edit' })
    expect(d.ed().toolbar).toBe('docked')
  })
})

describe('a note as text', () => {
  it('inlineText: marks left out, links and pictures as their words; words with _ or * kept', () => {
    expect(inlineText('Minimum **kitchen** _reno_ ~~soon~~ `now`')).toBe('Minimum kitchen reno soon now')
    expect(inlineText('see [the plan](https://x.y) ![tiles](a.png)')).toBe('see the plan tiles')
    expect(inlineText('snake_case_name and 2 * 3 * 4')).toBe('snake_case_name and 2 * 3 * 4')
  })

  it('oneLine: lines joined, block and inline marks left out (markdown); plain as typed', () => {
    expect(oneLine('- [ ] **call** the plumber\n> soon')).toBe('call the plumber · soon')
    expect(oneLine('**as** typed', 'plain')).toBe('**as** typed')
  })
})
