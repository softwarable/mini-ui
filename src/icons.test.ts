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
  ICON_ALIASES,
  ICON_GROUPS,
  ICON_WORDS,
  iconLabel,
  iconSvg,
  ITEM_ICONS,
  itemIconName,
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

describe('the catalogue', () => {
  const grouped = ICON_GROUPS.flatMap(([, names]) => names)
  it('lists every pickable icon exactly once, in a group', () => {
    expect(new Set(grouped).size).toBe(grouped.length)
    expect([...grouped].sort()).toEqual(Object.keys(ITEM_ICONS).sort())
  })
  it('has search words and aliases only for icons it has', () => {
    for (const n of Object.keys(ICON_WORDS)) expect(ITEM_ICONS[n], n).toBeDefined()
    for (const [old, n] of Object.entries(ICON_ALIASES)) {
      expect(ITEM_ICONS[n], n).toBeDefined()
      expect(ITEM_ICONS[old], old).toBeUndefined() // an alias is only an old name
    }
  })
})

describe('itemIconName', () => {
  it('finds icons by their name or an older one', () => {
    expect(itemIconName('cake')).toBe('cake')
    expect(itemIconName('circle-question-mark')).toBe('circle-help')
    expect(itemIconName('triangle-exclamation-point')).toBe('triangle-alert')
    expect(itemIconName('no-such-icon')).toBeNull()
    expect(itemIconName('')).toBeNull()
    expect(itemIconName(null)).toBeNull()
  })
})

describe('iconSvg', () => {
  it('draws a Lucide icon as a sized line icon, hidden from screen readers', () => {
    expect(iconSvg(Plus, 16)).toBe(
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    )
  })
  it('draws an item icon by name (or an older name); nothing for none or an unknown name', () => {
    expect(iconSvg('circle-question-mark')).toBe(iconSvg('circle-help'))
    expect(iconSvg('cake')).toContain('<svg width="18" height="18"')
    expect(iconSvg('no-such-icon')).toBe('')
    expect(iconSvg(null)).toBe('')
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

  it('draw with controlIcon() as with icon(), without names (no catalogue)', () => {
    expect(controlIconSvg(X, 16, 'Close')).toBe(iconSvg(X, 16, 'Close'))
    expect(controlIconSvg(null)).toBe('')
    expect(controlIcon(X)).toBeTruthy()
  })
})
