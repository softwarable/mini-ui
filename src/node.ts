// <mini-node>: one node, the same element in every app: a map node, an outline or column row, a board card,
// a calendar item. It draws what it is given and reports what the person did; the app keeps the data, the selection,
// the position and the size (set on the element), and decides what each event means.
//
// Content (properties)
//   title, note           the title (a <mini-title>) and the note (a <mini-note>)
//   note-format           markdown (default) or plain
//   icon                  an icon (an item icon's name from icons.ts, or a Lucide icon)
//   color                 a palette key ("blue-4") or "#rrggbb": the node's colour (--mini-node-color)
//   marker                none (default), bullet, number (.number), check (.status: todo, doing, done; check-label:
//                         what it says instead of "To do (click for doing)", to a screen reader and as its tooltip), or icon
//                         (marker-icon: what kind of item it is, before the item's own icon; a click sends marker)
//   .overline .badges .subline .chips   the four regions: what the app gives (Chip), in order
//                         overline: above the title (or on its border); badges: at the end of the title row, on the
//                         right (a date, a priority); subline: under the title; chips: at the bottom, under the note
//                         (links, tags; a chip with href is a link)
// Look (attributes)
//   layout                stack (default: a card), inline (a row, the colour as a bar on the left), center
//   size                  regular (default), compact
//   overline-border       the overline sits on the top border (tags, say); otherwise it's over the title, and
//                         the marker and icon line up with the title (--mini-node-overline-h: the overline's height)
//   title-view            full (default: wraps), line (one line, cut: a row in a list), flow (wraps, and runs on
//                         under the badges, which sit at the top right; as full while the title is edited)
//   note-view             full (default), line (one line, cut), clamp (as formatted, cut after a few lines:
//                         --mini-note-lines, default 3), none (hidden unless it's being edited)
//   tint                  a background in the node's colour; clear: no background or border
//   flush                 no card at all (no border, background or padding): a row in a list the app draws
//   selected              drawn selected (selecting is the app's)
// Editing (properties the app sets; the node never changes them itself)
//   editable              may be edited at all
//   state                 preview | edit; editing: title (default) | note, where the caret is in edit
//   note-open             show the note's editor in edit even when the note is empty (after Shift+Enter)
//   click-switch          in edit, a single click on the title or the note (the one not being typed in) asks for
//                         the caret there (`edit`): in the title at the pointer, in the note at its end; without it,
//                         that takes a double-click
//   edit-text, .parser, select   passed to the title (see title.ts)
//   note-omit             passed to the note as omit: commands left out of its toolbar ("check")
//   note-editor, note-toolbar, note-enter   passed to the note: rich (default, formatted as you type, its
//                         toolbar floating above this node) or text; the toolbar top, bottom, docked or none
//
// Slots: start (before the marker), end (end of the title row), below (under the chips), overlay (over the node,
// placed by the app: resize and link handles). Parts: card, title, note, icon, marker, chip, overline, badges,
// subline, chips.
//
// Events (they bubble and leave the shadow root): the title's and the note's (edit, input, commit, cancel,
// note-open, leave, change: see title.ts and note.ts), and
//   status { status, next }   the checkbox was clicked; next is the usual next state (Shift/⌘: straight to done)
//   marker { icon }           an icon marker was clicked
//   chip { chip, region }     a chip was clicked: the app decides (a tag filters, a date opens its picker)
//   edit { part: 'title' }    a double-click on the node outside its title, note and controls
import { formatWhen, type TitleParser, type When } from './lib/when'
import { type CheckState, check3, clickedTo } from './check'
import { colorCss } from './palette'
import { ArrowRight } from './generated/lucide'
import { Component, css, define, html, signal } from 'mini'
import { type IconRef, icon } from './icons'
import { preloadEditor } from './note'
import { checks } from './check-styles'
import { base } from './styles'
import './title'
import type { EditState, SelectAt } from './title'

