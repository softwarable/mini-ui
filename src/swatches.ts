// <mini-swatches>: a row of colours to pick from. The app brings its own colours (any CSS colour, so a theme's
// light-dark() pairs work) and decides what a key means.
//
//   colors    [{ key, color, label }]: the swatches, in order
//   value     the key picked now; '' is "automatic" (marks the auto swatch, if there is one)
//   mixed     mark nothing (several items with different colours)
//   auto      an "Automatic" swatch first (a ring of the colours): sends pick { value: null }
//   custom    a colour (#rrggbb) to start a custom-colour ring from, first and set apart: sends custom { color } as it
//             changes
//   none      the label of a "none" swatch at the end, set apart (say, "no colour: follow the parent"): sends none
//   none-on   mark the "none" swatch
//   columns   a grid this many columns wide (the palette's: 12, hues across and tones down), the extras in a
//             row above it; ← → ↑ ↓ move between the colours
//
// Events: pick { value } (a key, or null for automatic); custom { color }; none.
// Sizes: --mini-swatch-size (24px), --mini-swatch-gap (6px). A separator is part `sep`.
// The automatic ring is the colours in their order; --mini-swatch-auto replaces it (a conic-gradient in another order
// blends better). --mini-swatch-none-color is the line across "none" (default the shared red).
import { Component, css, define, html } from 'mini'
import { base } from './styles'

export interface Swatch {
  key: string
  color: string
  label: string
}

// the spectrum, on purpose: "any colour", not one of the theme's
const RAINBOW = 'conic-gradient(#ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ec4899, #ef4444)'

export class Swatches extends Component {
  static override props = {
    colors: { type: Array, default: () => [] },
    value: { type: String, default: '' },
    mixed: Boolean,
    auto: Boolean,
    custom: { type: String, default: '' },
    none: { type: String, default: '' },
    noneOn: Boolean,
    columns: { type: Number, default: 0 },
  }
  declare colors: Swatch[]
  declare value: string
  declare mixed: boolean
  declare auto: boolean
  declare custom: string
  declare none: string
  declare noneOn: boolean
  declare columns: number

  static override styles = [
    base,
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--mini-swatch-gap, 6px);
      }
      .sw {
        display: block;
        flex: none;
        position: relative;
        width: var(--mini-swatch-size, 24px);
        height: var(--mini-swatch-size, 24px);
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: var(--c);
        cursor: pointer;
        transition: transform var(--mini-duration) var(--mini-ease);
      }
      .sw:hover {
        transform: scale(1.15);
      }
      .sw.on {
        box-shadow:
          0 0 0 2px var(--mini-surface),
          0 0 0 4px var(--mini-text);
      }
      /* keyboard focus: the soft halo the other components use, outside the swatch */
      .sw:focus-visible,
      .sw:has(input:focus-visible) {
        outline: none;
        box-shadow:
          0 0 0 2px var(--mini-surface),
          0 0 0 5px var(--mini-accent-line);
      }
      /* automatic and custom: a ring with a hole */
      .ring::after {
        content: "";
        position: absolute;
        inset: 26%;
        border-radius: 50%;
        background: var(--mini-surface);
        pointer-events: none;
      }
      .sw input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        padding: 0;
        border: 0;
        opacity: 0;
        cursor: pointer;
      }
      .none {
        background:
          linear-gradient(
            135deg,
            transparent 45%,
            var(--mini-swatch-none-color, var(--mini-danger)) 45%,
            var(--mini-swatch-none-color, var(--mini-danger)) 55%,
            transparent 55%
          ),
          var(--mini-surface);
        box-shadow: inset 0 0 0 1.5px var(--mini-border);
      }
      .none.on {
        box-shadow:
          inset 0 0 0 1.5px var(--mini-border),
          0 0 0 2px var(--mini-surface),
          0 0 0 4px var(--mini-text);
      }
      :host([columns]) {
        display: block;
      }
      .row {
        display: flex;
        align-items: center;
        gap: var(--mini-swatch-gap, 6px);
        margin-bottom: calc(var(--mini-swatch-gap, 6px) * 2);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(var(--cols), var(--mini-swatch-size, 24px));
        gap: var(--mini-swatch-gap, 6px);
      }
      .sep {
        flex: none;
        align-self: stretch;
        width: 1px;
        margin: 3px 0;
        background: var(--mini-border);
      }
    `,
  ]

  /** Arrow keys in the grid: to the colour beside, above or below. */
  #onGridKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -this.columns, ArrowDown: this.columns }[e.key]
    if (!step) return
    const all = [...(this.shadowRoot?.querySelectorAll<HTMLButtonElement>('.grid .sw') ?? [])]
    const i = all.indexOf(this.shadowRoot?.activeElement as HTMLButtonElement)
    const next = all[i + step]
    if (i < 0 || !next) return
    e.preventDefault()
    next.focus()
  }

  override render() {
    const colors = this.colors ?? []
    const on = (key: string) => !this.mixed && this.value === key
    const ring = colors.length ? `conic-gradient(${[...colors, colors[0]].map((c) => c.color).join(', ')})` : RAINBOW
    const custom = this.custom
      ? html`<label class="sw ring" title="Custom colour" style=${`--c:${RAINBOW}`}
          ><input
            type="color"
            aria-label="Custom colour"
            value=${this.custom}
            @input=${(e: Event) => this.emit('custom', { color: (e.target as HTMLInputElement).value })}
        /></label>`
      : null
    const auto = this.auto
      ? html`<button
          type="button"
          class="sw ring ${on('') ? 'on' : ''}"
          title="Automatic"
          aria-label="Automatic"
          aria-pressed=${on('') ? 'true' : 'false'}
          style=${`--c:var(--mini-swatch-auto, ${ring})`}
          @click=${() => this.emit('pick', { value: null })}
        ></button>`
      : null
    const swatches = colors.map(
      (c) =>
        html`<button
          type="button"
          class="sw ${on(c.key) ? 'on' : ''}"
          title=${c.label}
          aria-label=${c.label}
          aria-pressed=${on(c.key) ? 'true' : 'false'}
          style=${`--c:${c.color}`}
          @click=${() => this.emit('pick', { value: c.key })}
        ></button>`,
    )
    const none = this.none
      ? html`<button
          type="button"
          class="sw none ${this.noneOn ? 'on' : ''}"
          title=${this.none}
          aria-label=${this.none}
          aria-pressed=${this.noneOn ? 'true' : 'false'}
          @click=${() => this.emit('none')}
        ></button>`
      : null
    if (this.columns > 0)
      return html`${custom || auto || none ? html`<div class="row">${custom}${auto}${none}</div>` : null}
        <div class="grid" style=${`--cols:${this.columns}`} @keydown=${this.#onGridKey}>${swatches}</div>`
    return html`${custom ? html`${custom}<span class="sep" part="sep"></span>` : null}${auto}${swatches}${
      none ? html`<span class="sep" part="sep"></span>${none}` : null
    }`
  }
}

define('mini-swatches', Swatches)
