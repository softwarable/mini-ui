// Drawing a line icon (a Lucide icon's data) as SVG: what the components use for their own controls. No catalogue
// here, so a component that draws a chevron doesn't carry the 132 item icons; icons.ts adds them, by name.
import { unsafeHTML } from 'mini'
import type { IconNode } from '../generated/lucide'

export type { IconNode } from '../generated/lucide'

const esc = (v: unknown) =>
  String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)

/**
 * An icon as SVG markup ('' for none): a 24-grid line icon in currentColor, `size` px square (null: no size, CSS sets
 * it). Hidden from screen readers unless it has a `label` (an icon that means something on its own).
 */
export function nodeSvg(node: IconNode | null | undefined, size: number | null = 18, label?: string): string {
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

/** An icon for mini templates. */
export const nodeIcon = (
  node: IconNode | null | undefined,
  size: number | null = 18,
  label?: string,
): ReturnType<typeof unsafeHTML> => unsafeHTML(nodeSvg(node, size, label))
