import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearDateField, pageRange, placePopover, tabKeys } from './kit'

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('joined native date/time fields', () => {
  it('clears only its own field and notifies both input-driven and change-driven editors, without submitting', () => {
    document.body.innerHTML =
      '<form><span class="mini-input-group"><input type="date" value="2026-11-05"><button>Clear</button></span><input type="date" value="2026-12-01"></form>'
    const field = document.querySelector('input') as HTMLInputElement
    const button = document.querySelector('button') as HTMLButtonElement
    const events: string[] = []
    field.addEventListener('input', () => events.push('input'))
    field.addEventListener('change', () => events.push('change'))
    document.querySelector('form')?.addEventListener('submit', (event) => {
      event.preventDefault()
      events.push('submit')
    })
    button.addEventListener('click', clearDateField)
    button.click()
    expect(field.value).toBe('')
    expect(events).toEqual(['input', 'change'])
    expect(document.querySelectorAll('input')[1]?.value).toBe('2026-12-01')
    button.click()
    expect(events).toEqual(['input', 'change']) // no extra saves when already empty
  })

  it('respects disabled and readonly fields and clears optional times', () => {
    document.body.innerHTML =
      '<span class="mini-input-group"><input type="time" value="09:30"><button type="button">Clear</button></span>'
    const field = document.querySelector('input') as HTMLInputElement
    const button = document.querySelector('button') as HTMLButtonElement
    button.addEventListener('click', clearDateField)
    field.disabled = true
    button.click()
    expect(field.value).toBe('09:30')
    field.disabled = false
    field.readOnly = true
    button.click()
    expect(field.value).toBe('09:30')
    field.readOnly = false
    button.click()
    expect(field.value).toBe('')
  })
})

describe('a select’s arrow', () => {
  it('follows the theme: the tokens draw it in each theme’s muted text color, light and dark', () => {
    const tokens = readFileSync(join(import.meta.dirname, '../css/tokens.css'), 'utf8')
    const arrows = [
      ...tokens.matchAll(/--mini-select-chevron: url\("data:image\/svg\+xml,[^"]*stroke='%23([0-9a-f]{6})'/g),
    ].map((m) => m[1])
    expect(arrows).toEqual(['6b6860', '9aa3b9', '9aa3b9']) // light; dark by the system; dark chosen
    const select = readFileSync(join(import.meta.dirname, '../css/select.css'), 'utf8')
    expect(select).toContain('var(--mini-select-chevron, url("./select-chevron.svg"))')
  })
})

it('positions a popup within the visual viewport when a mobile keyboard reduces the available height', () => {
  vi.stubGlobal('innerWidth', 320)
  vi.stubGlobal('innerHeight', 800)
  vi.stubGlobal('visualViewport', { offsetTop: 100, offsetLeft: 0, width: 320, height: 300 })
  const popup = document.createElement('div')
  Object.defineProperty(popup, 'offsetWidth', { value: 304 })
  const field = document.createElement('button')
  field.getBoundingClientRect = () => new DOMRect(250, 500, 50, 34)
  placePopover(popup, field)
  expect(popup.style.left).toBe('8px')
  expect(popup.style.bottom).toBe('406px')
  expect(popup.style.maxHeight).toBe('286px')
  field.getBoundingClientRect = () => new DOMRect(250, 0, 50, 34)
  placePopover(popup, field)
  expect(popup.style.top).toBe('106px')
  expect(popup.style.maxHeight).toBe('286px')
})

it('fits picker content into the whole viewport instead of giving it an unnecessary scrollbar', () => {
  vi.stubGlobal('innerWidth', 320)
  vi.stubGlobal('innerHeight', 800)
  vi.stubGlobal('visualViewport', null)
  const popup = document.createElement('div'),
    field = document.createElement('button')
  Object.defineProperty(popup, 'offsetWidth', { value: 304 })
  Object.defineProperty(popup, 'offsetHeight', { value: 400 })
  field.getBoundingClientRect = () => new DOMRect(150, 400, 100, 34)
  placePopover(popup, field, 6, true)
  const top = Number.parseFloat(popup.style.top)
  expect(top).toBeGreaterThanOrEqual(8)
  expect(top + 400).toBeLessThanOrEqual(792)
  expect(popup.style.maxHeight).toBe('none')
  expect(popup.style.overflow).toBe('visible')
})

