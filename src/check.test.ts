import { describe, expect, it } from 'vitest'
import { ariaChecked, asCheck, checkLabel, NEXT_CHECK, showCheck } from './check'

describe('the three-state checkbox', () => {
  it('moves on: to do → doing → done → to do; a screen reader hears not checked, mixed, checked', () => {
    expect([NEXT_CHECK.todo, NEXT_CHECK.doing, NEXT_CHECK.done]).toEqual(['doing', 'done', 'todo'])
    expect(['todo', 'doing', 'done'].map((s) => ariaChecked(asCheck(s)))).toEqual(['false', 'mixed', 'true'])
    expect(asCheck('other')).toBe('todo')
    expect(checkLabel('doing')).toBe('Doing (click for done)')
  })

  it('a state shown on one already drawn (a form keeping its own value)', () => {
    const box = document.createElement('button')
    showCheck(box, 'done')
    expect([box.getAttribute('aria-checked'), box.title, box.getAttribute('aria-label')]).toEqual([
      'true',
      'Done',
      'Done (click for to do)',
    ])
  })
})