export type NodeLayout = 'stack' | 'inline' | 'center'
export type NodeMarker = 'none' | 'bullet' | 'number' | 'check' | 'icon'
export type NodeRegion = 'overline' | 'badges' | 'subline' | 'chips'
export type ChipTone = 'soon' | 'overdue' | 'done' | 'accent'

/** What goes in a region (a badge on the right, a chip at the bottom, a tag on the border): a label, with an optional
 *  icon and tone. `kind` and `id` say what it is to the app (a tag, a date, a link to another node) and come back in
 *  the chip event. `href` makes it a link that opens (http, https or mailto only), in a new tab. Look: chip (default),
 *  outline (on a surface: the border's tags), link (outlined in the colour), text. */
export interface Chip {
  label: string
  icon?: IconRef | null
  tone?: ChipTone | null
  kind?: string
  id?: string
  href?: string
  look?: 'chip' | 'outline' | 'link' | 'text'
  title?: string
  /** Only a label: not a button, so it can't be clicked or reached with Tab (a row that is itself the control). */
  inert?: boolean
}

const SAFE_URL = /^(https?:|mailto:)/i

/** A list of tags as chips ("#ux"). Without a look, the region decides (outlined on the border). */
export const tagChips = (tags: readonly string[] | null | undefined, look?: Chip['look']): Chip[] =>
  (tags ?? []).map((t) => ({ label: `#${t}`, kind: 'tag', id: t, ...(look ? { look } : {}) }))

/** A date, range or time span as a chip, written the same way in every app ("Nov 20 – Dec 2", "Today 9:00"). */
export const dateChip = (when: When, o: { tone?: ChipTone | null; look?: Chip['look']; now?: Date } = {}): Chip => ({
  label: formatWhen(when, o.now),
  kind: 'date',
  id: when.end ? `${when.start}/${when.end}` : when.start,
  tone: o.tone ?? null,
  ...(o.look ? { look: o.look } : {}),
})

/** A link: to another node (`id`, the app follows it from the chip event) or to a page (`href`): "→ CloudFlare". */
export const linkChip = (label: string, to: { id?: string; href?: string } = {}): Chip => ({
  label,
  icon: ArrowRight,
  kind: 'link',
  look: 'link',
  ...to,
})

/** A line of text as a region's only chip (an eyebrow, a path). */
export const textChip = (label: string, kind = 'text'): Chip => ({ label, kind, look: 'text' })

export class UiNode extends Component {
  static override props = {
    title: { type: String, default: '' },
    note: { type: String, default: '' },
    noteFormat: { type: String, default: 'markdown' },
    icon: { type: String, default: '' },
    color: { type: String, default: '' },
    marker: { type: String, default: 'none', reflect: true },
    number: { type: Number, default: 0 },
    markerIcon: { type: String, default: '' },
    status: { type: String, default: 'todo' },
    overline: { type: Array, attribute: false, default: () => [] },
    badges: { type: Array, attribute: false, default: () => [] },
    subline: { type: Array, attribute: false, default: () => [] },
    chips: { type: Array, attribute: false, default: () => [] },
    layout: { type: String, default: 'stack', reflect: true },
    size: { type: String, default: 'regular', reflect: true },
    overlineBorder: { type: Boolean, reflect: true },
    titleView: { type: String, default: 'full', reflect: true },
    noteView: { type: String, default: 'full', reflect: true },
    tint: { type: Boolean, reflect: true },
    clear: { type: Boolean, reflect: true },
    flush: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    editable: { type: Boolean, reflect: true },
    state: { type: String, default: 'preview', reflect: true },
    editing: { type: String, default: 'title' },
    noteOpen: Boolean,
    checkLabel: { type: String, default: '' },
    clickSwitch: Boolean,
    editText: { type: String, default: '' },
    placeholder: { type: String, default: 'Untitled' },
    select: { type: String, default: 'end' },
    parser: { type: Object, attribute: false },
    noteEditor: { type: String, default: 'rich' },
    noteToolbar: { type: String, default: '' },
    noteOmit: { type: String, default: '' },
    noteEnter: { type: String, default: 'commit' },
  }
  declare title: string
  declare note: string
  declare noteFormat: 'markdown' | 'plain'
  declare icon: IconRef | ''
  declare color: string
  declare marker: NodeMarker
  declare number: number
  declare markerIcon: IconRef | ''
  declare status: CheckState
  declare overline: Chip[]
  declare badges: Chip[]
  declare subline: Chip[]
  declare chips: Chip[]
  declare layout: NodeLayout
  declare size: 'regular' | 'compact'
  declare overlineBorder: boolean
  declare titleView: 'full' | 'line' | 'flow'
  declare noteView: 'full' | 'line' | 'clamp' | 'none'
  declare tint: boolean
  declare clear: boolean
  declare flush: boolean
  declare selected: boolean
  declare editable: boolean
  declare state: EditState
  declare editing: 'title' | 'note'
  declare noteOpen: boolean
  declare checkLabel: string
  declare clickSwitch: boolean
  declare editText: string
  declare placeholder: string
  declare select: SelectAt
  declare parser: TitleParser | null
  declare noteEditor: 'rich' | 'text'
  declare noteToolbar: '' | 'top' | 'bottom' | 'docked' | 'none' | boolean
  declare noteOmit: string
  declare noteEnter: 'commit' | 'newline'

