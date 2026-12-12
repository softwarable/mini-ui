// Light/dark theme and custom colors for pages and components.
//
// These helpers only apply what they're given; where the choice is stored is the app's business.
// applyTheme() sets data-theme on <html>, which switches the tokens in css/tokens.css. Components with
// their own palettes call followPageTheme(this) to mirror it onto their host as data-theme, so their
// :host([data-theme]) rules switch too. Without data-theme, everything follows the system setting.

export type Theme = 'system' | 'light' | 'dark'

/** The base colors a person can change, per mode. The rest are worked out from them. */
export const COLOR_TOKENS = [
  { key: 'bg', label: 'Background', token: '--mini-bg' },
  { key: 'surface', label: 'Cards and panels', token: '--mini-surface' },
  { key: 'text', label: 'Text', token: '--mini-text' },
  { key: 'border', label: 'Lines', token: '--mini-border' },
  { key: 'accent', label: 'Accent', token: '--mini-accent' },
] as const
export type ColorKey = (typeof COLOR_TOKENS)[number]['key']
/** Changed colors only ("#rrggbb"); unset ones keep the defaults in css/tokens.css. */
export type ColorSet = Partial<Record<ColorKey, string | null>>
export interface Colors {
  light: ColorSet
  dark: ColorSet
}

export function applyTheme(theme: Theme) {
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme
  else delete document.documentElement.dataset.theme
}

/** Readable text on a color: dark on light colors, white on dark ones. */
function textOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) > 0.4 ? '#141824' : '#ffffff'
}

function declarations(set: ColorSet): string {
  const changed = COLOR_TOKENS.filter((t) => set[t.key])
  if (!changed.length) return ''
  const own = changed.map((t) => `${t.token}: ${set[t.key]};`)
  // shades derived from the base colors, so a custom palette stays consistent
  const derived = [
    '--mini-surface-muted: color-mix(in srgb, var(--mini-surface) 88%, var(--mini-text));',
    '--mini-text-muted: color-mix(in srgb, var(--mini-text) 62%, var(--mini-bg));',
  ]
  if (set.accent) derived.push(`--mini-accent-text: ${textOn(set.accent)};`)
  return [...own, ...derived].join(' ')
}

/** The CSS for changed colors: each mode's set applies whenever that mode is in effect. */
export function colorsCss(colors?: Partial<Colors> | null): string {
  const light = declarations(colors?.light ?? {})
  const dark = declarations(colors?.dark ?? {})
  const rules: string[] = []
  if (light)
    rules.push(
      `:root[data-theme="light"] { ${light} }`,
      `@media (prefers-color-scheme: light) { :root:not([data-theme="dark"]) { ${light} } }`,
    )
  if (dark)
    rules.push(
      `:root[data-theme="dark"] { ${dark} }`,
      `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${dark} } }`,
    )
  return rules.join('\n')
}

/** Apply changed colors to the page (after the token stylesheet, so they win). */
export function applyColors(colors?: Partial<Colors> | null) {
  let style = document.getElementById('mini-colors')
  if (!style) {
    style = document.createElement('style')
    style.id = 'mini-colors'
    document.head.append(style)
  }
  style.textContent = colorsCss(colors)
}

/** Mirror the page's data-theme onto a component's host (and keep it in sync). Returns stop. */
export function followPageTheme(el: HTMLElement): () => void {
  const root = document.documentElement
  const sync = () => {
    const t = root.dataset.theme
    if (t) el.dataset.theme = t
    else delete el.dataset.theme
  }
  sync()
  const watch = new MutationObserver(sync)
  watch.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  return () => watch.disconnect()
}
