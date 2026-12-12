import { afterEach, describe, expect, it } from 'vitest'
import { type RichEditor, rangeIn } from './rich-editor'
import './html-editor'

const tick = () => new Promise((r) => setTimeout(r, 0))
async function editor(props: Partial<RichEditor> = {}) {
  const el = document.createElement('mini-html-editor') as RichEditor
  Object.assign(el, props)
  document.body.appendChild(el)
  await tick()
  await tick()
  const root = el.shadowRoot as ShadowRoot
  const events: [string, Record<string, unknown>][] = []
  for (const t of ['input', 'commit']) el.addEventListener(t, (e) => events.push([t, (e as CustomEvent).detail]))
  const visual = () => root.querySelector('.visual') as HTMLElement
  const tools = () => [...root.querySelectorAll<HTMLButtonElement>('.bar .tool')].map((b) => b.dataset.cmd)
  const typed = () => visual().dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }))
  return { el, root, events, visual, tools, typed }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-html-editor> (rich-editor.ts)', () => {
  it("loads HTML, cleaned, and sends what's typed as HTML", async () => {
    const e = await editor({ value: '<p>Hi <b>there</b><script>x()</script></p>' })
    expect(e.visual().innerHTML).toBe('<p>Hi <strong>there</strong></p>')
    e.visual().querySelector('p')?.append(' again')
    e.typed()
    expect(e.events).toEqual([['input', { value: '<p>Hi <strong>there</strong> again</p>' }]])
  })

  it('loads and sends markdown, as notes are stored; a ticked box is a change', async () => {
    const e = await editor({ format: 'markdown', value: 'Tower Defense game\n- [ ] gameplay' })
    expect(e.visual().querySelector('ul[data-checklist] input')).not.toBeNull()
    const box = e.visual().querySelector('input') as HTMLInputElement
    box.checked = true
    box.dispatchEvent(new Event('change', { bubbles: true }))
    expect(e.events).toEqual([['input', { value: 'Tower Defense game\n- [x] gameplay' }]])
    expect(e.el.text).toBe('Tower Defense game\n- [x] gameplay')
  })

  it("doesn't reload what it sent; a new value reloads", async () => {
    const e = await editor({ value: '<p>a</p>' })
    const p = e.visual().querySelector('p') as HTMLElement
    p.textContent = 'ab'
    e.typed()
    e.el.value = '<p>ab</p>' // the app passing back what it got
    await tick()
    expect(e.visual().querySelector('p')).toBe(p)
    e.el.value = '<p>new</p>'
    await tick()
    expect(e.visual().textContent).toBe('new')
  })

  it("the notes tools come in their order; full has more; markdown leaves out what it can't keep", async () => {
    const e = await editor()
    expect(e.tools()).toEqual([
      'bold',
      'italic',
      'strike',
      'code',
      'link',
      'image',
      'bullet',
      'number',
      'check',
      'quote',
    ])
    e.el.tools = 'full'
    await tick()
    expect(e.tools()).toContain('underline')
    expect(e.tools()).toContain('center')
    e.el.format = 'markdown'
    await tick()
    expect(e.tools()).not.toContain('underline')
    expect(e.tools()).not.toContain('center')
    expect(e.tools()).toContain('h1')
  })

  it('omit: commands left out of the toolbar', async () => {
    const e = await editor({ tools: 'notes', format: 'markdown' })
    expect(e.tools()).toContain('check')
    e.el.omit = 'check  quote'
    await tick()
    expect(e.tools()).not.toContain('check')
    expect(e.tools()).not.toContain('quote')
    expect(e.tools()).toContain('bullet')
  })

  it('toolbar: docked in the frame, floating (a popover) above or below, or none', async () => {
    const e = await editor({ toolbar: 'docked' })
    expect(e.root.querySelector('.frame .bar.docked')).not.toBeNull()
    e.el.toolbar = 'top'
    await tick()
    const float = e.root.querySelector('.bar.float') as HTMLElement
    expect(float.getAttribute('popover')).toBe('manual')
    expect(float.classList.contains('top')).toBe(true)
    expect(e.root.querySelector('.bar.docked')).toBeNull()
    e.el.toolbar = 'none'
    await tick()
    expect(e.root.querySelector('.bar')).toBeNull()
  })

  it('keeps what was typed when it re-renders for other reasons (the toolbar, a mode switch)', async () => {
    const e = await editor({ value: '<p>a</p>', tools: 'notes' })
    ;(e.visual().querySelector('p') as HTMLElement).textContent = 'typed'
    e.typed()
    e.el.tools = 'full' // re-renders; the app hasn't passed the new value back
    await tick()
    expect(e.visual().textContent).toBe('typed')
  })

  it('flush: no footer even with count; count shows words', async () => {
    const e = await editor({ value: '<p>two words</p><ul><li>one</li><li>more</li></ul>', count: true })
    expect(e.root.querySelector('.foot')?.textContent).toBe('4 words · 18 characters')
    e.el.flush = true
    await tick()
    expect(e.root.querySelector('.foot')).toBeNull()
  })

  it('source: edit the HTML (or markdown) itself, and back', async () => {
    const e = await editor({ format: 'markdown', value: '**a**', source: true })
    const toggle = () => (e.root.querySelector('.head button') as HTMLButtonElement).click()
    toggle()
    await tick()
    const code = e.root.querySelector('.code') as HTMLTextAreaElement
    expect(code.hidden).toBe(false)
    expect(code.value).toBe('**a**')
    code.value = '**a** and _b_'
    toggle()
    await tick()
    expect(e.visual().innerHTML).toBe('<p><strong>a</strong> and <em>b</em></p>')
    expect(e.events).toEqual([['input', { value: '**a** and _b_' }]])
  })

  it('keeps checkboxes right: one per checklist item, none elsewhere', async () => {
    const e = await editor({ value: '<ul data-checklist><li>a</li></ul><p>x</p>' })
    expect(e.visual().querySelectorAll('li > input').length).toBe(1)
    e.visual()
      .querySelector('p')
      ?.append(Object.assign(document.createElement('input'), { type: 'checkbox' }))
    e.typed()
    expect(e.visual().querySelectorAll('input').length).toBe(1)
  })

  it('lifts a list the browser put inside a paragraph out of it', async () => {
    const e = await editor({ format: 'markdown', value: 'a' })
    e.visual().innerHTML = '<p>a</p><p><ul><li><b>point</b></li></ul></p>'
    // the parser can't build that nesting: put it together by hand, as the browser does
    const p = document.createElement('p')
    const ul = document.createElement('ul')
    ul.innerHTML = '<li><b>point</b></li>'
    p.append(ul)
    e.visual().replaceChildren(Object.assign(document.createElement('p'), { textContent: 'a' }), p)
    e.typed()
    expect(e.visual().innerHTML).toBe('<p>a</p><ul><li><b>point</b></li></ul>')
    expect(e.events.at(-1)).toEqual(['input', { value: 'a\n- **point**' }])
  })

  it('only its own input event leaves the shadow root', async () => {
    const e = await editor({ value: '<p>a</p>' })
    const seen: unknown[] = []
    document.body.addEventListener('input', (ev) => seen.push((ev as unknown as CustomEvent).detail))
    ;(e.visual().querySelector('p') as HTMLElement).textContent = 'b'
    e.typed()
    expect(seen).toEqual([{ value: '<p>b</p>' }])
  })
})