  static override styles =
    base +
    checks +
    css`
      :host {
        --c: var(--mini-node-color, var(--mini-accent));
        position: relative;
        display: block;
        min-width: 0;
        color: var(--mini-text);
      }
      [hidden] {
        display: none !important;
      }
      .card {
        position: relative;
        display: block;
        min-width: 0;
        padding: var(--mini-node-pad, 10px 14px);
        border: 1px solid var(--mini-node-border, var(--mini-border));
        border-radius: var(--mini-node-radius, 12px);
        background: var(--mini-node-bg, var(--mini-surface));
      }
      .card.colored {
        border-color: var(--mini-node-border, color-mix(in srgb, var(--c) 40%, var(--mini-border)));
      }
      :host([tint]) .card {
        background: var(--mini-node-bg, color-mix(in srgb, var(--c) 13%, var(--mini-surface)));
      }
      :host([size='compact']) .card {
        padding: var(--mini-node-pad, 6px 10px);
        border-radius: var(--mini-node-radius, 8px);
      }
      :host([layout='inline']) .card {
        border-radius: var(--mini-node-radius, 8px);
        border-left: 4px solid var(--c);
        padding: var(--mini-node-pad, 8px 12px);
      }
      /* the lead column (start slot, marker, icon) beside the title; everything under the title lines up with it */
      .main {
        display: flex;
        align-items: flex-start;
        min-width: 0;
      }
      .main.lead-on {
        gap: var(--mini-node-lead-gap, 8px);
      }
      .main:not(.lead-on) .lead {
        display: none;
      }
      .lead {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: var(--mini-node-lead-width, 0);
        gap: 8px;
        height: var(--mini-node-title-lh, calc(var(--mini-node-title-size, 14.5px) * 1.3));
      }
      /* with an overline over the title, the lead lines up with the title */
      .main.over .lead {
        margin-top: calc(var(--mini-node-overline-h, 16px) + var(--mini-node-gap, 3px));
      }
      :host([size='compact']) .lead {
        gap: 6px;
        height: var(--mini-node-title-lh, calc(var(--mini-node-title-size, 13px) * 1.3));
      }
      .body {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: var(--mini-node-gap, 3px);
        min-width: 0;
      }
      :host([size='compact']) .body {
        gap: var(--mini-node-gap, 1px);
      }
      :host([layout='center']) .main {
        justify-content: center;
      }
      :host([layout='center']) .body {
        flex: 0 1 auto;
        align-items: center;
        text-align: center;
      }
      :host([layout='center']) .row {
        justify-content: center;
      }
      :host([clear]) .card {
        background: none;
        border-color: transparent;
        padding-inline: 2px;
      }
      /* a list row: the row shows it's being edited, so its fields have no ring (an app can set them back) */
      :host([flush]) {
        --mini-edit-ring: transparent;
        --mini-edit-bg: transparent;
      }
      :host([flush]) .card {
        padding: var(--mini-node-pad, 0);
        border: 0;
        border-radius: 0;
        background: none;
      }
      :host([flush][selected]) .card {
        margin-inline: -8px;
        padding-inline: 8px;
        border-radius: 8px;
        background: var(--mini-node-selected-bg, var(--mini-surface-muted));
        box-shadow: none;
      }
      :host([selected]:not([flush])) .card {
        box-shadow:
          0 0 0 2px var(--mini-bg),
          0 0 0 4px var(--mini-node-ring, var(--mini-accent));
      }
      .row {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      /* flow: the badges float at the top right and the title's lines run on under them */
      .row.flow {
        display: block;
      }
      .row.flow > .badges {
        float: right;
        margin: var(--mini-node-badges-flow-margin, 1px 0 0 8px);
      }
      .title {
        flex: 1 1 auto;
        min-width: 0;
        font-size: var(--mini-node-title-size, var(--mini-text-md));
        font-weight: var(--mini-node-title-weight, 600);
        line-height: var(--mini-node-title-lh, 1.3);
      }
      :host([size='compact']) .title {
        font-size: var(--mini-node-title-size, var(--mini-text-sm));
      }
      :host([layout='center']) .title {
        flex: 0 1 auto;
      }
      .done .title::part(text) {
        text-decoration: line-through;
        color: var(--mini-text-muted);
      }
      .icon {
        flex: none;
        display: inline-flex;
        color: var(--mini-node-icon-color, var(--c));
      }
      .note {
        font-size: var(--mini-node-note-size, var(--mini-text-sm));
        line-height: 1.45;
        color: var(--mini-node-note-color, var(--mini-text-muted));
      }
      .region {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
        min-width: 0;
      }
      .badges {
        flex: none;
        flex-wrap: nowrap;
      }
      .subline {
        font-size: var(--mini-text-xs);
        color: var(--mini-text-muted);
      }
      .chips {
        margin-top: 4px;
      }
      .overline.border {
        position: absolute;
        top: -10px;
        left: 10px;
        flex-wrap: nowrap;
      }
      :host([overline-border]) .card {
        margin-top: 8px;
      }
      /* tags on the border: the first row starts below them */
      .card.ob {
        padding-top: var(--mini-node-pad-top, 17px);
      }
      :host([size='compact']) .card.ob {
        padding-top: var(--mini-node-pad-top, 13px);
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        max-width: 100%;
        padding: 1px 7px;
        border: 0;
        border-radius: 999px;
        background: var(--mini-chip-bg, var(--mini-fill-strong));
        color: var(--mini-chip-color, color-mix(in srgb, var(--mini-text) 80%, var(--mini-surface)));
        font: var(--mini-weight-semibold) var(--mini-text-2xs)/16px var(--mini-font-ui);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
      }
      .chip.outline {
        padding: 0 7px;
        background: var(--mini-surface);
        border: 1px solid color-mix(in srgb, var(--c) 35%, var(--mini-border));
      }
      a.chip {
        text-decoration: none;
      }
      .chip.inert {
        cursor: inherit;
      }
      .chip.link {
        padding: 0 8px;
        background: none;
        border: 1.5px solid color-mix(in srgb, var(--mini-chip-link, var(--c)) 60%, transparent);
        color: var(--mini-chip-link, var(--c));
        font-size: var(--mini-text-xs);
      }
      .chip.link:hover {
        background: color-mix(in srgb, var(--mini-chip-link, var(--c)) 12%, transparent);
      }
      .chip.text {
        padding: 0;
        background: none;
        border-radius: 3px;
        font-size: var(--mini-text-xs);
      }
      .subline .chip.text {
        font: inherit;
      }
      .chip.soon {
        background: color-mix(in srgb, var(--mini-warn, #d97706) 16%, var(--mini-surface));
        color: color-mix(in srgb, var(--mini-warn, #d97706) 75%, var(--mini-text));
      }
      .chip.overdue {
        background: color-mix(in srgb, var(--mini-danger, #dc2626) 14%, var(--mini-surface));
        color: color-mix(in srgb, var(--mini-danger, #dc2626) 80%, var(--mini-text));
      }
      .chip.accent {
        background: color-mix(in srgb, var(--c) 16%, var(--mini-surface));
        color: color-mix(in srgb, var(--c) 75%, var(--mini-text));
      }
      .chip.done {
        text-decoration: line-through;
      }
      .chip.text.soon,
      .chip.text.overdue,
      .chip.text.accent {
        background: none;
      }
      .chip:focus-visible {
        outline: 2px solid var(--mini-accent);
        outline-offset: 1px;
      }
      .overline .chip.text {
        text-transform: uppercase;
        letter-spacing: 0.03em;
        font-size: var(--mini-text-2xs);
        color: var(--c);
      }
      .bullet {
        flex: none;
        width: 8px;
        height: 8px;
        margin: 0 3px;
        border-radius: 50%;
        background: var(--c);
      }
      .number {
        flex: none;
        display: grid;
        place-items: center;
        min-width: 22px;
        height: 22px;
        padding: 0 4px;
        border-radius: 6px;
        background: color-mix(in srgb, var(--c) 14%, var(--mini-surface));
        color: var(--c);
        font-size: var(--mini-text-xs);
        font-weight: var(--mini-weight-bold);
      }
      .mk-icon {
        flex: none;
        display: inline-grid;
        place-items: center;
        padding: 0;
        border: 0;
        background: none;
        color: var(--c);
        cursor: pointer;
      }
      .mk-icon:focus-visible {
        outline: 2px solid var(--mini-accent);
        outline-offset: 2px;
        border-radius: 4px;
      }
      .mini-check3 {
        --mini-check-line: var(--c);
        --mini-check-done: var(--c);
        --mini-check-doing: var(--c);
      }
      :host([size='compact']) .mini-check3 {
        --mini-check-size: 15px;
      }
      ::slotted([slot='overlay']) {
        position: absolute;
      }
    `

