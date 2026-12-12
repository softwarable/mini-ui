import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  colorCss,
  HUES,
  hexToOklch,
  hueChroma,
  luminance,
  oklchToHex,
  oklchToLinear,
  paletteCss,
  paletteSwatches,
  parseColor,
  snapTone,
  TONES,
  textOn,
  toneColor,
} from './palette'

const tokens = readFileSync(join(import.meta.dirname, '..', 'css', 'tokens.css'), 'utf8')
const hexLum = (hex: string) =>
  [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
// the text that goes on a tone, per theme: --mini-text (from tokens.css) on 1–3, the inverse on 4–5
const [textLight, textDark] = /--mini-text: light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)/.exec(tokens)?.slice(1) ?? []
const textFor = (theme: 'light' | 'dark', tone: number) =>
  tone <= 3 ? (theme === 'light' ? textLight : textDark) : theme === 'light' ? '#ffffff' : '#141824'
/** The text a token gives, in a theme (`var(--mini-text)` resolved from tokens.css). */
const tokenText = (name: string, theme: 'light' | 'dark') => {
  const v = new RegExp(`--${name}: light-dark\\(([^,]+), ([^)]+)\\);`).exec(tokens)?.slice(1) ?? []
  const t = theme === 'light' ? v[0] : v[1]
  return t === 'var(--mini-text)' ? (theme === 'light' ? textLight : textDark) : t
}
/** The two oklch() colours in a light-dark(…) value. */
const both = (css: string) =>
  [...css.matchAll(/oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g)].map((m) => luminance(+m[1], +m[2], +m[3]))

describe('the palette', () => {
  it('is written into tokens.css as palette.ts makes it (pnpm --filter mini-css palette)', () => {
    expect(tokens).toContain(paletteCss())
  })

  it('has 18 hues in 5 tones, each a light and a dark colour', () => {
    const defs = [...tokens.matchAll(/--mini-([a-z]+)-([1-5]): (light-dark\(oklch[^;]+\));/g)]
    expect(defs).toHaveLength(90)
    for (const [, , , value] of defs) expect(both(value)).toHaveLength(2)
  })

  it('keeps text readable on every colour, in both themes (4.5:1 or more): the text textOn gives', () => {
    for (const theme of ['light', 'dark'] as const)
      for (const tone of TONES)
        for (const h of HUES) {
          const { l, c } = toneColor(h.name, tone, theme)
          const on = tone === 4 ? tokenText(`mini-on-${h.name}-4`, theme) : textFor(theme, tone)
          expect(textOn(`${h.name}-${tone}`)).toBe(
            tone === 4 ? `var(--mini-on-${h.name}-4)` : `var(--mini-on-tone-${tone})`,
          )
          expect(contrast(luminance(l, c, h.hue), hexLum(on)), `${h.name}-${tone} ${theme}`).toBeGreaterThanOrEqual(4.5)
        }
  })

  it('puts white on the deep hues and dark text on the bright ones, at tone 4 in the light theme', () => {
    const white = HUES.filter((h) => tokenText(`mini-on-${h.name}-4`, 'light') === '#ffffff').map((h) => h.name)
    expect(white).toEqual(['red', 'blue', 'indigo', 'purple', 'pink', 'brown', 'gray', 'fuchsia', 'rose'])
  })

  it('shows the bright hues vivid: amber and yellow keep most of their chroma at tone 4', () => {
    for (const name of ['orange', 'amber', 'yellow', 'green'] as const) {
      const h = HUES.find((x) => x.name === name) as (typeof HUES)[number]
      expect(toneColor(name, 4, 'light').c, name).toBeGreaterThan(h.chroma * 0.85)
    }
  })

  it('runs subtle to strong in every hue and both themes: lighter to darker in light, darker to lighter in dark', () => {
    for (const h of HUES) {
      const lum = (theme: 'light' | 'dark') =>
        TONES.map((t) => {
          const { l, c } = toneColor(h.name, t, theme)
          return luminance(l, c, h.hue)
        })
      const light = lum('light')
      const dark = lum('dark')
      for (let i = 1; i < 5; i++) {
        expect(light[i], `${h.name} light ${i + 1}`).toBeLessThan(light[i - 1])
        expect(dark[i], `${h.name} dark ${i + 1}`).toBeGreaterThan(dark[i - 1])
      }
    }
  })

  it('lists the swatches tone by tone, hues across', () => {
    const all = paletteSwatches()
    expect(all).toHaveLength(60)
    expect(all.slice(0, 2)).toEqual([
      { key: 'red-1', color: 'var(--mini-red-1)', label: 'Red 1' },
      { key: 'orange-1', color: 'var(--mini-orange-1)', label: 'Orange 1' },
    ])
    expect(all[12].key).toBe('red-2')
    expect(paletteSwatches([3]).map((s) => s.key)).toEqual(HUES.slice(0, 12).map((h) => `${h.name}-3`))
    // the six more, where an app asks for every hue
    expect(
      paletteSwatches([3], HUES)
        .map((s) => s.key)
        .slice(12),
    ).toEqual(['lime-3', 'cyan-3', 'sky-3', 'fuchsia-3', 'rose-3', 'olive-3'])
  })
})

