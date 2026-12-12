// The palette: 18 hues (the first 12, then six more), each in 5 tones (1 subtle … 5 strong), with a light and a dark version of every colour.
//
// Colours are worked out in OKLCH (lightness, chroma, hue: lightness as the eye sees it). Tone 4 is the colour itself
// (lines, fills, badges), at each hue's own lightness: the deep hues (red, blue, purple…) sit low with white text on
// them, the bright ones (orange, amber, yellow, green, teal) high with dark text, because a screen can only show them
// vivid when they're light: at the deep hues' lightness, amber and yellow turn olive. The other tones follow it.
// Text on a colour is --mini-text on tones 1–3, --mini-on-{hue}-4 on tone 4 and --mini-on-tone-5 on 5 (textOn), at
// least 4.5:1 in both themes (tested). In the dark theme a tone keeps its place (1 is the most subtle, 5 the
// strongest), so the scale runs the other way: dark to light.
//
// A colour is saved as a key: "blue-3" for the palette, or a "#rrggbb" picked with the browser's colour picker. A
// custom colour keeps its hue and chroma and snaps to the nearest tone, so it gets a dark version and readable text
// like the rest. colorCss(key) gives what to draw with; textOn(key) the text that goes on it.
//
// The tokens (--mini-blue-3…) are in css/tokens.css, written from this file: `pnpm palette`.

/** The hues: their angle, full chroma (tone 4's; sRGB may show less, see fitChroma) and tone 4's lightness in the
 *  light and the dark theme. */
export const HUES = [
  { name: 'red', label: 'Red', hue: 25, chroma: 0.21, l4: [0.59, 0.69] },
  { name: 'orange', label: 'Orange', hue: 50, chroma: 0.18, l4: [0.7, 0.75] },
  { name: 'amber', label: 'Amber', hue: 75, chroma: 0.17, l4: [0.77, 0.8] },
  { name: 'yellow', label: 'Yellow', hue: 95, chroma: 0.17, l4: [0.82, 0.85] },
  { name: 'green', label: 'Green', hue: 150, chroma: 0.18, l4: [0.67, 0.74] },
  { name: 'teal', label: 'Teal', hue: 185, chroma: 0.13, l4: [0.66, 0.73] },
  { name: 'blue', label: 'Blue', hue: 250, chroma: 0.17, l4: [0.55, 0.7] },
  { name: 'indigo', label: 'Indigo', hue: 275, chroma: 0.19, l4: [0.55, 0.69] },
  { name: 'purple', label: 'Purple', hue: 305, chroma: 0.2, l4: [0.57, 0.69] },
  { name: 'pink', label: 'Pink', hue: 350, chroma: 0.2, l4: [0.59, 0.7] },
  { name: 'brown', label: 'Brown', hue: 55, chroma: 0.075, l4: [0.56, 0.69] },
  { name: 'gray', label: 'Gray', hue: 260, chroma: 0.012, l4: [0.55, 0.7] },
  // six more, in the gaps between the first twelve (and an earthy one)
  { name: 'lime', label: 'Lime', hue: 125, chroma: 0.19, l4: [0.76, 0.8] },
  { name: 'cyan', label: 'Cyan', hue: 210, chroma: 0.12, l4: [0.68, 0.75] },
  { name: 'sky', label: 'Sky', hue: 232, chroma: 0.14, l4: [0.62, 0.73] },
  { name: 'fuchsia', label: 'Fuchsia', hue: 328, chroma: 0.22, l4: [0.56, 0.71] },
  { name: 'rose', label: 'Rose', hue: 8, chroma: 0.19, l4: [0.57, 0.72] },
  { name: 'olive', label: 'Olive', hue: 110, chroma: 0.1, l4: [0.65, 0.72] },
] as const
/** The first twelve hues: the palette apps offered before the six more were added (paletteSwatches' default). */
export const FIRST_HUES = HUES.slice(0, 12)
export type Hue = (typeof HUES)[number]['name']
export type Tone = 1 | 2 | 3 | 4 | 5
export const TONES: readonly Tone[] = [1, 2, 3, 4, 5]

/** Each tone's lightness, and the share of a hue's chroma it takes, per theme (tones 1 to 5). A hue's tone 4 moves to
 *  its own lightness (HUES l4); `follow` is how much of that move the other tones take. Custom colours keep these. */
export const TONE_SCALE = {
  light: { l: [0.95, 0.87, 0.74, 0.54, 0.44], c: [0.2, 0.46, 0.88, 1, 0.85], follow: [0.08, 0.3, 0.6, 1, 0.25] },
  dark: { l: [0.27, 0.36, 0.48, 0.74, 0.87], c: [0.42, 0.62, 0.95, 1, 0.6], follow: [0, 0.1, 0.15, 1, 0.3] },
} as const
export type Theme = keyof typeof TONE_SCALE
/** Tones up to this one take --mini-text; the stronger ones the inverse. */
const TEXT_UP_TO: Tone = 3