  override render() {
    const c = this.color ? colorCss(this.color) : ''
    if (c) this.style.setProperty('--mini-node-color', c)
    else this.style.removeProperty('--mini-node-color')
    const edit = this.editable && this.state === 'edit'
    const titleState = edit && this.editing !== 'note' ? 'edit' : 'preview'
    const noteState = edit && this.editing === 'note' ? 'edit' : 'preview'
    const showNote = noteState === 'edit' || (edit && this.noteOpen) || (!!this.note && this.noteView !== 'none')
    const done = this.marker === 'check' && this.status === 'done'
    const compact = this.size === 'compact'
    const ob = this.overlineBorder && this.overline?.length > 0
    const markerHtml = this.#marker()
    const flow = this.titleView === 'flow' && titleState !== 'edit'
    const lead =
      !!markerHtml || !!this.icon || this.#startSlotted.value || !!this.querySelector(':scope > [slot="start"]')
    // an overline over the title (not on the border): the marker and the icon line up with the title, under it
    const over = !this.overlineBorder && this.overline?.length > 0
    return html`<div class="card ${done ? 'done' : ''} ${c ? 'colored' : ''} ${ob ? 'ob' : ''}" part="card" @dblclick=${this.#dbl}>
      ${this.overlineBorder ? this.#region('overline', 'border') : null}
      <div class="main ${lead ? 'lead-on' : ''} ${over ? 'over' : ''}">
        <span class="lead">
          <slot name="start" @slotchange=${(e: Event) => (this.#startSlotted.value = (e.target as HTMLSlotElement).assignedNodes().length > 0)}></slot>
          ${markerHtml}
          ${this.icon ? html`<span class="icon" part="icon">${icon(this.icon, compact ? 13 : 15)}</span>` : null}
        </span>
        <div class="body">
          ${this.overlineBorder ? null : this.#region('overline')}
          <div class="row ${flow ? 'flow' : ''}">
            ${flow ? this.#region('badges') : null}
            <mini-title
              class="title"
              part="title"
              .value=${this.title}
              .editText=${this.editText}
              .placeholder=${this.placeholder}
              .editable=${this.editable}
              .state=${titleState}
              .select=${this.select}
              .parser=${this.parser ?? null}
              .line=${this.titleView === 'line'}
              .clickEdit=${edit && this.clickSwitch}
            ></mini-title>
            ${flow ? null : this.#region('badges')}
            <slot name="end"></slot>
          </div>
          ${this.#region('subline')}
          ${
            showNote
              ? html`<mini-note
                  class="note"
                  part="note"
                  .value=${this.note}
                  .format=${this.noteFormat}
                  .editable=${this.editable}
                  .state=${noteState}
                  .enter=${this.noteEnter}
                  .editor=${this.noteEditor}
                  .toolbar=${this.noteToolbar}
                  .omit=${this.noteOmit}
                  .line=${this.noteView === 'line' && noteState !== 'edit'}
                  .clamp=${this.noteView === 'clamp' && noteState !== 'edit'}
                  .clickEdit=${edit && this.clickSwitch}
                ></mini-note>`
              : null
          }
          ${this.#region('chips')}
          <slot name="below"></slot>
        </div>
      </div>
      <slot name="overlay"></slot>
    </div>`
  }