describe('colour maths', () => {
  it('turns hex into OKLCH and back', () => {
    expect(hexToOklch('#ffffff').l).toBeCloseTo(1, 3)
    expect(hexToOklch('#000000').l).toBeCloseTo(0, 3)
    expect(hexToOklch('#808080').c).toBeLessThan(0.001)
    for (const hex of ['#3e63dd', '#e5484d', '#30a46c', '#f5b301']) {
      const { l, c, h } = hexToOklch(hex)
      const back = oklchToLinear(l, c, h)
      const lin = [1, 3, 5]
        .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      back.forEach((v, i) => {
        expect(v, hex).toBeCloseTo(lin[i], 4)
      })
    }
  })
})

describe('keys', () => {
  it('reads palette keys and custom colours; anything else is no colour', () => {
    expect(parseColor('blue-3')).toEqual({ hue: 'blue', tone: 3 })
    expect(parseColor('#3E63DD')).toEqual({ custom: '#3e63dd', tone: snapTone('#3e63dd') })
    for (const bad of ['', null, undefined, 'blue', 'blue-6', 'mauve-2', '#fff', 'red-3x'])
      expect(parseColor(bad)).toBeNull()
  })

  it('snaps a custom colour to the tone nearest its lightness', () => {
    expect(snapTone('#f4f6ff')).toBe(1)
    expect(snapTone('#1d2a4a')).toBe(5)
    expect(snapTone('#6f95ff')).toBe(3)
  })

  it('draws a key: a token for the palette, its own colour in both themes for a custom one', () => {
    expect(colorCss('teal-2')).toBe('var(--mini-teal-2)')
    expect(colorCss('nope')).toBe('')
    const custom = colorCss('#3e63dd')
    expect(custom).toMatch(/^light-dark\(oklch\([^)]+\), oklch\([^)]+\)\)$/)
    // it keeps its hue
    const hues = [...custom.matchAll(/oklch\([\d.]+ [\d.]+ ([\d.]+)\)/g)].map((m) => +m[1])
    for (const h of hues) expect(h).toBeCloseTo(hexToOklch('#3e63dd').h, 0)
    expect(textOn('#3e63dd')).toBe(`var(--mini-on-tone-${snapTone('#3e63dd')})`)
    expect(textOn('amber-5')).toBe('var(--mini-on-tone-5)')
    expect(textOn('amber-4')).toBe('var(--mini-on-amber-4)')
    expect(textOn(null)).toBe('var(--mini-on-tone-3)')
  })

  it('keeps text readable on custom colours too, in both themes', () => {
    let seed = 7
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    for (let n = 0; n < 300; n++) {
      const hex = `#${[0, 0, 0]
        .map(() =>
          Math.floor(rand() * 256)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')}`
      const tone = snapTone(hex)
      const [light, dark] = both(colorCss(hex))
      expect(contrast(light, hexLum(textFor('light', tone))), `${hex} light`).toBeGreaterThanOrEqual(4.5)
      expect(contrast(dark, hexLum(textFor('dark', tone))), `${hex} dark`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it("gives a key's hue and chroma, and an OKLCH colour as hex", () => {
    expect(hueChroma('teal-4')).toEqual({ h: 185, c: 0.13 })
    expect(hueChroma('nope')).toBeNull()
    const custom = hueChroma('#3e63dd')
    expect(custom?.h).toBeCloseTo(hexToOklch('#3e63dd').h, 0)
    for (const hex of ['#3e63dd', '#e5484d', '#30a46c', '#000000', '#ffffff']) {
      const { l, c, h } = hexToOklch(hex)
      expect(oklchToHex(l, c, h)).toBe(hex)
    }
  })
})
