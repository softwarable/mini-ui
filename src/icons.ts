// Icons: Lucide's line icons, drawn as SVG. mini-ui carries only the everyday icons for controls (below); an app
// imports any other from 'lucide' (only what it imports is bundled). iconSet() gives an app's own icons names, for
// <mini-icon-picker> and for names saved in its data.
import type { IconNode } from './generated/lucide'
import { nodeIcon, nodeSvg } from './lib/svg'

export type { IconNode } from './generated/lucide'

// Icons for an app's own controls, by their Lucide names, so an app needs no icon package for these: × + − ✓, the
// chevrons, search, settings, trash, pencil, more (⋯ ⋮), menu, copy, download, upload, external link.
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

/**
 * A Lucide icon for mini templates (nothing for none): a 24-grid line icon in currentColor, `size` px square (null: no
 * size, CSS sets it). Hidden from screen readers unless it has a `label` (an icon that means something on its own).
 */
export const icon = nodeIcon
/** The same as SVG markup ('' for none). */
export const iconSvg = nodeSvg
/** @deprecated The same as icon(). */
export const controlIcon = nodeIcon
/** @deprecated The same as iconSvg(). */
export const controlIconSvg = nodeSvg

/** "map-pin" -> "map pin", for titles and labels. */
export const iconLabel = (name: string): string => name.replace(/-/g, ' ')

export interface IconSetOptions {
  /** Headings for <mini-icon-picker>, each with its icons' names (default: one grid of them all, no heading). */
  groups?: [group: string, names: string[]][]
  /** Search words by name, for the picker's search box ({ dumbbell: 'gym workout' }); names are always searched. */
  words?: Record<string, string>
  /** Older names that still find an icon ({ 'circle-question-mark': 'circle-help' }), for names saved in data. */
  aliases?: Record<string, string>
}

/** An app's icons by name: what <mini-icon-picker> shows, and what draws a saved name. */
export interface IconSet {
  readonly icons: Readonly<Record<string, IconNode>>
  readonly groups: readonly [group: string, names: readonly string[]][]
  readonly words: Readonly<Record<string, string>>
  readonly aliases: Readonly<Record<string, string>>
  /** The icon's name now (through an older name), or null when the set has no such icon. */
  name(name: string | null | undefined): string | null
  /** The icon's data, or null. */
  node(name: string | null | undefined): IconNode | null
  /** The icon by name for mini templates (nothing for an unknown name). */
  icon(name: string | null | undefined, size?: number | null, label?: string): ReturnType<typeof nodeIcon>
  /** The same as SVG markup ('' for an unknown name). */
  svg(name: string | null | undefined, size?: number | null, label?: string): string
}

/**
 * Names for an app's icons: `iconSet({ rocket: Rocket, leaf: Leaf }, { groups, words, aliases })`, with the icons
 * imported from 'lucide'. Saved names must keep working: never rename one; when Lucide renames an icon, keep the old
 * name or add it to `aliases`.
 */
export function iconSet(icons: Record<string, IconNode>, options: IconSetOptions = {}): IconSet {
  const aliases = options.aliases ?? {}
  const has = (n: string) => Object.hasOwn(icons, n)
  const name = (n: string | null | undefined) => {
    if (!n) return null
    if (has(n)) return n
    const to = Object.hasOwn(aliases, n) ? aliases[n] : undefined
    return to && has(to) ? to : null
  }
  const node = (n: string | null | undefined) => {
    const found = name(n)
    return found ? icons[found] : null
  }
  return {
    icons,
    groups: options.groups ?? [['', Object.keys(icons)]],
    words: options.words ?? {},
    aliases,
    name,
    node,
    icon: (n, size = 18, label) => nodeIcon(node(n), size, label),
    svg: (n, size = 18, label) => nodeSvg(node(n), size, label),
  }
}
