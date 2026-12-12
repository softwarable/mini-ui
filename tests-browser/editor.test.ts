// The HTML editor's source view in a real browser: the HTML laid out to read, in a monospace font, and back again
// without a change.
import '../css/tokens.css'
import { afterEach, expect, it } from 'vitest'
import '../src/html-editor'
import type { RichEditor } from '../src/rich-editor'

const tick = () => new Promise((r) => setTimeout(r, 0))

afterEach(() => document.body.replaceChildren())

it('shows the HTML indented, in a monospace font, and reads it back unchanged', async () => {
  const ed = document.createElement('mini-html-editor') as RichEditor
  ed.source = true
  ed.value = '<p>Intro</p><ul><li>One</li><li>Two<ul><li>Two a</li></ul></li></ul>'
  document.body.append(ed)
  await tick()
  const sent: string[] = []
  ed.addEventListener('input', (e: Event) => sent.push((e as CustomEvent<{ value: string }>).detail.value))
  const toggle = () => ed.shadowRoot?.querySelector<HTMLButtonElement>('.head button')?.click()

  toggle()
  await tick()
  const code = ed.shadowRoot?.querySelector('textarea.code') as HTMLTextAreaElement
  expect(code.hidden).toBe(false)
  expect(code.value).toBe(
    [
      '<p>Intro</p>',
      '<ul>',
      '  <li>One</li>',
      '  <li>',
      '    Two',
      '    <ul>',
      '      <li>Two a</li>',
      '    </ul>',
      '  </li>',
      '</ul>',
    ].join('\n'),
  )
  const mono = getComputedStyle(code).fontFamily
  expect(mono).not.toBe(getComputedStyle(ed).fontFamily)
  expect(mono).toMatch(/mono|menlo|courier/i)

  toggle()
  await tick()
  expect(code.hidden).toBe(true)
  expect(sent).toEqual([]) // nothing changed, so nothing was sent
})
