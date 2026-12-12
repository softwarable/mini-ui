import { readdirSync, readFileSync } from 'node:fs'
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
  const controls = read('controls.css')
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
    expect(touch(controls)).toMatch(/\.mini-field,\s*\.mini-field\.sm \{\s*font-size: var\(--mini-text-input\);/)
  })

  it('size the kit’s controls by the tokens, so they follow', () => {
    expect(controls).toMatch(/\.mini-tool \{[^}]*width: var\(--mini-tool-size\);\s*height: var\(--mini-tool-size\);/)
    expect(controls).toMatch(/\.mini-hit::before \{[^}]*inset: min\(0px, \(100% - var\(--mini-hit\)\) \/ 2\);/)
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
    expect(read('kit.css')).not.toMatch(/^\s*\.mini-check3 \{/m)
    expect(read('check.css')).toMatch(/^\s*\.mini-check3\.pie \{/m)
  })

  it('takes the controls from their own file first, which a component can take alone', () => {
    const kit = read('kit.css')
    expect(kit.indexOf('@import "./controls.css";')).toBeLessThan(kit.indexOf('@import "./select.css";'))
    expect(kit).not.toMatch(/^\s*\.mini-btn \{/m)
    const controls = read('controls.css')
    for (const rule of [
      '.mini-btn {',
      '.mini-btn.primary.danger,',
      '.mini-tool {',
      '.mini-field {',
      ':focus-visible {',
    ])
      expect(controls).toContain(rule)
    // only the controls: no layout, surfaces or prose
    expect(controls).not.toMatch(/\.mini-(card|stack|prose|split|menu)\b/)
  })
})

describe('tokens for what floats over the page', () => {
  const tokens = read('tokens.css')

  it('give each status’s fill a text colour at least 4.5:1 on it, in both themes', () => {
    const lum = (hex: string) => {
      const [r, g, b] = [1, 3, 5]
        .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const contrast = (a: string, b: string) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
      return (x + 0.05) / (y + 0.05)
    }
    const pair = (name: string) => {
      const m = tokens.match(new RegExp(`--mini-${name}: light-dark\\((#[0-9a-f]{6}), (#[0-9a-f]{6})\\);`))
      if (!m) throw new Error(`--mini-${name} isn't a light-dark() of two colours`)
      return [m[1], m[2]]
    }
    for (const status of ['accent', 'ok', 'warn', 'danger']) {
      const [fillLight, fillDark] = pair(status)
      const [textLight, textDark] = pair(`${status}-text`)
      expect(contrast(fillLight, textLight), `${status}, light`).toBeGreaterThanOrEqual(4.5)
      expect(contrast(fillDark, textDark), `${status}, dark`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('give a solid danger fill its own text colour', () => {
    expect(tokens).toMatch(/--mini-danger-text: light-dark\(/)
  })

  it('make the inverted surface from the text and the page, so it follows an app’s colours', () => {
    expect(tokens).toContain('--mini-inverse: var(--mini-text);')
    expect(tokens).toContain('--mini-inverse-text: var(--mini-bg);')
  })

  it('dim the page behind a dialog in both themes', () => {
    expect(tokens).toMatch(/--mini-backdrop: light-dark\(/)
  })
})

describe('the mini layer', () => {
  /** What a stylesheet has outside any block, once comments and @imports are out. */
  const outside = (css: string) => {
    const text = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^@import [^\n]+\n/gm, '')
    let depth = 0
    let out = ''
    let block = ''
    for (const ch of text) {
      if (ch === '{') {
        if (depth === 0) out += `${block.trim()} {} `
        depth++
        block = ''
      } else if (ch === '}') depth--
      else if (depth === 0) block += ch
    }
    return out.trim()
  }

  it('holds every rule of every stylesheet, so a page’s own CSS wins over them', () => {
    for (const file of [
      'tokens.css',
      'base.css',
      'kit.css',
      'controls.css',
      'select.css',
      'control-groups.css',
      'check.css',
    ])
      expect(outside(read(file)), file).toMatch(/^(@layer mini \{\} ?)+$/)
  })
})

describe('motion and stacking', () => {
  const tokens = read('tokens.css')
  const reduced = tokens.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n {2}\}/)?.[1] ?? ''

  it('takes no time with reduced motion', () => {
    for (const d of ['duration-fast', 'duration', 'duration-slow']) {
      expect(tokens).toMatch(new RegExp(`--mini-${d}: \\d+ms;`))
      expect(reduced).toContain(`--mini-${d}: 0s;`)
    }
  })

  it('stacks the drawer, menus, pop-ups, dialogs and toasts in that order', () => {
    const z = ['drawer', 'menu', 'popover', 'dialog', 'toast'].map((n) =>
      Number(tokens.match(new RegExp(`--mini-z-${n}: (\\d+);`))?.[1]),
    )
    expect(z.every((v, i) => Number.isFinite(v) && (i === 0 || v > z[i - 1]))).toBe(true)
  })

  it('is what every component moves and stacks by: no times or z-indexes of their own', () => {
    const dir = join(import.meta.dirname)
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))) {
      const src = readFileSync(join(dir, f), 'utf8')
      // a time above zero written in a transition or animation (0s, an instant switch, is fine)
      expect(src, f).not.toMatch(/(transition|animation)[^;`]*?(\b[1-9]\d*m?s\b|\b0?\.\d+s\b)/)
      expect(src, f).not.toMatch(/z-index: \d/)
    }
  })
})

describe('the kit’s own tokens', () => {
  it('let a button, field, card, badge, menu and icon button be restyled, the global tokens behind them', () => {
    const css = read('controls.css') + read('kit.css')
    for (const [token, fallback] of [
      ['--mini-btn-bg', '--mini-surface'],
      ['--mini-btn-radius', '--mini-radius-sm'],
      ['--mini-field-bg', '--mini-surface'],
      ['--mini-card-radius', '--mini-radius'],
      ['--mini-card-pad', '--mini-space-3'],
      ['--mini-badge-radius', '--mini-radius-pill'],
      ['--mini-menu-bg', '--mini-surface'],
    ])
      expect(css).toContain(`var(${token}, var(${fallback}))`)
    expect(css).toContain('var(--mini-tool-radius, 7px)')
  })
})
