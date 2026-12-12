// <mini-date-picker>: a month of days to pick from. Days are text ("2026-11-21", local time), as lib/dates.ts reads them.
//
//   value              the picked day ("2026-11-21"), or a whole month ("2026-11") with month-pick
//   month              the month shown ("2026-11"); without it, the picker starts at the value's month (or today's)
//                      and moves itself. With it, ‹ › only send `month` and the app sets the next one.
//   range-start/-end   days to show as a range (a band from start to end)
//   min                days before it can't be picked
//   shortcuts          buttons under the days: [{ key: 'today', label: 'Today' }, …]; pressing one sends `shortcut`
//   month-pick         an "All of Nov" button: picks the whole month
//   clearable          a Clear button, while there's a value
//   outside            the days of the months around it fill the first and last weeks (muted; they can be picked)
//   ends-picked        both ends of the range drawn as picked, not only the value (rounded squares: the start's
//                      left side, the end's right side; the attribute, for the look)
//   long-month         the month's name in full ("November 2026", not "Nov 2026")
//
// Events: pick { value } (a day, a month, or null for Clear); shortcut { key }; month { month }.
// Colours: --mini-date-picked-bg / --mini-date-picked-color (default: the accent, white), --mini-date-range-bg.
// Sizes: --mini-date-cell (a day's width, 38px; 1fr fills the width given), --mini-date-cell-height (34px); --mini-date-foot-basis (0%: the buttons
// under the days share the width equally; auto: each as wide as its label, wrapping onto more lines).
import { isMonthOnly, monthName, toDate, ym, ymd } from './lib/dates'
import { ChevronLeft, ChevronRight } from './generated/lucide'
import { Component, css, define, html, signal } from 'mini'
import { nodeIcon as icon } from './lib/svg'
import { base, buttons } from './styles'

export interface DateShortcut {
  key: string
  label: string
}

const fMonthYear = new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' })
const fLongMonthYear = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const addMonths = (month: string, n: number) => {
  const d = toDate(month)
  return ym(new Date(d.getFullYear(), d.getMonth() + n, 1))
}

export class DatePicker extends Component {
  static override props = {
    value: { type: String, default: '' },
    month: { type: String, default: '' },
    rangeStart: { type: String, default: '' },
    rangeEnd: { type: String, default: '' },
    min: { type: String, default: '' },
    shortcuts: { type: Array, default: null },
    monthPick: Boolean,
    clearable: Boolean,
    outside: Boolean,
    endsPicked: Boolean,
    longMonth: Boolean,
  }
  declare value: string
  declare month: string
  declare rangeStart: string
  declare rangeEnd: string
  declare min: string
  declare shortcuts: DateShortcut[] | null
  declare monthPick: boolean
  declare clearable: boolean
  declare outside: boolean
  declare endsPicked: boolean
  declare longMonth: boolean

  static override styles =
    base +
    buttons +
    css`
      :host {
        display: block;
        font-size: var(--mini-text-sm);
        line-height: 1.4;
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 4px;
      }
      .head b {
        font-size: var(--mini-text-base);
      }
      .head button {
        border: 0;
        background: transparent;
        width: 30px;
        min-width: 0;
        height: 30px;
        padding: 0;
        display: grid;
        place-items: center;
      }
      .head button:hover {
        background: var(--mini-surface-muted);
      }
      .days {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, var(--mini-date-cell, 38px)));
        row-gap: 2px;
      }
      .wd {
        font-size: var(--mini-text-2xs);
        color: var(--mini-text-muted);
        text-align: center;
        font-weight: var(--mini-weight-semibold);
        padding: 4px 0;
      }
      .d {
        border: 0;
        background: transparent;
        height: var(--mini-date-cell-height, 34px);
        min-width: 0;
        padding: 0;
        border-radius: 0;
        font-variant-numeric: tabular-nums;
        font-weight: var(--mini-weight-medium);
      }
      .d:not(.sel):not(:disabled):hover {
        background: var(--mini-surface-muted);
        border-radius: 17px;
      }
      .d.rng {
        background: var(--mini-date-range-bg, var(--mini-accent-soft));
      }
      .d.rs {
        border-top-left-radius: 17px;
        border-bottom-left-radius: 17px;
      }
      .d.re {
        border-top-right-radius: 17px;
        border-bottom-right-radius: 17px;
      }
      .d.out {
        color: var(--mini-text-muted);
        opacity: 0.55;
      }
      .d.today {
        color: var(--mini-accent);
        font-weight: var(--mini-weight-bold);
      }
      .d.sel,
      .d.sel:hover {
        background: var(--mini-date-picked-bg, var(--mini-accent));
        color: var(--mini-date-picked-color, #fff);
        border-radius: 17px;
      }
      /* a picked end of a range joins the band: flat on the band's side */
      .d.sel.rs:not(.re),
      .d.sel.rs:not(.re):hover {
        border-radius: 17px 0 0 17px;
      }
      .d.sel.re:not(.rs),
      .d.sel.re:not(.rs):hover {
        border-radius: 0 17px 17px 0;
      }
      /* ends-picked: rounded squares; the range's start rounded on the left, its end on the right, the band between */
      :host([ends-picked]) .d:not(.sel):not(:disabled):hover,
      :host([ends-picked]) .d.sel,
      :host([ends-picked]) .d.sel:hover {
        border-radius: 10px;
      }
      :host([ends-picked]) .d.rs:not(.re),
      :host([ends-picked]) .d.rs:not(.re):hover {
        border-radius: 10px 0 0 10px;
      }
      :host([ends-picked]) .d.re:not(.rs),
      :host([ends-picked]) .d.re:not(.rs):hover {
        border-radius: 0 10px 10px 0;
      }
      .d:disabled {
        opacity: 0.28;
        cursor: default;
      }
      .foot {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px solid var(--mini-border);
      }
      .foot button {
        flex: 1 1 var(--mini-date-foot-basis, 0%);
        background: var(--mini-surface-muted);
        border: 0;
        height: 32px;
        font-size: var(--mini-text-sm);
        padding: 0 6px;
        white-space: nowrap;
      }
      .foot button.sel {
        background: var(--mini-date-picked-bg, var(--mini-accent));
        color: var(--mini-date-picked-color, #fff);
      }
      .foot button.clear {
        color: #dc2626;
      }
      /* a finger: ‹ › and the days 40px (an app's own day height if taller), the buttons under them 44px */
      @media (pointer: coarse) {
        .head button {
          width: var(--mini-tool-size);
          height: var(--mini-tool-size);
        }
        .d {
          height: max(var(--mini-date-cell-height, 34px), var(--mini-tool-size));
        }
        .d:not(.sel):not(:disabled):hover,
        .d.sel,
        .d.sel:hover {
          border-radius: calc(var(--mini-tool-size) / 2);
        }
        .d.rs {
          border-top-left-radius: calc(var(--mini-tool-size) / 2);
          border-bottom-left-radius: calc(var(--mini-tool-size) / 2);
        }
        .d.re {
          border-top-right-radius: calc(var(--mini-tool-size) / 2);
          border-bottom-right-radius: calc(var(--mini-tool-size) / 2);
        }
        .d.sel.rs:not(.re),
        .d.sel.rs:not(.re):hover {
          border-radius: calc(var(--mini-tool-size) / 2) 0 0 calc(var(--mini-tool-size) / 2);
        }
        .d.sel.re:not(.rs),
        .d.sel.re:not(.rs):hover {
          border-radius: 0 calc(var(--mini-tool-size) / 2) calc(var(--mini-tool-size) / 2) 0;
        }
        .foot button {
          height: var(--mini-control-h);
        }
      }
    `

