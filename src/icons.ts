// Icons by reference: a Lucide icon (its data: import it from 'lucide' in an app) or the name of a pickable item
// icon (icon-catalogue.ts), as stored in people's data. Importing this carries the catalogue (about 10 KB gzip); a
// component that only draws Lucide icons uses lib/svg.ts instead.
import type { IconNode } from './generated/lucide'
import { ICON_ALIASES, ITEM_ICONS } from './icon-catalogue'
import { nodeSvg } from './lib/svg'
import { unsafeHTML } from 'mini'

export { ICON_ALIASES, ICON_GROUPS, ICON_WORDS, ITEM_ICONS } from './icon-catalogue'
export type { IconNode } from './generated/lucide'

// Icons for an app's own controls, by their Lucide names, so an app needs no icon package for these: × + − ✓, the
// chevrons, search, settings, trash, pencil, more (⋯ ⋮), menu, copy, download, upload, external link. Draw them with
// controlIcon(), which leaves the item icons' catalogue out (icon() takes names too, so it carries it).
export {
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
} from './generated/lucide'
/** A Lucide icon (a control icon above, or any other) for mini templates, without the item icons' catalogue. */
export { nodeIcon as controlIcon, nodeSvg as controlIconSvg } from './lib/svg'

/** A Lucide icon, or an item icon's name. */
export type IconRef = IconNode | string | null | undefined

/** An item icon's current name ('circle-question-mark' -> 'circle-help'), or null when there's no such icon. */
export function itemIconName(name: string | null | undefined): string | null {
  if (!name) return null
  const n = ICON_ALIASES[name] ?? name
  return ITEM_ICONS[n] ? n : null
}

/** "map-pin" -> "map pin", for titles and labels. */
export const iconLabel = (name: string): string => name.replace(/-/g, ' ')

const nodeOf = (icon: IconRef): IconNode | null =>
  !icon ? null : typeof icon === 'string' ? (ITEM_ICONS[itemIconName(icon) ?? ''] ?? null) : icon

/**
 * An icon as SVG markup ('' for none or an unknown name): a 24-grid line icon in currentColor, `size` px square
 * (null: no size, CSS sets it). Hidden from screen readers unless it has a `label` (an icon that means something on
 * its own).
 */
export const iconSvg = (icon: IconRef, size: number | null = 18, label?: string): string =>
  nodeSvg(nodeOf(icon), size, label)

/** An icon for use in mini templates. */
export const icon = (ref: IconRef, size: number | null = 18, label?: string): ReturnType<typeof unsafeHTML> =>
  unsafeHTML(iconSvg(ref, size, label))
