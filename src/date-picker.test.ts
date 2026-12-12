import { afterEach, describe, expect, it } from 'vitest'
import './date-picker'

const tick = () => new Promise((r) => setTimeout(r, 0))
async function picker(props: Record<string, unknown> = {}) {
  const el = document.createElement('mini-date-picker') as HTMLElement & Record<string, unknown>
  Object.assign(el, props)
  document.body.appendChild(el)
  await tick()
  const root = el.shadowRoot as ShadowRoot
  const events: [string, unknown][] = []
  for (const t of ['pick', 'shortcut', 'month'])
    el.addEventListener(t, (e) => events.push([t, (e as CustomEvent).detail]))
  const days = () => [...root.querySelectorAll<HTMLButtonElement>('.d')]
  const cells = () => [...root.querySelectorAll('.days > *')].slice(7) // after the weekday letters
  const day = (n: number) => days()[n - 1]
  return { el, root, events, days, cells, day, title: () => root.querySelector('.head b')?.textContent }
}
afterEach(() => {
  document.body.textContent = ''
})

describe('<mini-date-picker>', () => {
  it('pads to the first weekday and lists every day of the month', async () => {
    const nov = await picker({ month: '2026-11' }) // starts on a Sunday
    expect(nov.cells()[0].textContent?.trim()).toBe('1')
    expect(nov.days()).toHaveLength(30)
    const feb = await picker({ month: '2026-02' }) // Sunday, 28 days
    expect(feb.days()).toHaveLength(28)
    const dec = await picker({ month: '2026-12' }) // Tuesday: two blanks
    expect(
      dec
        .cells()
        .slice(0, 3)
        .map((c) => c.tagName),
    ).toEqual(['SPAN', 'SPAN', 'BUTTON'])
  })

  it('marks the value, the range and its ends; days before min are off', async () => {
    const p = await picker({ value: '2026-11-12', rangeStart: '2026-11-10', rangeEnd: '2026-11-12', min: '2026-11-10' })
    expect(p.day(12).className).toContain('sel')
    expect(p.day(10).className).toMatch(/rng.*rs/)
    expect(p.day(11).className).toContain('rng')
    expect(p.day(12).className).toContain('re')
    expect(p.day(9).disabled).toBe(true)
    expect(p.day(10).disabled).toBe(false)
  })

  it('outside: the months around it fill the first and last weeks, muted, and can be picked', async () => {
    const dec = await picker({ month: '2026-12', outside: true }) // Tuesday the 1st, Thursday the 31st
    const all = dec.days()
    expect(all.map((d) => d.textContent?.trim()).slice(0, 3)).toEqual(['29', '30', '1'])
    expect(all.map((d) => d.textContent?.trim()).slice(-3)).toEqual(['31', '1', '2'])
    expect(all).toHaveLength(35)
    expect(all[0].className).toContain('out')
    expect(all[2].className).not.toContain('out')
    all[0].click()
    expect(dec.events).toEqual([['pick', { value: '2026-11-29' }]])
    const nov = await picker({ month: '2026-11', outside: true }) // Sunday the 1st: nothing before it
    expect(nov.days()[0].textContent?.trim()).toBe('1')
  })

  it('ends-picked: both ends of the range drawn as picked; long-month: the month in full', async () => {
    const p = await picker({
      month: '2026-11',
      value: '2026-11-28',
      rangeStart: '2026-11-25',
      rangeEnd: '2026-11-28',
      endsPicked: true,
      longMonth: true,
    })
    expect(p.day(25).className).toContain('sel')
    expect(p.day(26).className).not.toContain('sel')
    expect(p.day(28).className).toContain('sel')
    expect(p.title()).toMatch(/November/)
    const plain = await picker({
      month: '2026-11',
      value: '2026-11-28',
      rangeStart: '2026-11-25',
      rangeEnd: '2026-11-28',
    })
    expect(plain.day(25).className).not.toContain('sel')
    expect(plain.title()).not.toMatch(/November/)
  })

  it('picks a day, a shortcut, the whole month, or clears', async () => {
    const p = await picker({
      value: '2026-11-12',
      shortcuts: [{ key: 'today', label: 'Today' }],
      monthPick: true,
      clearable: true,
    })
    p.day(20).click()
    const foot = [...p.root.querySelectorAll<HTMLButtonElement>('.foot button')]
    expect(foot.map((b) => b.textContent?.trim())).toEqual(['Today', 'All of Nov', 'Clear'])
    for (const b of foot) b.click()
    expect(p.events).toEqual([
      ['pick', { value: '2026-11-20' }],
      ['shortcut', { key: 'today' }],
      ['pick', { value: '2026-11' }],
      ['pick', { value: null }],
    ])
  })

  it('marks a picked month, and has no Clear without a value', async () => {
    const p = await picker({ value: '2026-11', monthPick: true, clearable: true })
    const foot = [...p.root.querySelectorAll<HTMLButtonElement>('.foot button')]
    expect(foot.map((b) => [b.textContent?.trim(), b.className])).toEqual([
      ['All of Nov', 'mini-btn sm sel'],
      ['Clear', 'mini-btn sm danger clear'],
    ])
    const empty = await picker({ clearable: true })
    expect(empty.root.querySelector('.foot')).toBeNull()
  })

  it('moves between months by itself, or lets the app do it', async () => {
    const own = await picker({ value: '2026-12-30' })
    expect(own.title()).toMatch(/Dec.*2026/)
    own.root.querySelector<HTMLButtonElement>('[aria-label="Next month"]')?.click()
    await tick()
    expect(own.title()).toMatch(/Jan.*2027/)
    expect(own.events).toEqual([['month', { month: '2027-01' }]])
    const set = await picker({ month: '2026-05' })
    set.root.querySelector<HTMLButtonElement>('[aria-label="Previous month"]')?.click()
    await tick()
    expect(set.title()).toMatch(/May.*2026/) // the app sets the month
    expect(set.events).toEqual([['month', { month: '2026-04' }]])
  })
})
