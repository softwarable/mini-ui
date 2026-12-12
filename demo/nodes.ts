// The demo's <mini-node>, <mini-title> and <mini-note> sections: a board to try editing on (the app's side done
// the way an app would: state in signals, the events applied to its own data), and every setting side by side.
import { type TitleParts, titleParser, type When } from '../test/title-parser'
import { type Chip, dateChip, linkChip, tagChips, textChip } from '../src/node'
import '../src/add-row'
import type { CheckState } from '../src/check'
import { html, signal } from 'mini'

type Section = (id: string, title: string, intro: unknown, body: unknown) => unknown
type Demo = (title: string, names: string, body: unknown, note?: unknown) => unknown
const detail = <T>(e: Event) => (e as CustomEvent<T>).detail

// ---- the try-it board: an app's own data and state ----------------------------------------------------------------

interface Item {
  id: string
  title: string
  note: string
  tags: string[]
  when: When | null
  status: CheckState
  icon: string
  color: string
}
const today = new Date()
const day = (n: number) => {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const items = signal<Item[]>([
  {
    id: 'a',
    title: 'Interview five users',
    note: '',
    tags: ['ux'],
    when: { start: day(-1) },
    status: 'doing',
    icon: '',
    color: 'blue-4',
  },
  {
    id: 'b',
    title: 'Card editing',
    note: 'Toolbar on the note.\n- [x] title\n- [ ] note',
    tags: ['v1', 'editor'],
    when: { start: day(1), end: day(4) },
    status: 'todo',
    icon: 'code',
    color: 'green-4',
  },
  {
    id: 'c',
    title: 'Launch',
    note: '',
    tags: [],
    when: { start: `${day(10)}T09:00`, end: `${day(10)}T09:45` },
    status: 'todo',
    icon: 'rocket',
    color: 'orange-4',
  },
])
const selected = signal<string | null>('b')
/** The node being edited: which item, in which view (each item shows twice: on the map and in the list). */
const editing = signal<{ id: string; view: string; part: 'title' | 'note'; noteOpen?: boolean } | null>(null)
const log = signal('Double-click a title or a note. Try “#tag” and “@fri” in a title.')
const parser = titleParser()

const update = (id: string, f: (it: Item) => Partial<Item>) =>
  (items.value = items.value.map((it) => (it.id === id ? { ...it, ...f(it) } : it)))
/** The title's parts into the item: what an app does with `parsed` on commit. */
const fromTitle = (p: TitleParts) => ({ title: p.title, tags: p.tags, when: p.when ?? null })
/** Due tone, the app's call: overdue before today, soon within two days, nothing when done. */
const tone = (it: Item) => {
  if (!it.when || it.status === 'done') return null
  const start = it.when.start.slice(0, 10)
  return start < day(0) ? 'overdue' : start <= day(2) ? 'soon' : null
}

function boardNode(it: Item, layout: 'stack' | 'inline') {
  const ed = editing.value?.id === it.id && editing.value.view === layout ? editing.value : null
  const at = { id: it.id, view: layout }
  // while the title is typed, its tags and dates are part of the text: their chips step aside
  const typing = ed?.part === 'title'
  return html`<mini-node
    layout=${layout}
    .title=${it.title}
    .note=${it.note}
    .mini-icon=${it.icon}
    .color=${it.color}
    marker="check"
    .status=${it.status}
    .overline=${layout === 'stack' && !typing ? tagChips(it.tags) : []}
    ?overline-border=${layout === 'stack'}
    .subline=${layout === 'inline' && !typing ? tagChips(it.tags, 'text') : []}
    .badges=${it.when && !typing ? [dateChip(it.when, { tone: tone(it) })] : []}
    note-view=${layout === 'inline' ? 'line' : 'full'}
    ?selected=${selected.value === it.id}
    editable
    .state=${ed ? 'edit' : 'preview'}
    .editing=${ed?.part ?? 'title'}
    .noteOpen=${!!ed?.noteOpen}
    .editText=${parser.write(it)}
    .parser=${parser}
    note-toolbar
    @click=${() => (selected.value = it.id)}
    @edit=${(e: Event) => {
      editing.value = { ...at, part: detail<{ part: 'title' | 'note' }>(e).part }
      log.value = `edit ${JSON.stringify(detail(e))}`
    }}
    @commit=${(e: Event) => {
      const d = detail<{ part: string; value: string; how: string; parsed?: TitleParts }>(e)
      if (d.part === 'title' && d.parsed) update(it.id, () => fromTitle(d.parsed as TitleParts))
      if (d.part === 'note') update(it.id, () => ({ note: d.value }))
      if (ed) editing.value = null
      log.value = `commit ${JSON.stringify(d)}`
    }}
    @cancel=${(e: Event) => {
      editing.value = null
      log.value = `cancel ${JSON.stringify(detail(e))} (this board reverts)`
    }}
    @note-open=${(e: Event) => {
      const d = detail<{ parsed?: TitleParts }>(e)
      if (d.parsed) update(it.id, () => fromTitle(d.parsed as TitleParts))
      editing.value = { ...at, part: 'note', noteOpen: true }
      log.value = `note-open ${JSON.stringify(d)}`
    }}
    @leave=${(e: Event) => {
      const d = detail<{ part: string; dir: string }>(e)
      if (d.part === 'note' && d.dir === 'up') editing.value = { ...at, part: 'title' }
      if (d.part === 'title' && d.dir === 'down' && it.note) editing.value = { ...at, part: 'note' }
      log.value = `leave ${JSON.stringify(d)}`
    }}
    @change=${(e: Event) => {
      update(it.id, () => ({ note: detail<{ value: string }>(e).value }))
      log.value = 'change (a task ticked in the note)'
    }}
    @status=${(e: Event) => {
      const d = detail<{ status: CheckState; next: CheckState }>(e)
      update(it.id, () => ({ status: d.next }))
      log.value = `status ${JSON.stringify(d)}`
    }}
    @marker=${() => (log.value = 'marker')}
    @chip=${(e: Event) => {
      const d = detail<{ chip: Chip; region: string }>(e)
      log.value = `chip ${d.region}: ${d.chip.kind} ${d.chip.id ?? d.chip.label}`
    }}
  ></mini-node>`
}

// ---- the settings gallery -----------------------------------------------------------------------------------------

const cell = (node: unknown, cap: string) => html`<div class="ks-node-cell">${node}<code>${cap}</code></div>`
const NOTE = 'Agenda, owners, first dates.'

const layouts = () => html`<div class="ks-nodes">
  ${cell(html`<mini-node .title=${'Kickoff'} .note=${NOTE} color="teal-4"></mini-node>`, 'layout="stack"')}
  ${cell(html`<mini-node layout="inline" .title=${'Kickoff'} .note=${NOTE} color="teal-4"></mini-node>`, 'layout="inline"')}
  ${cell(html`<mini-node layout="center" .title=${'Kickoff'} .note=${NOTE} color="teal-4"></mini-node>`, 'layout="center"')}
  ${cell(html`<mini-node tint .title=${'Kickoff'} .note=${NOTE} color="teal-4"></mini-node>`, 'tint')}
  ${cell(html`<mini-node clear .title=${'Kickoff'} .note=${NOTE} color="teal-4"></mini-node>`, 'clear')}
  ${cell(
    html`<mini-node size="compact" tint .title=${'Kickoff'} icon="flag" .subline=${[textChip('Nov 22 – Nov 23')]} .note=${NOTE} color="teal-4"></mini-node>`,
    'size="compact" tint · subline',
  )}
  ${cell(
    html`<mini-node layout="inline" note-view="line" .title=${'Kickoff'} .badges=${[dateChip({ start: day(1) })]} .note=${'Agenda\nOwners\nFirst dates'} color="teal-4"></mini-node>`,
    'note-view="line" · badges',
  )}
  ${cell(html`<mini-node selected .title=${'Kickoff'} .note=${NOTE} color="teal-4"></mini-node>`, 'selected')}
</div>`

const markers = () => html`<div class="ks-nodes">
  ${cell(html`<mini-node layout="inline" marker="bullet" .title=${'A bullet'} color="purple-4"></mini-node>`, 'marker="bullet"')}
  ${cell(html`<mini-node layout="inline" marker="number" .number=${2} .title=${'A number'} color="purple-4"></mini-node>`, 'marker="number"')}
  ${cell(
    html`<div class="mini-vstack" style="gap: 6px">
      ${(['todo', 'doing', 'done'] as CheckState[]).map(
        (s) =>
          html`<mini-node layout="inline" size="compact" marker="check" .status=${s} .title=${s} color="purple-4"></mini-node>`,
      )}
    </div>`,
    'marker="check" · .status',
  )}
  ${cell(html`<mini-node icon="rocket" .title=${'An icon only'} color="purple-4"></mini-node>`, 'icon')}
  ${cell(
    html`<div class="mini-vstack" style="gap: 6px">
      <mini-node layout="inline" marker="icon" marker-icon="link" icon="book-open" .title=${'A link, with its own icon'} color="purple-4"></mini-node>
      <mini-node layout="inline" marker="icon" marker-icon="flag" .title=${'A milestone'} color="purple-4"></mini-node>
    </div>`,
    'marker="icon" · marker-icon · icon',
  )}
</div>`

const regions = () => html`<div class="ks-nodes">
  ${cell(html`<mini-node .overline=${[textChip('Launch plan · Research')]} .title=${'Kickoff'} color="orange-4"></mini-node>`, 'overline (text)')}
  ${cell(html`<mini-node overline-border .overline=${tagChips(['team', 'q1'])} .title=${'Kickoff'} color="orange-4"></mini-node>`, 'overline-border · tags')}
  ${cell(
    html`<mini-node .title=${'Kickoff'} .badges=${[dateChip({ start: day(1) }, { tone: 'soon' })]} .subline=${[textChip('Room 4')]} color="orange-4"></mini-node>`,
    'badges (soon) · subline',
  )}
  ${cell(
    html`<mini-node .title=${'Kickoff'} .chips=${[...tagChips(['team']), { label: 'High', kind: 'priority', tone: 'accent' }, { label: 'Overdue', tone: 'overdue' }]} color="orange-4"></mini-node>`,
    'chips · tones',
  )}
  ${cell(
    html`<mini-node overline-border .overline=${[dateChip({ start: day(3) }, { look: 'outline' })]} .badges=${tagChips(['v1'], 'text')} marker="check" .title=${'Ship beta'} color="green-4"></mini-node>`,
    'dates on top: date on the border, tags as badges',
  )}
  ${cell(
    html`<mini-node size="compact" tint .title=${'Build v1'} icon="code" .subline=${[textChip('Nov 26 – Dec 4')]} .note=${'Core timeline\nCard editing'} note-format="plain" color="teal-4">
      <span slot="end" class="mini-badge">2</span>
    </mini-node>`,
    'slot end · plain note',
  )}
</div>`

// ---- in a list: flush rows, as the outline and the event list draw them ------------------------------------------

const outlineOpen = signal(true)
const outlineSel = signal('root')
const outline = () => html`<div class="ks-outline">
  <mini-node
    flush
    .title=${'Side projects'}
    icon="rocket"
    color="teal-4"
    .note=${'Ideas, in an outline'}
    ?selected=${outlineSel.value === 'root'}
    @click=${() => (outlineSel.value = 'root')}
  >
    <button slot="start" class="ks-chev" aria-label="Collapse" @click=${() => (outlineOpen.value = !outlineOpen.value)}>
      ${outlineOpen.value ? '▾' : '▸'}
    </button>
  </mini-node>
  ${
    outlineOpen.value
      ? html`<div class="ks-outline-kids">
          <mini-node
            flush
            marker="check"
            .status=${'doing'}
            color="red-4"
            .title=${'A puzzle game'}
            .badges=${[dateChip({ start: day(7).slice(0, 7) }, { tone: 'accent' })]}
            .subline=${tagChips(['games'], 'text')}
            .note=${'Levels and art\n- [ ] the first ten levels'}
            .chips=${[linkChip('CloudFlare', { id: 'cloudflare' })]}
            ?selected=${outlineSel.value === 'game'}
            @click=${() => (outlineSel.value = 'game')}
            @chip=${(e: Event) => (log.value = `chip ${detail<{ chip: Chip }>(e).chip.kind} → ${detail<{ chip: Chip }>(e).chip.id}`)}
          >
            <button slot="start" class="ks-chev" aria-label="Expand">▸</button>
          </mini-node>
          <mini-node
            flush
            marker="check"
            color="red-4"
            .title=${'A planner'}
            .subline=${tagChips(['apps'], 'text')}
            .chips=${[linkChip('Docs', { href: 'https://example.com' })]}
            ?selected=${outlineSel.value === 'planner'}
            @click=${() => (outlineSel.value = 'planner')}
          >
            <span slot="start" class="ks-chev"></span>
          </mini-node>
        </div>`
      : null
  }
</div>`

// ---- the standalone title and note --------------------------------------------------------------------------------

const listName = signal('Reading list')
const listEditing = signal(false)
const added = signal<string[]>([])
const addParser = titleParser()
const noteText = signal('**Agenda**\n- [x] owners\n- [ ] first dates\n\nSee [the brief](https://example.com).')
const noteEditing = signal(false)

export function nodeSections(section: Section, demo: Demo) {
  return html`${section(
    'mini-node',
    '<mini-node>',
    'One node for every app: a map node, an outline row, a board card. The app gives it content and chips, and keeps the data, the selection and the editing state; the node reports what the person did.',
    html`${demo(
      'Try it',
      'editable · state · editing · .parser · @commit @cancel @status @chip …',
      html`<div class="ks-node-board">
        <div class="ks-node-map">${items.value.map((it) => boardNode(it, 'stack'))}</div>
        <div class="mini-vstack" style="gap: 6px">${items.value.map((it) => boardNode(it, 'inline'))}</div>
      </div>`,
      html`<span class="ks-out">${log.value}</span>`,
    )}
    ${demo(
      'In a list',
      'flush · slot start · .badges (right) · .subline · .chips (links at the bottom)',
      outline(),
      'Flush rows: the list draws the indents, the arrows and the selection band. A link chip to another node is a button (the app follows it); one with href opens the page.',
    )}
    ${demo('Layout and size', 'layout · size · tint · clear · note-view · selected', layouts())}
    ${demo('Markers', 'marker · .number · .status · icon', markers())}
    ${demo('Regions and slots', '.overline · overline-border · .badges · .subline · .chips · slot', regions())}`,
  )}
  ${section(
    'mini-title',
    '<mini-title>',
    'A name edited in place, with the same keys as a node’s title: on its own here, as a list’s name.',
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
