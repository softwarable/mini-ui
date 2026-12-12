import { titleParser } from '../test/title-parser'
import { afterEach, describe, expect, it } from 'vitest'
import { type Chip, dateChip, linkChip, tagChips, textChip, type UiNode } from './node'
import type { Note } from './note'
import type { Title } from './title'
import './node'

const tick = () => new Promise((r) => setTimeout(r, 0))
const settle = async () => {
  for (let i = 0; i < 5; i++) await tick()
}
async function node(props: Partial<UiNode> = {}, inner = '') {
  const el = document.createElement('mini-node') as UiNode
  Object.assign(el, props)
  el.innerHTML = inner
  document.body.appendChild(el)
  await settle()
  const root = el.shadowRoot as ShadowRoot
  const events: [string, Record<string, unknown>][] = []
  for (const t of ['edit', 'input', 'commit', 'cancel', 'note-open', 'leave', 'change', 'status', 'chip', 'marker'])
    el.addEventListener(t, (e) => events.push([t, (e as CustomEvent).detail]))
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T
  const chips = (region: string) =>
    [...root.querySelectorAll(`.region.${region} .chip`)].map((c) => c.textContent?.trim())
  return { el, root, events, $, chips }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-node> content', () => {
  it('draws the title and the note, and hides an empty note', async () => {
    const n = await node({ title: 'Kickoff', note: 'Agenda' })
    expect(n.$<Title>('mini-title').value).toBe('Kickoff')
    expect(n.$<Note>('mini-note').value).toBe('Agenda')
    n.el.note = ''
    await tick()
    expect(n.$('mini-note')).toBeNull()
  })

  it('note-omit reaches the note (commands left out of its toolbar)', async () => {
    const n = await node({ title: 'Kickoff', note: 'Agenda', noteOmit: 'check' })
    expect(n.$<Note>('mini-note').omit).toBe('check')
  })

  it('draws the four regions (overline, badges on the right, subline, chips at the bottom) and sends chip with the region', async () => {
    const date = dateChip({ start: '2026-11-24', end: '2026-12-02' }, { tone: 'soon', now: new Date('2026-11-20') })
    const n = await node({
      title: 'Trip',
      overline: tagChips(['travel', 'q1']),
      badges: [date],
      subline: [textChip('Personal · Trips')],
      chips: [{ label: 'High', kind: 'priority' }],
    })
    expect(n.chips('overline')).toEqual(['#travel', '#q1'])
    expect(n.chips('badges')).toEqual(['Nov 24 – Dec 2'])
    expect(n.chips('subline')).toEqual(['Personal · Trips'])
    expect(n.chips('chips')).toEqual(['High'])
    expect(n.$('.region.badges .chip').classList.contains('soon')).toBe(true)
    n.$<HTMLButtonElement>('.region.badges .chip').click()
    n.$<HTMLButtonElement>('.region.overline .chip').click()
    expect(n.events.map(([t, d]) => [t, d.region, (d.chip as Chip).kind, (d.chip as Chip).id])).toEqual([
      ['chip', 'badges', 'date', '2026-11-24/2026-12-02'],
      ['chip', 'overline', 'tag', 'travel'],
    ])
  })

  it('an overline over the title moves the marker and icon down to the title; on the border, it does not', async () => {
    const over = await node({ title: 'Trip', marker: 'check', overline: [textChip('Personal')] })
    expect(over.$('.main').classList.contains('over')).toBe(true)
    const border = await node({ title: 'Trip', overline: tagChips(['travel']), overlineBorder: true })
    expect(border.$('.main').classList.contains('over')).toBe(false)
    const none = await node({ title: 'Trip', marker: 'check' })
    expect(none.$('.main').classList.contains('over')).toBe(false)
  })

  it('a link chip: to another node (a button, the app follows it) or to a page (opens in a new tab, safe addresses only)', async () => {
    const n = await node({
      title: 'A puzzle game',
      chips: [
        linkChip('CloudFlare', { id: 'n42' }),
        linkChip('Docs', { href: 'https://example.com' }),
        linkChip('Bad', { href: 'javascript:alert(1)' }),
      ],
    })
    const [toNode, toPage, bad] = [...n.root.querySelectorAll<HTMLElement>('.region.chips .chip')]
    expect([toNode.tagName, toPage.tagName, bad.tagName]).toEqual(['BUTTON', 'A', 'BUTTON'])
    expect(toPage.getAttribute('href')).toBe('https://example.com')
    expect(toPage.getAttribute('target')).toBe('_blank')
    expect(toNode.classList.contains('link')).toBe(true)
    toNode.click()
    expect(n.events).toEqual([
      ['chip', { chip: expect.objectContaining({ kind: 'link', id: 'n42' }), region: 'chips' }],
    ])
  })

  it('flush: no card, for a list row', async () => {
    const n = await node({ title: 'x', flush: true })
    expect(n.el.hasAttribute('flush')).toBe(true)
  })

  it('a lead column only when it holds something: lines under the title line up with it', async () => {
    const n = await node({ title: 'x', note: 'n' })
    expect(n.$('.main').classList.contains('lead-on')).toBe(false)
    expect(n.$('.body mini-note')).not.toBeNull() // the note sits beside the lead, under the title
    const m = await node({ title: 'x' }, '<b slot="start">›</b>')
    expect(m.$('.main').classList.contains('lead-on')).toBe(true)
  })

  it('puts the overline on the border, its chips outlined', async () => {
    const n = await node({ title: 'x', overline: tagChips(['ux']), overlineBorder: true })
    expect(n.$('.region.overline').classList.contains('border')).toBe(true)
    expect(n.$('.region.overline .chip').classList.contains('outline')).toBe(true)
  })

  it('markers: bullet, number, and a three-state check that sends status with the next state', async () => {
    const n = await node({ title: 'x', marker: 'bullet' })
    expect(n.$('[part="marker"]').className).toBe('bullet')
    n.el.marker = 'number'
    n.el.number = 3
    await tick()
    expect(n.$('[part="marker"]').textContent).toBe('3')
    n.el.marker = 'check'
    n.el.status = 'doing'
    await tick()
    const box = n.$<HTMLButtonElement>('.mini-check3')
    expect(box.getAttribute('aria-checked')).toBe('mixed')
    box.click()
    box.dispatchEvent(new MouseEvent('click', { shiftKey: true, bubbles: true }))
    expect(n.events).toEqual([
      ['status', { status: 'doing', next: 'done' }],
      ['status', { status: 'doing', next: 'done' }],
    ])
    n.el.status = 'done'
    await tick()
    expect(n.$('.card').classList.contains('done')).toBe(true)
  })

  it("an icon marker, before the item's own icon; a click sends marker", async () => {
    const n = await node({ title: 'x', marker: 'icon', markerIcon: 'link', icon: 'star' })
    const lead = [...n.root.querySelectorAll('.lead > *')].map((e) => e.getAttribute('part') ?? e.tagName.toLowerCase())
    expect(lead).toEqual(['slot', 'marker', 'icon'])
    expect(n.$('.main').classList.contains('lead-on')).toBe(true)
    n.$<HTMLButtonElement>('.mk-icon').click()
    expect(n.events).toEqual([['marker', { icon: 'link' }]])
  })

  it('tags on the border leave room above the first row', async () => {
    const n = await node({ title: 'x', overline: tagChips(['ux']), overlineBorder: true })
    expect(n.$('.card').classList.contains('ob')).toBe(true)
    n.el.overline = []
    await tick()
    expect(n.$('.card').classList.contains('ob')).toBe(false)
  })

  it('colour: a palette key or a hex sets --mini-node-color', async () => {
    const n = await node({ title: 'x', color: 'blue-4' })
    expect(n.el.style.getPropertyValue('--mini-node-color')).toBe('var(--mini-blue-4)')
    n.el.color = '#336699'
    await tick()
    expect(n.el.style.getPropertyValue('--mini-node-color')).toMatch(/^light-dark\(oklch/) // the palette's light/dark pair
    n.el.color = ''
    await tick()
    expect(n.el.style.getPropertyValue('--mini-node-color')).toBe('')
  })

  it('title-view: line passes line to the title (one line, cut)', async () => {
    const n = await node({ title: 'A long title', titleView: 'line' })
    expect(n.$<Title>('mini-title').line).toBe(true)
    n.el.titleView = 'full'
    await tick()
    expect(n.$<Title>('mini-title').line).toBe(false)
  })

  it('title-view: flow puts the badges first in a block row (they float; the title runs on under them)', async () => {
    const badges: Chip[] = [{ label: 'Nov 27', kind: 'date' }]
    const n = await node({ title: 'A long title', titleView: 'flow', badges })
    const row = n.$('.row')
    expect(row.classList.contains('flow')).toBe(true)
    expect(row.firstElementChild?.classList.contains('badges')).toBe(true)
    expect(n.$<Title>('mini-title').line).toBe(false)
    n.el.editable = true
    n.el.state = 'edit' // edited: as full, the badges beside the title
    await settle()
    expect(n.$('.row').classList.contains('flow')).toBe(false)
    expect(n.$('.row').lastElementChild?.previousElementSibling?.classList.contains('badges')).toBe(true)
  })

  it('an inert chip is only a label: not a button, no chip event', async () => {
    const n = await node({ title: 'x', badges: [{ label: 'Nov 27', kind: 'date', inert: true }] })
    const chip = n.$('.region.badges .chip')
    expect(chip.tagName).toBe('SPAN')
    expect(chip.getAttribute('part')).toBe('chip')
    chip.click()
    expect(n.events).toEqual([])
  })

  it('note-view: line passes line to the note, clamp clamp; none hides it', async () => {
    const n = await node({ title: 'x', note: 'a\nb', noteView: 'line' })
    expect(n.$<Note>('mini-note').line).toBe(true)
    n.el.noteView = 'clamp'
    await tick()
    expect([n.$<Note>('mini-note').line, n.$<Note>('mini-note').clamp]).toEqual([false, true])
    n.el.noteView = 'none'
    await tick()
    expect(n.$('mini-note')).toBeNull()
  })

  it('has slots for the app: start, end, below, overlay', async () => {
    const n = await node({ title: 'x' }, '<b slot="end">3</b><i slot="overlay"></i>')
    const names = [...n.root.querySelectorAll('slot')].map((s) => s.name)
    expect(names).toEqual(['start', 'end', 'below', 'overlay'])
    expect((n.$<HTMLSlotElement>('slot[name="end"]').assignedElements()[0] as HTMLElement).textContent).toBe('3')
  })
})

