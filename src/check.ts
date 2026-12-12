// A checkbox with three states: to do (empty), doing (a dash), done (a check). A click moves it on:
// to do → doing → done → to do; with Shift, ⌘ or Ctrl, straight to done (clickedTo). What a click means beyond the
// state (a repeating task moving to its next date, a parent checking what's under it) is the app's own work.
// Drawn by the kit (`.mini-check3`, css/check.css, which kit.css imports): a button with role="checkbox", aria-checked
// false | mixed | true. `pie`: a parent's share done (0 to 1), drawn as a pie instead of a mark.

import { html } from 'mini'
import { checkCss } from './generated/css'

/** The checkbox's styles as text, for a component's shadow root that draws one without the whole kit. */
export const check3Css: string = checkCss

export type CheckState = 'todo' | 'doing' | 'done'

export const NEXT_CHECK: Record<CheckState, CheckState> = { todo: 'doing', doing: 'done', done: 'todo' }
export const CHECK_NAME: Record<CheckState, string> = { todo: 'To do', doing: 'Doing', done: 'Done' }

/** Anything else reads as to do. */
export const asCheck = (v: unknown): CheckState => (v === 'doing' || v === 'done' ? v : 'todo')

/** What a screen reader hears: checked, mixed (doing) or not checked. */
export const ariaChecked = (s: CheckState) => (s === 'done' ? 'true' : s === 'doing' ? 'mixed' : 'false')

/** Shift-, ⌘- or Ctrl-click: straight to done (done already: to do). The click's next state. */
export const clickedTo = (now: CheckState, e: MouseEvent | KeyboardEvent): CheckState =>
  e.shiftKey || e.metaKey || e.ctrlKey ? (now === 'done' ? 'todo' : 'done') : NEXT_CHECK[now]

/** "To do (click for doing)" */
export const checkLabel = (s: CheckState) => `${CHECK_NAME[s]} (click for ${CHECK_NAME[NEXT_CHECK[s]].toLowerCase()})`

export interface CheckOptions {
  /** Its own class too (the app's, for its layout). */
  cls?: string
  /** Instead of "To do (click for doing)". */
  label?: string
  /** Instead of the state's name. */
  title?: string
  /** A parent's share done, 0 to 1: drawn as a pie (all done: the check). */
  pie?: number
  /** For a view that handles clicks in one place (data-act). */
  act?: string
  tabIndex?: number
  disabled?: boolean
  onClick?: (e: MouseEvent) => void
}

/** The checkbox, in a state. */
export function check3(state: CheckState, o: CheckOptions = {}) {
  const pie = o.pie === undefined ? null : Math.min(1, Math.max(0, o.pie))
  const cls = ['mini-check3', pie !== null && state !== 'done' ? 'pie' : '', o.cls ?? ''].filter(Boolean).join(' ')
  return html`<button type="button" class=${cls} role="checkbox" aria-checked=${ariaChecked(state)}
    aria-label=${o.label ?? checkLabel(state)} title=${o.title ?? CHECK_NAME[state]} data-act=${o.act ?? null}
    tabindex=${o.tabIndex ?? null} ?disabled=${!!o.disabled} style=${pie !== null && state !== 'done' ? `--mini-pie: ${pie}` : null}
    @click=${o.onClick}></button>`
}

/** Show a state on a checkbox already drawn (a form that keeps its value itself). */
export function showCheck(box: HTMLElement, state: CheckState) {
  box.setAttribute('aria-checked', ariaChecked(state))
  box.setAttribute('aria-label', checkLabel(state))
  box.title = CHECK_NAME[state]
}
