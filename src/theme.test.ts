import { afterEach, describe, expect, it } from 'vitest'
import { applyColors, colorsCss, followPageTheme } from './theme'

describe('custom colors', () => {
  afterEach(() => document.getElementById('mini-colors')?.remove())

  it('writes nothing when no color is changed', () => {
    expect(colorsCss(null)).toBe('')
    expect(colorsCss({ light: {}, dark: { accent: null } })).toBe('')
  })

  it('applies each mode’s colors whenever that mode is in effect, with derived shades', () => {
    const css = colorsCss({ light: {}, dark: { bg: '#101010', accent: '#ffcc00' } })
    expect(css).toContain(':root[data-theme="dark"] {')
    expect(css).toContain('@media (prefers-color-scheme: dark) { :root:not([data-theme="light"])')
    expect(css).not.toContain('data-theme="light"] {') // no light rules
    expect(css).toContain('--mini-bg: #101010;')
    expect(css).toContain('--mini-text-muted: color-mix(')
    expect(css).toContain('--mini-accent-text: #141824;') // dark text on a light accent
    expect(colorsCss({ light: { accent: '#1a3a7a' }, dark: {} })).toContain('--mini-accent-text: #ffffff;')
  })

  it('puts the colors in one style element on the page', () => {
    applyColors({ light: { text: '#222222' }, dark: {} })
    applyColors({ light: { text: '#333333' }, dark: {} })
    const styles = document.querySelectorAll('#mini-colors')
    expect(styles).toHaveLength(1)
    expect(styles[0].textContent).toContain('#333333')
  })

  it('mirrors the page theme onto a component, and keeps it in sync', async () => {
    const el = document.createElement('div')
    const stop = followPageTheme(el)
    document.documentElement.dataset.theme = 'dark'
    await new Promise((r) => setTimeout(r, 0))
    expect(el.dataset.theme).toBe('dark')
    delete document.documentElement.dataset.theme
    await new Promise((r) => setTimeout(r, 0))
    expect(el.dataset.theme).toBeUndefined()
    stop()
  })
})