describe('the selection, each browser’s way', () => {
  const setup = async () => {
    const e = await editor({ value: '<p>hello world</p>' })
    const text = e.visual().querySelector('p')?.firstChild as Text
    // a StaticRange as a browser hands it over (happy-dom has no constructor for it)
    const inRoot = { startContainer: text, startOffset: 0, endContainer: text, endOffset: 5, collapsed: false }
    return { ...e, text, inRoot }
  }
  const sel = () => document.getSelection() as Selection & { getComposedRanges?: unknown }

  it('Safari 17: getComposedRanges(root), which throws on the newer form', async () => {
    const { root, text, inRoot } = await setup()
    const old = sel().getComposedRanges
    sel().getComposedRanges = (arg: unknown) => {
      if (!(arg instanceof ShadowRoot)) throw new TypeError('Argument 1 is not a ShadowRoot')
      return [inRoot]
    }
    try {
      const r = rangeIn(root)
      expect(r?.startContainer).toBe(text)
      expect(r?.toString()).toBe('hello')
    } finally {
      sel().getComposedRanges = old
    }
  })

  it('the newer form: getComposedRanges({ shadowRoots })', async () => {
    const { root, inRoot } = await setup()
    const old = sel().getComposedRanges
    sel().getComposedRanges = (o: { shadowRoots?: ShadowRoot[] }) => (o?.shadowRoots?.[0] === root ? [inRoot] : [])
    try {
      expect(rangeIn(root)?.toString()).toBe('hello')
    } finally {
      sel().getComposedRanges = old
    }
  })

  it('Chromium: the root’s own getSelection()', async () => {
    const { root, text } = await setup()
    const r = document.createRange()
    r.setStart(text, 6)
    r.setEnd(text, 11)
    ;(root as unknown as { getSelection: () => unknown }).getSelection = () => ({ rangeCount: 1, getRangeAt: () => r })
    expect(rangeIn(root)?.toString()).toBe('world')
  })

  it('the link dialog edits with its saved range: no selection needed', async () => {
    const { el, root, visual, text, events } = await setup()
    const r = document.createRange()
    r.setStart(text, 6)
    r.setEnd(text, 11)
    ;(root as unknown as { getSelection: () => unknown }).getSelection = () => ({ rangeCount: 1, getRangeAt: () => r })
    visual().focus()
    el.run('link')
    await tick()
    const form = root.querySelector('dialog form') as HTMLFormElement
    expect((form.elements.namedItem('text') as HTMLInputElement).value).toBe('world')
    ;(form.elements.namedItem('url') as HTMLInputElement).value = 'https://example.com/w'
    form.dispatchEvent(new Event('submit', { cancelable: true }))
    await tick()
    expect(visual().innerHTML).toBe('<p>hello <a href="https://example.com/w">world</a></p>')
    expect(events.at(-1)).toEqual(['input', { value: '<p>hello <a href="https://example.com/w">world</a></p>' }])
  })

  it('a toolbar command leaves a selection that is still in the text alone', async () => {
    const { el, root, visual, text } = await setup()
    const r = document.createRange()
    r.setStart(text, 0)
    r.setEnd(text, 5)
    ;(root as unknown as { getSelection: () => unknown }).getSelection = () => ({ rangeCount: 1, getRangeAt: () => r })
    visual().focus()
    const s = document.getSelection() as Selection
    let touched = 0
    const [a, b] = [s.setBaseAndExtent, s.removeAllRanges]
    s.setBaseAndExtent = () => void touched++
    s.removeAllRanges = () => void touched++
    try {
      el.run('bold')
      expect(touched).toBe(0)
    } finally {
      s.setBaseAndExtent = a
      s.removeAllRanges = b
    }
  })
})
