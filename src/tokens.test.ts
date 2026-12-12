import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(join(import.meta.dirname, '..', 'css', file), 'utf8')

const COLORS = [
  'bg',
  'surface',
  'surface-muted',
  'text',
  'text-muted',
  'border',
  'accent',
  'accent-text',
  'ok',
  'warn',
  'danger',
]

describe('tokens', () => {
  const tokens = read('tokens.css')

  it('write each color once, with its light and dark value side by side', () => {
    for (const name of COLORS) {
      const defs = [...tokens.matchAll(new RegExp(`--mini-${name}:\\s*([^;]+);`, 'g'))].map((m) => m[1])
      expect(defs, name).toHaveLength(1)
      expect(defs[0], name).toMatch(/^light-dark\(#[0-9a-f]{6}, #[0-9a-f]{6}\)$/)
    }
  })

  it('make the tints from the colours, see-through, so they follow an app’s own colours and either theme', () => {
    const made: [string, string, number][] = [
      ['fill', 'text', 7],
      ['fill-strong', 'text', 12],
      ['accent-faint', 'accent', 8],
      ['accent-soft', 'accent', 15],
      ['accent-line', 'accent', 40],
      ['ok-soft', 'ok', 15],
      ['warn-soft', 'warn', 15],
      ['danger-soft', 'danger', 15],
    ]
    for (const [name, from, pct] of made)
      expect(tokens, name).toContain(`--mini-${name}: color-mix(in srgb, var(--mini-${from}) ${pct}%, transparent);`)
  })

  it('name the font weights', () => {
    for (const [name, w] of Object.entries({ normal: 400, medium: 500, semibold: 600, bold: 700, heavy: 800 }))
      expect(tokens).toContain(`--mini-weight-${name}: ${w};`)
  })

  it('switch by color-scheme: the system by default, data-theme when one is chosen', () => {
    expect(tokens).toMatch(/:root \{\s*color-scheme: light dark;/)
    expect(tokens).toMatch(/:root\[data-theme="light"\] \{\s*color-scheme: light;/)
    expect(tokens).toMatch(/:root\[data-theme="dark"\] \{\s*color-scheme: dark;/)
  })
})

describe('touch screens', () => {
  const tokens = read('tokens.css')
  const kit = read('kit.css')
  const touch = (css: string) => css.match(/@media \(pointer: coarse\) \{([\s\S]*?)\n\}/)?.[1] ?? ''

  it('make controls and tap areas 44px (36px for small ones, 40px for an icon button)', () => {
    const t = touch(tokens)
    expect(t).toContain('--mini-control-h: 44px;')
    expect(t).toContain('--mini-control-h-sm: 36px;')
    expect(t).toContain('--mini-tool-size: 40px;')
    expect(t).toContain('--mini-hit: 44px;')
  })

  it('give fields 16px text, so iOS doesn’t zoom in on them', () => {
    expect(tokens).toContain('--mini-text-input: 16px;')
    expect(touch(kit)).toMatch(/\.mini-field,\s*\.mini-field\.sm \{\s*font-size: var\(--mini-text-input\);/)
  })

  it('size the kit’s controls by the tokens, so they follow', () => {
    expect(kit).toMatch(/\.mini-tool \{[^}]*width: var\(--mini-tool-size\);\s*height: var\(--mini-tool-size\);/)
    expect(kit).toMatch(/\.mini-hit::before \{[^}]*inset: min\(0px, \(100% - var\(--mini-hit\)\) \/ 2\);/)
    expect(read('check.css')).toMatch(
      /\.mini-check3::before \{[^}]*inset: min\(0px, \(100% - var\(--mini-hit\)\) \/ 2\);/,
    )
  })
})

describe('the kit', () => {
  it('styles a component host in a shadow root and the page root in light DOM alike', () => {
    expect(read('kit.css')).toMatch(/:host,\s*:root \{\s*display: block;/)
  })

  it('takes the three-state checkbox from its own file, which a component can take alone', () => {
    expect(read('kit.css')).toContain('@import "./check.css";')
    expect(read('kit.css')).not.toMatch(/^\.mini-check3 \{/m)
    expect(read('check.css')).toMatch(/^\.mini-check3\.pie \{/m)
  })
})
