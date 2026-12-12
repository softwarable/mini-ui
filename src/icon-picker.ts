// <mini-icon-picker>: picks an item icon from the shared catalogue. Says what was picked with a `pick` event:
// detail { icon: name } (null for Remove).
//
//   full (default)  the icons in groups, under headings, with a search box (Enter takes the first found) and Remove
//   compact         one grid, no headings, no search: for a few icons (`icons`) or one group
//   groups          only these groups, e.g. groups='["Mark","Status"]' (default: all)
//   icons           exactly these icons, in this order (instead of groups)
//   nosearch, noremove   hide the search box, the Remove button
//
// The picked icon's colours: --mini-picked-bg and --mini-picked-color (default: the accent). Sizes: --mini-icon-cell (a
// button, 40px), --mini-icon-glyph (the icon in it, 20px), --mini-icon-list-height (before it scrolls, 290px).
import { Component, css, define, html, signal } from 'mini'
import { ICON_GROUPS, ICON_WORDS, icon, iconLabel, itemIconName } from './icons'
import { base, buttons } from './styles'

export class IconPicker extends Component {
  static override props = {
    value: { type: String, default: '' },
    compact: Boolean,
    groups: { type: Array, default: null },
    icons: { type: Array, default: null },
    nosearch: Boolean,
    noremove: Boolean,
  }
  /** The icon now ('' for none). An older name is found too. */
  declare value: string
  declare compact: boolean
  declare groups: string[] | null
  declare icons: string[] | null
  declare nosearch: boolean
  declare noremove: boolean

  static override styles =
    base +
    buttons +
    css`
      :host {
        display: block;
        --cell: var(--mini-icon-cell, 40px);
      }
      input {
        font: inherit;
        font-size: var(--mini-text-sm);
        color: var(--mini-text);
        background: var(--mini-surface-muted);
        border: 1px solid transparent;
        border-radius: 8px;
        padding: 7px 9px;
        font-weight: var(--mini-weight-medium);
        outline: none;
        width: 100%;
      }
      input:focus {
        border-color: var(--mini-accent);
        background: var(--mini-surface);
      }
      .head {
        display: flex;
        gap: 8px;
        margin-bottom: 4px;
      }
      .search {
        flex: 1;
      }
      .remove {
        background: transparent; /* outlined: a muted fill made it look disabled */
        border: 1px solid var(--mini-border);
        color: var(--mini-text);
        height: auto; /* as tall as the search box beside it */
      }
      .remove:hover {
        background: var(--mini-surface-muted);
      }
      .list {
        max-height: var(--mini-icon-list-height, 290px);
        overflow: auto;
        overscroll-behavior: contain;
      }
      .group {
        font-size: var(--mini-text-2xs);
        font-weight: var(--mini-weight-bold);
        color: var(--mini-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin: 10px 4px 4px;
      }
      .icons {
        display: grid;
        grid-template-columns: repeat(auto-fill, var(--cell));
        /* as many columns as fit, spread over the full width (the spare space goes between them, not at the end) */
        justify-content: space-between;
        gap: 2px;
      }
      .icons button {
        border: 0;
        background: transparent;
        width: var(--cell);
        min-width: 0;
        height: var(--cell);
        padding: 0;
        display: grid;
        place-items: center;
        border-radius: 10px;
      }
      .icons svg {
        width: var(--mini-icon-glyph, 20px);
        height: var(--mini-icon-glyph, 20px);
      }
      .icons button:hover {
        background: var(--mini-surface-muted);
      }
      .icons button.on {
        background: var(--mini-picked-bg, var(--mini-accent-soft));
        color: var(--mini-picked-color, var(--mini-accent));
      }
      .none {
        color: var(--mini-text-muted);
        padding: 16px 4px;
      }
      /* a finger: the search box 44px tall at 16px (iOS zooms in on smaller text), the icons 40px (an app's own if bigger) */
      @media (pointer: coarse) {
        :host {
          --cell: max(var(--mini-icon-cell, 40px), var(--mini-tool-size));
        }
        input {
          min-height: var(--mini-control-h);
          font-size: var(--mini-text-input);
        }
      }
    `

  query = signal('')

  /** Focus the search box (or the first icon when there's none). */
  override focus(options?: FocusOptions) {
    this.shadowRoot?.querySelector<HTMLElement>('.search, .icons button')?.focus(options)
  }

  /** The groups to show, each with the icons the search finds. */
  #shown(): [string, string[]][] {
    const q = this.query.value.trim().toLowerCase()
    const all: [string, string[]][] = this.icons
      ? [['', this.icons.filter((n) => itemIconName(n))]]
      : ICON_GROUPS.filter(([g]) => !this.groups || this.groups.includes(g))
    return all
      .map(
        ([group, names]) =>
          [
            group,
            names.filter(
              (n) => !q || n.includes(q) || group.toLowerCase().includes(q) || (ICON_WORDS[n] ?? '').includes(q),
            ),
          ] as [string, string[]],
      )
      .filter(([, names]) => names.length)
  }

  #pick(name: string | null) {
    this.emit('pick', { icon: name })
  }

  override render() {
    const shown = this.#shown()
    const current = itemIconName(this.value)
    const search = !this.compact && !this.nosearch
    const button = (n: string) =>
      html`<button
        type="button"
        class=${current === n ? 'on' : ''}
        title=${iconLabel(n)}
        aria-label=${iconLabel(n)}
        aria-pressed=${String(current === n)}
        @click=${() => this.#pick(n)}
      >
        ${icon(n, 20)}
      </button>`
    return html`${
      search || !this.noremove
        ? html`<div class="head">
            ${
              search
                ? html`<input
                    class="search"
                    placeholder="Search icons"
                    autocomplete="off"
                    aria-label="Search icons"
                    .value=${this.query.value}
                    @input=${(e: Event) => (this.query.value = (e.target as HTMLInputElement).value)}
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key !== 'Enter') return
                      // Enter is the picker's: it must not also reach the app (which might start editing)
                      e.preventDefault()
                      e.stopPropagation()
                      const first = shown[0]?.[1][0]
                      if (first) this.#pick(first)
                    }}
                  />`
                : null
            }
            ${this.noremove ? null : html`<button type="button" class="remove" @click=${() => this.#pick(null)}>Remove</button>`}
          </div>`
        : null
    }
      <div class="list">
        ${
          !shown.length
            ? html`<div class="none">No icons match.</div>`
            : this.compact || this.icons
              ? html`<div class="icons">${shown.flatMap(([, names]) => names).map(button)}</div>`
              : shown.map(
                  ([group, names]) =>
                    html`<div class="group">${group}</div>
                      <div class="icons">${names.map(button)}</div>`,
                )
        }
      </div>`
  }
}

define('mini-icon-picker', IconPicker)