  /** The month on show when the app doesn't set `month`. */
  #own = signal('')

  #shown(): string {
    return this.month || this.#own.value || (this.value ? this.value.slice(0, 7) : ym(new Date()))
  }

  #go(delta: number) {
    const next = addMonths(this.#shown(), delta)
    if (!this.month) this.#own.value = next
    this.emit('month', { month: next })
  }

  override render() {
    const month = this.#shown()
    const first = toDate(month)
    const y = first.getFullYear()
    const m = first.getMonth()
    const blanks = first.getDay()
    const count = new Date(y, m + 1, 0).getDate()
    const today = ymd(new Date())
    // a day of this month (n: 1…count), or of the months around it (n below 1 or past count: outside)
    const day = (n: number) => {
      const date = new Date(y, m, n)
      const v = ymd(date)
      const out = n < 1 || n > count
      const inRange = this.rangeStart && this.rangeEnd && v >= this.rangeStart && v <= this.rangeEnd
      const end = this.endsPicked && inRange && (v === this.rangeStart || v === this.rangeEnd)
      const cls = [
        out && 'out',
        v === today && 'today',
        inRange && 'rng',
        inRange && v === this.rangeStart && 'rs',
        inRange && v === this.rangeEnd && 're',
        (v === this.value || end) && 'sel',
      ]
        .filter(Boolean)
        .join(' ')
      return html`<button
        type="button"
        class="d ${cls}"
        ?disabled=${!!this.min && v < this.min}
        @click=${() => this.emit('pick', { value: v })}
      >
        ${date.getDate()}
      </button>`
    }
    const pickedMonth = isMonthOnly(this.value) && this.value === month
    const foot = [
      ...(this.shortcuts ?? []).map(
        (s) => html`<button type="button" @click=${() => this.emit('shortcut', { key: s.key })}>${s.label}</button>`,
      ),
      this.monthPick
        ? html`<button type="button" class=${pickedMonth ? 'sel' : ''} @click=${() => this.emit('pick', { value: month })}>
            ${`All of ${monthName(m)}`}
          </button>`
        : null,
      this.clearable && this.value
        ? html`<button type="button" class="clear" @click=${() => this.emit('pick', { value: null })}>Clear</button>`
        : null,
    ].filter(Boolean)
    return html`<div class="head">
        <button type="button" title="Previous month" aria-label="Previous month" @click=${() => this.#go(-1)}>
          ${icon(ChevronLeft, 16)}
        </button>
        <b>${(this.longMonth ? fLongMonthYear : fMonthYear).format(first)}</b>
        <button type="button" title="Next month" aria-label="Next month" @click=${() => this.#go(1)}>
          ${icon(ChevronRight, 16)}
        </button>
      </div>
      <div class="days">
        ${WEEKDAYS.map((w) => html`<span class="wd">${w}</span>`)}
        ${
          this.outside
            ? Array.from({ length: blanks }, (_, i) => day(i - blanks + 1))
            : Array.from({ length: blanks }, () => html`<span></span>`)
        }
        ${Array.from({ length: count }, (_, i) => day(i + 1))}
        ${this.outside ? Array.from({ length: (7 - ((blanks + count) % 7)) % 7 }, (_, i) => day(count + i + 1)) : null}
      </div>
      ${foot.length ? html`<div class="foot">${foot}</div>` : null}`
  }
}

define('mini-date-picker', DatePicker)
