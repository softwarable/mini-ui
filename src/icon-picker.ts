// <mini-icon-picker>: picks one of the app's icons. The app gives them in `icons`: an iconSet() (with headings, search
// words and older names) or a plain map of name -> Lucide icon. Says what was picked with a `pick` event:
// detail { icon: name } (null for Remove).
//
//   full (default)  the icons under their groups' headings, with a search box (Enter takes the first found) and Remove
//   compact         one grid, no headings, no search: for a few icons or one group
//   groups          only these groups, e.g. groups='["Mark","Status"]' (default: all)
//   nosearch, noremove   hide the search box, the Remove button
//
// The picked icon's colours: --mini-picked-bg and --mini-picked-color (default: the accent). Sizes: --mini-icon-cell (a
// button, 40px), --mini-icon-glyph (the icon in it, 20px), --mini-icon-list-height (before it scrolls, 290px).
import { Component, css, define, html, signal } from 'mini'
import type { IconNode } from './generated/lucide'
import { type IconSet, iconLabel, iconSet } from './icons'
import { controls } from './kit'

const sets = new WeakMap<object, IconSet>()
/** The icons as a set: an iconSet() as it is, a plain map made into one (once per map). */
function asSet(icons: IconSet | Record<string, IconNode> | null): IconSet | null {
  if (!icons) return null
  if (typeof (icons as IconSet).node === 'function') return icons as IconSet
  let set = sets.get(icons)
  if (!set) {
    set = iconSet(icons as Record<string, IconNode>)
    sets.set(icons, set)
  }
  return set
}

export class IconPicker extends Component {
  static override props = {
    value: { type: String, default: '' },
    compact: Boolean,
    groups: { type: Array, default: null },
    icons: { type: Object, default: null },
    nosearch: Boolean,
    noremove: Boolean,
  }
  /** The icon now ('' for none). An older name is found too (the set's `aliases`). */
  declare value: string
  declare compact: boolean
  declare groups: string[] | null
  /** The icons to pick from: an iconSet(), or a map of name -> Lucide icon. */
  declare icons: IconSet | Record<string, IconNode> | null
  declare nosearch: boolean
  declare noremove: boolean

  static override styles = [
    controls,
    css`
      :host {
        display: block;
        --cell: var(--mini-icon-cell, 40px);
      }
      .head {
        display: flex;
        gap: 8px;
        margin-bottom: 4px;
      }
      .search {
        flex: 1;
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
        cursor: pointer;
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
      /* a finger: the icons 40px (an app's own if bigger); the search box grows with the kit's .mini-field */
      @media (pointer: coarse) {
        :host {
          --cell: max(var(--mini-icon-cell, 40px), var(--mini-tool-size));
        }
      }
    `,
  ]

  query = signal('')

  /** Focus the search box (or the first icon when there's none). */
  override focus(options?: FocusOptions) {
    this.shadowRoot?.querySelector<HTMLElement>('.search, .icons button')?.focus(options)
  }

  /** The groups to show, each with the icons the search finds. */
  #shown(set: IconSet | null): [string, string[]][] {
    if (!set) return []
    const q = this.query.value.trim().toLowerCase()
    return set.groups
      .filter(([g]) => !this.groups || this.groups.includes(g))
      .map(
        ([group, names]) =>
          [
            group,
            names.filter(
              (n) =>
                set.name(n) === n &&
                (!q ||
                  iconLabel(n).includes(q) ||
                  n.includes(q) ||
                  group.toLowerCase().includes(q) ||
                  (set.words[n] ?? '').toLowerCase().includes(q)),
            ),
          ] as [string, string[]],
      )
      .filter(([, names]) => names.length)
  }

  #pick(name: string | null) {
    this.emit('pick', { icon: name })
  }

  override render() {
    const set = asSet(this.icons)
    const shown = this.#shown(set)
    const current = set?.name(this.value) ?? null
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
        ${set?.icon(n, 20)}
      </button>`
    return html`${
      search || !this.noremove
        ? html`<div class="head">
            ${
              search
                ? html`<input
                    class="mini-field sm search"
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
            ${this.noremove ? null : html`<button type="button" class="mini-btn sm remove" @click=${() => this.#pick(null)}>Remove</button>`}
          </div>`
        : null
    }
      <div class="list">
        ${
          !shown.length
            ? html`<div class="none">${this.query.value.trim() ? 'No icons match.' : 'No icons.'}</div>`
            : this.compact
              ? html`<div class="icons">${shown.flatMap(([, names]) => names).map(button)}</div>`
              : shown.map(
                  ([group, names]) =>
                    html`${group ? html`<div class="group">${group}</div>` : null}
                      <div class="icons">${names.map(button)}</div>`,
                )
        }
      </div>`
  }
}

define('mini-icon-picker', IconPicker)