// ---- colour maths (OKLCH ↔ sRGB, from Björn Ottosson's Oklab) --------------------------------------------------------

type Rgb = [number, number, number]

/** Linear sRGB (0–1, may fall outside) of an OKLCH colour. */
export function oklchToLinear(l: number, c: number, h: number): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ]
}

/** OKLCH (lightness 0–1, chroma, hue in degrees) of a "#rrggbb". */
export function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const lin = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const [r, g, b] = lin
  const l = Math.cbrt(0.4122214708 * r + 0.5363329185 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const h = (Math.atan2(B, A) * 180) / Math.PI
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h }
}

const inGamut = (rgb: Rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4)

/** The most chroma up to `c` that sRGB can show at this lightness and hue (what a screen really draws). */
export function fitChroma(l: number, c: number, h: number): number {
  if (inGamut(oklchToLinear(l, c, h))) return c
  let lo = 0
  let hi = c
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (inGamut(oklchToLinear(l, mid, h))) lo = mid
    else hi = mid
  }
  return lo
}

/** Relative luminance (WCAG) of an OKLCH colour, after fitting it into sRGB. */
export function luminance(l: number, c: number, h: number): number {
  const [r, g, b] = oklchToLinear(l, fitChroma(l, c, h), h).map((v) => Math.min(1, Math.max(0, v)))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const round = (n: number, d: number) => Number(n.toFixed(d))
const oklch = (l: number, c: number, h: number) =>
  `oklch(${round(l, 3)} ${round(fitChroma(l, c, h), 3)} ${round(h, 1)})`

/** A tone of a hue in one theme, as OKLCH (chroma before fitting into sRGB). `l4` is the hue's tone 4 lightness in
 *  each theme; without it (a custom colour) the tone scale's own. */
function toneOklch(hue: number, chroma: number, tone: Tone, theme: Theme, l4?: readonly number[]) {
  const i = tone - 1
  const s = TONE_SCALE[theme]
  const move = l4 ? l4[theme === 'light' ? 0 : 1] - s.l[3] : 0
  return { l: s.l[i] + move * s.follow[i], c: chroma * s.c[i], h: hue }
}

/** One colour in both themes, as CSS: light-dark(oklch(…), oklch(…)). `chroma` is the hue's full chroma. */
function toneCss(hue: number, chroma: number, tone: Tone, l4?: readonly number[]): string {
  const [a, b] = (['light', 'dark'] as const).map((t) => toneOklch(hue, chroma, tone, t, l4))
  return `light-dark(${oklch(a.l, a.c, a.h)}, ${oklch(b.l, b.c, b.h)})`
}

/** A palette colour in one theme, as OKLCH, its chroma fitted into sRGB: what a screen draws. */
export function toneColor(hue: Hue, tone: Tone, theme: Theme): { l: number; c: number; h: number } {
  const h = HUES.find((x) => x.name === hue) as (typeof HUES)[number]
  const o = toneOklch(h.hue, h.chroma, tone, theme, h.l4)
  return { ...o, c: fitChroma(o.l, o.c, o.h) }
}

const WHITE_ON = '#ffffff'
const DARK_ON = '#141824'
/** The text on a hue's tone 4 in the light theme: white where it reads (4.5:1), else dark. */
function lightOn4(h: (typeof HUES)[number]): string {
  const { l, c } = toneOklch(h.hue, h.chroma, 4, 'light', h.l4)
  return 1.05 / (luminance(l, c, h.hue) + 0.05) >= 4.5 ? WHITE_ON : 'var(--mini-text)'
}

// ---- keys --------------------------------------------------------------------------------------------------------

const HEX = /^#[0-9a-f]{6}$/i

/** A palette colour's value, as its token holds it: light-dark(oklch(…), oklch(…)). For a part of a page shown in
 * the other theme (color-scheme on it): the tokens take the page's theme, wherever they're used. */
export function toneValue(hue: Hue, tone: Tone): string {
  const h = HUES.find((x) => x.name === hue)
  return h ? toneCss(h.hue, h.chroma, tone, h.l4) : ''
}

/** A palette colour's key: "blue-3". */
export const paletteKey = (hue: Hue, tone: Tone) => `${hue}-${tone}`

/** The tone a picked colour snaps to: the one nearest its lightness (as a light-theme colour). */
export function snapTone(hex: string): Tone {
  const { l } = hexToOklch(hex)
  let best = 0
  TONE_SCALE.light.l.forEach((tl, i) => {
    if (Math.abs(tl - l) < Math.abs(TONE_SCALE.light.l[best] - l)) best = i
  })
  return (best + 1) as Tone
}

/** What a key stands for: a palette hue and tone, or a custom colour and the tone it snaps to; null if neither. */
export function parseColor(
  key: string | null | undefined,
): { hue: Hue; tone: Tone } | { custom: string; tone: Tone } | null {
  if (!key) return null
  if (HEX.test(key)) return { custom: key.toLowerCase(), tone: snapTone(key) }
  const m = /^([a-z]+)-([1-5])$/.exec(key)
  if (!m || !HUES.some((h) => h.name === m[1])) return null
  return { hue: m[1] as Hue, tone: Number(m[2]) as Tone }
}

/** What to draw a key with: var(--mini-blue-3) for the palette; for a custom colour, its hue and chroma at the
 * tone it snaps to, in both themes. '' for no colour (or a key that isn't one). */
export function colorCss(key: string | null | undefined): string {
  const p = parseColor(key)
  if (!p) return ''
  if ('hue' in p) return `var(--mini-${p.hue}-${p.tone})`
  const { c, h } = hexToOklch(p.custom)
  // the picked chroma is this tone's share in the light theme; the dark theme takes its own share
  return toneCss(h, c / TONE_SCALE.light.c[p.tone - 1], p.tone)
}

/** A key's hue and full chroma, for an app that works out its own shades from a colour (cards tinted in it): a
 * palette hue's, or a custom colour's (its chroma as a share of its tone, as colorCss draws it). null if it isn't one. */
export function hueChroma(key: string | null | undefined): { h: number; c: number } | null {
  const p = parseColor(key)
  if (!p) return null
  if ('hue' in p) {
    const h = HUES.find((x) => x.name === p.hue) as (typeof HUES)[number]
    return { h: h.hue, c: h.chroma }
  }
  const { c, h } = hexToOklch(p.custom)
  return { h: round(h, 1), c: round(c / TONE_SCALE.light.c[p.tone - 1], 4) }
}

/** "#rrggbb" of an OKLCH colour, fitted into sRGB (for <input type="color">). */
export function oklchToHex(l: number, c: number, h: number): string {
  const enc = (v: number) => {
    const x = Math.min(1, Math.max(0, v))
    const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055
    return Math.round(s * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${oklchToLinear(l, fitChroma(l, c, h), h)
    .map(enc)
    .join('')}`
}

/** The text colour that reads on a key's colour: var(--mini-on-blue-4) on a palette colour's tone 4, else
 *  var(--mini-on-tone-N). */
export function textOn(key: string | null | undefined): string {
  const p = parseColor(key)
  if (p && 'hue' in p && p.tone === 4) return `var(--mini-on-${p.hue}-4)`
  return `var(--mini-on-tone-${p ? p.tone : 3})`
}

/** The palette for <mini-swatches columns="12">: tone 1 of every hue, then tone 2…, so hues run across. The first
 *  twelve hues unless `hues` says which (HUES: all eighteen). */
export function paletteSwatches(
  tones: readonly Tone[] = TONES,
  hues: readonly (typeof HUES)[number][] = FIRST_HUES,
): { key: string; color: string; label: string }[] {
  return tones.flatMap((tone) =>
    hues.map((h) => ({
      key: paletteKey(h.name, tone),
      color: `var(--mini-${h.name}-${tone})`,
      label: `${h.label} ${tone}`,
    })),
  )
}

// ---- the tokens --------------------------------------------------------------------------------------------------

export const PALETTE_START = '/* palette: written by palette.ts (pnpm palette); edit it there */'
export const PALETTE_END = '/* palette end */'

/** The palette's tokens, as they stand in css/tokens.css. */
export function paletteCss(): string {
  // in the mini layer, as the rest of tokens.css; indented as Biome formats it, so the file and this stay the same
  const lines = [PALETTE_START, '@layer mini {', '  :root {']
  for (const h of HUES)
    for (const t of TONES) lines.push(`    --mini-${h.name}-${t}: ${toneCss(h.hue, h.chroma, t, h.l4)};`)
  lines.push('    /* text on a palette colour (or a custom one), by its tone */')
  for (const t of TONES)
    lines.push(
      `    --mini-on-tone-${t}: ${t <= TEXT_UP_TO ? 'var(--mini-text)' : `light-dark(${WHITE_ON}, ${DARK_ON})`};`,
    )
  lines.push("    /* text on a hue's tone 4 (textOn): white on the deep hues, dark on the bright ones */")
  for (const h of HUES) lines.push(`    --mini-on-${h.name}-4: light-dark(${lightOn4(h)}, ${DARK_ON});`)
  lines.push('  }', '}', PALETTE_END)
  return lines.join('\n')
}