  override updated() {
    // editing: the note's editor loads now, so Shift+Enter into the note is instant
    if (this.editable && this.state === 'edit')
      preloadEditor(this.noteFormat !== 'plain' && this.noteEditor !== 'text', true)
  }

  /** Something is in the start slot (the outline's arrow): the lead column shows. */
  #startSlotted = signal(false)

  #region(r: NodeRegion, extra = '') {
    const chips = this[r]
    if (!chips?.length) return null
    return html`<div class="region ${r} ${extra}" part=${r}>
      ${chips.map((chip) => {
        const cls = `chip ${chip.look ?? (r === 'overline' && this.overlineBorder ? 'outline' : '')} ${chip.tone ?? ''}`
        const click = () => this.emit('chip', { chip, region: r })
        const inner = html`${chip.icon ? icon(chip.icon, 11) : null}${chip.label}`
        if (chip.inert)
          return html`<span class=${`${cls} inert`} part="chip" title=${chip.title ?? null} data-kind=${chip.kind ?? null}
            >${inner}</span>`
        return chip.href && SAFE_URL.test(chip.href)
          ? html`<a class=${cls} part="chip" href=${chip.href} target="_blank" rel="noopener noreferrer"
              title=${chip.title ?? null} data-kind=${chip.kind ?? null} @click=${click}>${inner}</a>`
          : html`<button type="button" class=${cls} part="chip" title=${chip.title ?? null}
              data-kind=${chip.kind ?? null} @click=${click}>${inner}</button>`
      })}
    </div>`
  }

  #marker() {
    if (this.marker === 'bullet') return html`<span class="bullet" part="marker"></span>`
    if (this.marker === 'number') return html`<span class="number" part="marker">${this.number}</span>`
    if (this.marker === 'icon')
      return this.markerIcon
        ? html`<button type="button" class="mk-icon" part="marker" aria-label="Marker"
            @click=${(e: MouseEvent) => {
              e.stopPropagation()
              this.emit('marker', { icon: this.markerIcon })
            }}>${icon(this.markerIcon, this.size === 'compact' ? 14 : 16)}</button>`
        : null
    if (this.marker !== 'check') return null
    const status = this.status
    return check3(status, {
      label: this.checkLabel || undefined,
      title: this.checkLabel || undefined,
      onClick: (e: MouseEvent) => {
        e.stopPropagation()
        this.emit('status', { status, next: clickedTo(status, e) })
      },
    })
  }

  #dbl = (e: MouseEvent) => {
    const path = e.composedPath()
    if (path.some((t) => t instanceof Element && /^(UI-TITLE|UI-NOTE|BUTTON|SLOT)$/.test(t.tagName))) return
    if (path.some((t) => t instanceof HTMLElement && t.slot && t.parentElement === this)) return // the app's own
    if (this.editable) this.emit('edit', { part: 'title' })
  }
}

define('mini-node', UiNode)
