// Drawing icons. An icon is a Lucide icon (import it by name from 'lucide': `import { Plus } from './generated/lucide'`) or the
// name of a pickable item icon (icon-catalogue.ts), as stored in people's data.
import { unsafeHTML } from 'mini'
import type { IconNode as LucideNode } from './generated/lucide'
import { ICON_ALIASES, ITEM_ICONS } from './icon-catalogue'

export { ICON_ALIASES, ICON_GROUPS, ICON_WORDS, ITEM_ICONS } from './icon-catalogue'

/** A Lucide icon, or an item icon's name. */
export type IconRef = LucideNode | string | null | undefined

const esc = (v: unknown) =>
  String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)

/** An item icon's current name ('circle-question-mark' -> 'circle-help'), or null when there's no such icon. */
export function itemIconName(name: string | null | undefined): string | null {
  if (!name) return null
  const n = ICON_ALIASES[name] ?? name
  return ITEM_ICONS[n] ? n : null
}

/** "map-pin" -> "map pin", for titles and labels. */
export const iconLabel = (name: string): string => name.replace(/-/g, ' ')

const nodeOf = (icon: IconRef): LucideNode | null =>
  !icon ? null : typeof icon === 'string' ? (ITEM_ICONS[itemIconName(icon) ?? ''] ?? null) : icon

/**
 * An icon as SVG markup ('' for none or an unknown name): a 24-grid line icon in currentColor, `size` px square
 * (null: no size, CSS sets it). Hidden from screen readers unless it has a `label` (an icon that means something on
 * its own).
 */
export function iconSvg(icon: IconRef, size: number | null = 18, label?: string): string {
  const node = nodeOf(icon)
  if (!node) return ''
  const box = size == null ? '' : `width="${size}" height="${size}" `
  const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'
  const inner = node
    .map(
      ([tag, attrs]) =>
        `<${tag}${Object.entries(attrs)
          .filter(([, v]) => v !== undefined)
          .map(([k, v]) => ` ${k}="${esc(v)}"`)
          .join('')}/>`,
    )
    .join('')
  return `<svg ${box}viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${inner}</svg>`
}

/** An icon for use in mini templates. */
export const icon = (ref: IconRef, size: number | null = 18, label?: string) => unsafeHTML(iconSvg(ref, size, label))
