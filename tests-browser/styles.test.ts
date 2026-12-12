// What only a real browser shows about the styles: shared stylesheets, the components' own CSS taking effect, the mini
// layer giving way to the page, the kit's tokens reaching into components, and the colours as drawn.
import '../css/tokens.css'
import '../css/base.css'
import '../css/kit.css'
import { afterEach, describe, expect, it } from 'vitest'
import '../src/index'
import '../src/date-picker'
import '../src/icon-picker'
import '../src/swatches'
import { hideToast, toast } from '../src/toast'

const tick = () => new Promise((r) => setTimeout(r, 0))
const add = async <T extends HTMLElement>(html: string): Promise<T> => {
  const box = document.createElement('div')
  box.innerHTML = html
  document.body.append(box)
  await tick()
  return box.firstElementChild as T
}
const style = (el: Element, pseudo?: string) => getComputedStyle(el, pseudo)

/** rgb(…) of a computed colour, 0–255 each. */
const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
const luminance = (c: string) => {
  const [r, g, b] = rgb(c).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
/** A token's colour as the browser draws it here. */
const token = (name: string) => {
  const probe = document.createElement('span')
  probe.style.color = `var(${name})`
  document.body.append(probe)
  const c = style(probe).color
  probe.remove()
  return c
}

afterEach(() => {
  hideToast()
  document.body.replaceChildren()
})

describe('shared stylesheets (mini v0.5)', () => {
  it('give the components that list the controls one sheet between them', async () => {
    const picker = await add('<mini-date-picker></mini-date-picker>')
    const icons = await add('<mini-icon-picker></mini-icon-picker>')
    const a = picker.shadowRoot?.adoptedStyleSheets ?? []
    const b = icons.shadowRoot?.adoptedStyleSheets ?? []
    expect(a.length).toBeGreaterThan(1)
    expect(a[0]).toBe(b[0]) // the controls' slice: the same object
    expect(a.at(-1)).not.toBe(b.at(-1)) // each its own CSS
  })
})

describe('each component’s own CSS', () => {
  it('lays the swatches out in a row', async () => {
    const el = await add('<mini-swatches></mini-swatches>')
    expect(style(el).display).toBe('flex')
  })

  it('puts the drawer at the side of the window, and gives the menu its surface', async () => {
    const drawer = await add('<mini-drawer open></mini-drawer>')
    expect(style(drawer).position).toBe('fixed')
    const menu = await add('<mini-menu open><button role="menuitem">A</button></mini-menu>')
    expect(style(menu).backgroundColor).toBe(token('--mini-surface'))
    expect(style(menu).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  })
})

describe('the mini layer', () => {
  it('gives way to the page’s own CSS, whatever the kit’s specificity', async () => {
    const btn = await add<HTMLButtonElement>('<button class="mini-btn primary sm">Save</button>')
    expect(style(btn).borderTopLeftRadius).not.toBe('0px')
    const page = document.createElement('style')
    page.textContent = '.mini-btn { border-radius: 0 }' // one class against the kit's three
    document.head.append(page)
    expect(style(btn).borderTopLeftRadius).toBe('0px')
    page.remove()
  })
})

describe('the kit’s own tokens', () => {
  it('restyle what’s inside the element they’re set on, inside components too', async () => {
    const box = await add<HTMLElement>(
      '<div style="--mini-btn-radius: 17px"><button class="mini-btn">A</button><mini-date-picker clearable value="2026-11-24"></mini-date-picker></div>',
    )
    expect(style(box.querySelector('.mini-btn') as Element).borderTopLeftRadius).toBe('17px')
    const clear = box.querySelector('mini-date-picker')?.shadowRoot?.querySelector('.mini-btn.clear')
    expect(clear).toBeTruthy()
    expect(style(clear as Element).borderTopLeftRadius).toBe('17px')
  })
})

describe('colours as drawn', () => {
  it('fill a toast in its tone, its text readable on it', async () => {
    const el = await add('<mini-toast></mini-toast>')
    for (const tone of ['accent', 'ok', 'warn', 'danger'] as const) {
      toast('Hello', { tone })
      await tick()
      const box = el.shadowRoot?.querySelector('#toast') as Element
      expect(style(box).backgroundColor, tone).toBe(token(`--mini-${tone}`))
      expect(contrast(style(box).backgroundColor, style(box).color), tone).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('draw the neutral toast on the inverted surface', async () => {
    const el = await add('<mini-toast></mini-toast>')
    toast('Hello')
    await tick()
    const box = el.shadowRoot?.querySelector('#toast') as Element
    expect(style(box).backgroundColor).toBe(token('--mini-text'))
    expect(style(box).color).toBe(token('--mini-bg'))
  })
})
