// Writes src/generated/lucide.ts: the Lucide icons the source imports from it (by Lucide's own names), as data, so
// mini-ui needs no icon package to run. To use another icon, import it from generated/lucide and run `pnpm icons`.
// A test checks the file is up to date.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const OUT = join(root, 'src/generated/lucide.ts')
// imported, or exported on (the control icons in icons.ts)
const IMPORTS = /(?:import|export)\s*(?:type\s*)?\{([^}]*)\}\s*from\s*'(?:\.\.?\/)+generated\/lucide'/g

/** Every .ts file under a folder, but not the generated ones. */
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name)
    if (e.isDirectory()) return e.name === 'generated' || e.name === 'node_modules' ? [] : sources(path)
    return e.name.endsWith('.ts') ? [path] : []
  })
}

/** The icon names imported from generated/lucide (not the IconNode type). */
export function usedIcons(): string[] {
  const names = new Set<string>()
  for (const file of [...sources(join(root, 'src')), ...sources(join(root, 'test'))])
    for (const m of readFileSync(file, 'utf8').matchAll(IMPORTS))
      for (const part of m[1].split(',')) {
        const name = part
          .trim()
          .replace(/^type\s+/, '')
          .split(/\s+as\s+/)[0]
        if (name && name !== 'IconNode') names.add(name)
      }
  return [...names].sort()
}

/** The file's text. */
export async function renderIcons(): Promise<string> {
  const lucide = (await import('lucide')) as unknown as Record<string, unknown>
  const version = JSON.parse(readFileSync(join(root, 'node_modules/lucide/package.json'), 'utf8')).version
  const licence = readFileSync(join(root, 'node_modules/lucide/LICENSE'), 'utf8').trim()
  const icons = usedIcons().map((name) => {
    const node = lucide[name]
    if (!Array.isArray(node)) throw new Error(`Lucide ${version} has no icon named ${name}`)
    return `export const ${name}: IconNode = ${JSON.stringify(node)}`
  })
  return [
    `// Written by scripts/icons.ts (pnpm icons) from Lucide ${version} (https://lucide.dev): don't edit.`,
    '/*',
    licence,
    '*/',
    '',
    '/** A line icon on a 24-unit grid: its elements, each a tag and its attributes. */',
    'export type IconNode = [tag: string, attrs: Record<string, string | number | undefined>][]',
    '',
    ...icons,
    '',
  ].join('\n')
}

if (process.argv[1] === import.meta.filename) {
  const next = await renderIcons()
  const now = (() => {
    try {
      return readFileSync(OUT, 'utf8')
    } catch {
      return ''
    }
  })()
  writeFileSync(OUT, next)
  console.log(next === now ? 'lucide.ts: up to date' : `lucide.ts: ${usedIcons().length} icons written`)
}