describe('tabKeys', () => {
  const setup = () => {
    document.body.innerHTML = `<div role="tablist">
      <button role="tab" id="a">A</button><button role="tab" id="b" disabled>B</button>
      <button role="tab" id="c">C</button><button role="tab" id="d">D</button></div>`
    const list = document.querySelector<HTMLElement>('[role="tablist"]') as HTMLElement
    const clicked: string[] = []
    list.addEventListener('keydown', tabKeys)
    list.addEventListener('click', (e) => clicked.push((e.target as HTMLElement).id))
    const press = (from: string, key: string, mods: KeyboardEventInit = {}) => {
      const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...mods })
      document.getElementById(from)?.dispatchEvent(ev)
      return ev
    }
    return { clicked, press }
  }

  it('moves with the arrows, wrapping and skipping a disabled tab, and selects by clicking', () => {
    const { clicked, press } = setup()
    expect(press('a', 'ArrowRight').defaultPrevented).toBe(true)
    press('c', 'ArrowRight')
    press('d', 'ArrowRight')
    press('a', 'ArrowLeft')
    expect(clicked).toEqual(['c', 'd', 'a', 'd'])
    expect(document.activeElement?.id).toBe('d')
  })

  it('goes to the first and last with Home and End, and leaves other keys and modified arrows alone', () => {
    const { clicked, press } = setup()
    press('c', 'Home')
    press('a', 'End')
    expect(press('a', 'Enter').defaultPrevented).toBe(false)
    expect(press('a', 'ArrowRight', { metaKey: true }).defaultPrevented).toBe(false)
    expect(clicked).toEqual(['a', 'd'])
  })
})

describe('pageRange', () => {
  it('shows every page when there are few', () => {
    expect(pageRange(1, 1)).toEqual([1])
    expect(pageRange(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(pageRange(1, 0)).toEqual([])
  })

  it('shows the first, the last, and the page on show with one either side, a gap between', () => {
    expect(pageRange(10, 20)).toEqual([1, null, 9, 10, 11, null, 20])
    expect(pageRange(10, 20, 2)).toEqual([1, null, 8, 9, 10, 11, 12, null, 20])
  })

  it('keeps the list as long near either end, and shows a one-page gap as the page', () => {
    for (let page = 1; page <= 20; page++) expect(pageRange(page, 20), `page ${page}`).toHaveLength(7)
    expect(pageRange(1, 20)).toEqual([1, 2, 3, 4, 5, null, 20])
    expect(pageRange(4, 20)).toEqual([1, 2, 3, 4, 5, null, 20])
    expect(pageRange(5, 20)).toEqual([1, null, 4, 5, 6, null, 20])
    expect(pageRange(17, 20)).toEqual([1, null, 16, 17, 18, 19, 20])
    expect(pageRange(20, 20)).toEqual([1, null, 16, 17, 18, 19, 20])
  })

  it('never repeats a page or puts two gaps together, and keeps a page out of range in it', () => {
    for (const total of [8, 9, 12, 50])
      for (let page = 1; page <= total; page++) {
        const r = pageRange(page, total)
        const pages = r.filter((n) => n !== null)
        expect(new Set(pages).size, `${page} of ${total}`).toBe(pages.length)
        expect(pages).toEqual([...pages].sort((a, b) => a - b))
        expect(r.some((n, i) => n === null && r[i + 1] === null)).toBe(false)
        expect(r).toContain(page)
      }
    expect(pageRange(99, 20)).toContain(20)
    expect(pageRange(-3, 20)).toContain(1)
  })
})