describe('<mini-node> checkbox', () => {
  it('says "To do (click for doing)", or check-label instead', async () => {
    const n = await node({ title: 'x', marker: 'check', status: 'todo' })
    expect(n.$('.mini-check3').getAttribute('aria-label')).toBe('To do (click for doing)')
    n.el.checkLabel = 'Backlog (click for to do)'
    await settle()
    expect([n.$('.mini-check3').getAttribute('aria-label'), n.$('.mini-check3').title]).toEqual([
      'Backlog (click for to do)',
      'Backlog (click for to do)',
    ])
  })
})

describe('<mini-node> editing', () => {
  it('edits the title, or the note, as editing says; only when editable', async () => {
    const n = await node({ title: 'Kickoff', note: 'Agenda', state: 'edit' })
    expect(n.$<Title>('mini-title').state).toBe('preview')
    n.el.editable = true
    await settle()
    expect(n.$<Title>('mini-title').state).toBe('edit')
    expect(n.$<Note>('mini-note').state).toBe('preview')
    n.el.editing = 'note'
    await settle()
    expect(n.$<Title>('mini-title').state).toBe('preview')
    expect(n.$<Note>('mini-note').state).toBe('edit')
  })

  it("an empty note's editor shows with noteOpen, in edit", async () => {
    const n = await node({ title: 'x', editable: true, state: 'edit' })
    expect(n.$('mini-note')).toBeNull()
    n.el.noteOpen = true
    await tick()
    expect(n.$('mini-note')).not.toBeNull()
  })

  it("passes the title's events out, with the parser's reading", async () => {
    const parser = titleParser({ now: new Date('2026-11-20T12:00:00') })
    const n = await node({ title: 'Trip', editText: 'Trip #travel', editable: true, state: 'edit', parser })
    const title = n.$<Title>('mini-title')
    const edit = title.shadowRoot?.querySelector('.edit') as HTMLElement
    expect(edit.textContent).toBe('Trip #travel')
    edit.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true }))
    expect(n.events).toEqual([
      [
        'commit',
        { part: 'title', value: 'Trip #travel', how: 'enter', parsed: { title: 'Trip', tags: ['travel'], when: null } },
      ],
    ])
  })

  it('a double-click outside the title and note asks to edit the title; not on its buttons or slots', async () => {
    const n = await node({ title: 'x', editable: true, badges: [{ label: 'Nov 2' }] }, '<b slot="end">3</b>')
    n.$('.card').dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true }))
    n.$('.chip').dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true }))
    ;(n.el.querySelector('b') as HTMLElement).dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true, composed: true }),
    )
    expect(n.events).toEqual([['edit', { part: 'title' }]])
  })
})

