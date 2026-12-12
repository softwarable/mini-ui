// The demo's <mini-title>, <mini-add-row> and <mini-note> sections, each used the way an app would: state in
// signals, the events applied to its own data.
import { titleParser } from '../test/title-parser'
import '../src/add-row'
import '../src/note'
import '../src/title'
import { html, signal } from 'mini'

type Section = (id: string, title: string, intro: unknown, body: unknown) => unknown
type Demo = (title: string, names: string, body: unknown, note?: unknown) => unknown

const detail = <T>(e: Event) => (e as CustomEvent<T>).detail

const listName = signal('Reading list')
const listEditing = signal(false)
const added = signal<string[]>([])
const addParser = titleParser()
const noteText = signal('**Agenda**\n- [x] owners\n- [ ] first dates\n\nSee [the brief](https://example.com).')
const noteEditing = signal(false)

export function editingSections(section: Section, demo: Demo) {
  return html`${section(
    'mini-title',
    '<mini-title>',
    'A name edited in place, wrapping the same way in both: here, as a list’s name.',
    demo(
      'A list name',
      'value · editable · state · select="all"',
      html`<div style="font-size: 20px; font-weight: 700; max-width: 360px">
        <mini-title
          .value=${listName.value}
          editable
          select="all"
          .state=${listEditing.value ? 'edit' : 'preview'}
          @edit=${() => (listEditing.value = true)}
          @commit=${(e: Event) => {
            listName.value = detail<{ value: string }>(e).value || listName.value
            listEditing.value = false
          }}
          @cancel=${() => (listEditing.value = false)}
        ></mini-title>
      </div>`,
      'Double-click to rename. Enter or Tab saves, Esc cancels.',
    ),
  )}
  ${section(
    'mini-add-row',
    '<mini-add-row>',
    'A row to add things by typing, quiet until it’s used. The app’s own controls go at its end.',
    demo(
      'Add a task',
      'placeholder · plus="end" · .parser · slot start · @add',
      html`<div style="max-width: 420px; font-size: 14px">
        <mini-add-row
          plus="end"
          .parser=${addParser}
          @add=${(e: Event) => (added.value = [detail<{ value: string }>(e).value, ...added.value].slice(0, 5))}
          ><button slot="start" type="button" class="ghost" style="border: 0; border-right: 1px solid var(--mini-border); background: none; padding: 0 10px; color: var(--mini-text-muted)">Inbox ▾</button></mini-add-row
        >
        <ul style="margin: 8px 0 0; padding-left: 20px; color: var(--mini-text-muted)">
          ${added.value.map((t) => html`<li>${t}</li>`)}
        </ul>
      </div>`,
      'Type, with #tags and @dates (tinted), and press Enter (or the +): it’s added below and the row is ready for the next. Esc empties it.',
    ),
  )}
  ${section(
    'mini-note',
    '<mini-note>',
    'A note: markdown in preview (tasks tick without editing), and a light editor with list help, ⌘B ⌘I ⌘K and a toolbar.',
    demo(
      'Markdown',
      'value · editable · state · toolbar · @change',
      html`<div style="max-width: 420px; font-size: 14px">
        <mini-note
          .value=${noteText.value}
          editable
          toolbar
          .state=${noteEditing.value ? 'edit' : 'preview'}
          @edit=${() => (noteEditing.value = true)}
          @change=${(e: Event) => (noteText.value = detail<{ value: string }>(e).value)}
          @commit=${(e: Event) => {
            noteText.value = detail<{ value: string }>(e).value
            noteEditing.value = false
          }}
          @cancel=${() => (noteEditing.value = false)}
        ></mini-note>
      </div>`,
      'Double-click to edit. Enter saves; Shift+Enter is a new line (lists carry on); Esc cancels.',
    ),
  )}`
}
