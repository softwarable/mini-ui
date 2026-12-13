import { Cake, CircleHelp, Dumbbell } from 'lucide'
import { describe, expect, it } from 'vitest'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  controlIcon,
  controlIconSvg,
  Copy,
  Download,
  Ellipsis,
  EllipsisVertical,
  ExternalLink,
  icon,
  iconLabel,
  iconSet,
  iconSvg,
  Menu,
  Minus,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from './icons'

describe('iconSet', () => {
  const set = iconSet(
    { cake: Cake, 'circle-help': CircleHelp, dumbbell: Dumbbell },
    { aliases: { 'circle-question-mark': 'circle-help', gone: 'no-such-icon' }, words: { dumbbell: 'gym' } },
  )
  it('finds icons by their name or an older one', () => {
    expect(set.name('cake')).toBe('cake')
    expect(set.name('circle-question-mark')).toBe('circle-help')
    expect(set.name('gone')).toBeNull() // an alias to an icon the set hasn't got
    expect(set.name('no-such-icon')).toBeNull()
    expect(set.name('toString')).toBeNull() // only the set's own names
    expect(set.name('')).toBeNull()
    expect(set.name(null)).toBeNull()
    expect(set.node('circle-question-mark')).toBe(CircleHelp)
  })
  it('draws by name: the same as the icon itself, nothing for an unknown name', () => {
    expect(set.svg('circle-question-mark', 16)).toBe(iconSvg(CircleHelp, 16))
    expect(set.svg('cake')).toContain('<svg width="18" height="18"')
    expect(set.svg('no-such-icon')).toBe('')
    expect(set.icon('cake')).toBeTruthy()
  })
  it('without groups: one group of every icon, no heading', () => {
    expect(set.groups).toEqual([['', ['cake', 'circle-help', 'dumbbell']]])
    expect(iconSet({}).words).toEqual({})
  })
})

describe('iconSvg', () => {
  it('draws a Lucide icon as a sized line icon, hidden from screen readers', () => {
    expect(iconSvg(Plus, 16)).toBe(
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    )
  })
  it('draws nothing for none', () => {
    expect(iconSvg(null)).toBe('')
    expect(iconSvg(undefined)).toBe('')
  })
  it('leaves the size to CSS, or labels an icon that means something', () => {
    expect(iconSvg(Plus, null)).toMatch(/^<svg viewBox=/)
    expect(iconSvg(Plus, 16, 'Add "a" <b>')).toContain('role="img" aria-label="Add &quot;a&quot; &lt;b&gt;"')
    expect(iconLabel('map-pin')).toBe('map pin')
  })
})

describe('control icons', () => {
  const CONTROLS = {
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    Copy,
    Download,
    Ellipsis,
    EllipsisVertical,
    ExternalLink,
    Menu,
    Minus,
    Pencil,
    Plus,
    Search,
    Settings,
    Trash2,
    Upload,
    X,
  }

  it('are Lucide’s, each drawn as a line icon', () => {
    for (const [name, node] of Object.entries(CONTROLS)) {
      expect(controlIconSvg(node, 16), name).toMatch(/^<svg width="16" height="16" viewBox="0 0 24 24"/)
      expect(node.length, name).toBeGreaterThan(0)
    }
  })

  it('draw with icon(); controlIcon() is the same, by its older name', () => {
    expect(controlIconSvg(X, 16, 'Close')).toBe(iconSvg(X, 16, 'Close'))
    expect(controlIcon).toBe(icon)
    expect(icon(X)).toBeTruthy()
  })
})