describe('<mini-node click-switch>', () => {
  const click = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }))
  const view = (el: Element) => el.shadowRoot?.querySelector('.view') as HTMLElement

  it('in edit, a click on the part not typed in asks for it; without click-switch, it takes a double-click', async () => {
    // the note's text editor (it mounts at once; the rich one loads after, past the test's end)
    const n = await node({
      title: 'Kickoff',
      note: 'Agenda',
      editable: true,
      state: 'edit',
      clickSwitch: true,
      noteEditor: 'text',
    })
    click(view(n.$('mini-note')))
    n.el.editing = 'note'
    await settle()
    click(view(n.$('mini-title')))
    expect(n.events).toEqual([
      ['edit', { part: 'note' }],
      ['edit', { part: 'title' }],
    ])
    const plain = await node({ title: 'Kickoff', note: 'Agenda', editable: true, state: 'edit' })
    click(view(plain.$('mini-note')))
    expect(plain.events).toEqual([])
    await settle()
  })

  it('in preview, a click is only a click', async () => {
    const n = await node({ title: 'Kickoff', note: 'Agenda', editable: true, clickSwitch: true })
    click(view(n.$('mini-title')))
    click(view(n.$('mini-note')))
    expect(n.events).toEqual([])
  })
})

describe('chip helpers', () => {
  it('tags, dates and text', () => {
    expect(tagChips(['ux'], 'outline')).toEqual([{ label: '#ux', kind: 'tag', id: 'ux', look: 'outline' }])
    expect(tagChips(undefined)).toEqual([])
    const now = new Date('2026-11-20T10:00:00')
    expect(dateChip({ start: '2026-11-20T09:00', end: '2026-11-20T09:45' }, { now }).label).toBe('Today 9:00–9:45')
    expect(dateChip({ start: '2026-12' }, { now }).id).toBe('2026-12')
    expect(textChip('Research')).toEqual({ label: 'Research', kind: 'text', look: 'text' })
  })
})
