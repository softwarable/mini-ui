// pnpm size: what each part of mini-ui costs a page, minified and gzipped, against its budget. Each entry is built on
// its own, as an app's bundler would (mini left out: the app has it already); what loads later (the editor, which a
// note loads the first time it's edited) is counted apart. Fails when anything is over budget.
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { inlineCss, minifyCss } from './css.ts'
import { build } from 'vite'

const root = join(import.meta.dirname, '..')
const src = (file: string) => join(root, 'src', file)

/** Budgets in KB, gzipped. */
const JS: [name: string, entry: string, budget: number][] = [
  ['mini-ui (toast, dialog, menu, drawer)', src('index.ts'), 8],
  ['mini-ui/date-picker', src('date-picker.ts'), 4],
  ['mini-ui/swatches', src('swatches.ts'), 4],
  // the add row shares the title's editing code (marks, selection, plain-text paste)
  ['mini-ui/add-row', src('add-row.ts'), 5],
  ['mini-ui/icon-picker (with the catalogue)', src('icon-picker.ts'), 14],
  // the catalogue (about 10) and the control icons
  ['mini-ui/icons (with the catalogue)', src('icons.ts'), 13],
  ['mini-ui/textedit', src('textedit.ts'), 4],
  // the md editor carries the markdown renderer and its plain-text editor; the rich editor loads later
  ['mini-ui/md-editor', src('md-editor.ts'), 8],
  ['mini-ui/html-editor', src('html-editor.ts'), 20],
  // the kit's own tokens (--mini-btn-bg…) add a fallback to each property they theme; the overlays, navigation, data
  // and feedback parts about 1.7
  ['mini-ui/kit (the kit as text)', src('kit.ts'), 8],
  ['mini-ui/check', src('check.ts'), 2],
  ['mini-ui/theme', src('theme.ts'), 1.5],
  ['mini-ui/palette', src('palette.ts'), 3],
  ['mini-ui/markdown', src('lib/markdown.ts'), 2],
]
const LATER_BUDGET = 20 // what an entry loads on demand (the md editor's rich editor, the first time it's edited)
// tokens.css + base.css + kit.css; 10 since the overlays, navigation, data and feedback parts (about 1.7 of it)
const CSS_BUDGET = 10
const TYPICAL_BUDGET = 20 // the page CSS + the main import + the date picker + swatches

const gz = (b: Buffer | string) => gzipSync(b, { level: 9 }).length / 1024
/** A stylesheet in css/ with its @imports in place, minified: as a page's bundler serves it. */
const minCss = (file: string) => minifyCss(inlineCss(file), file)

const out = mkdtempSync(join(tmpdir(), 'mini-ui-size-'))

/** What the entry loads at once (its file and the chunks it imports statically) and what it loads later (dynamic
 *  imports), gzipped KB. Built as an app's production build is (not Vite's library mode, which leaves ES output
 *  unminified). */
async function measure(name: string, entry: string): Promise<{ now: number; later: number }> {
  const dir = join(out, name.replace(/\W+/g, '-'))
  await build({
    logLevel: 'silent',
    configFile: false,
    resolve: { conditions: ['source'] },
    build: {
      outDir: dir,
      minify: true,
      modulePreload: false,
      rollupOptions: {
        input: entry,
        external: ['mini'],
        preserveEntrySignatures: 'strict',
        output: { entryFileNames: 'entry.js', chunkFileNames: '[name].js', dir: dir },
      },
    },
  })
  const files = readdirSync(dir).filter((f) => f.endsWith('.js'))
  const text = (f: string) => readFileSync(join(dir, f), 'utf8')
  const statics = (f: string) => [...text(f).matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)].map((m) => m[1])
  const now = new Set<string>()
  const walk = (f: string) => {
    if (now.has(f)) return
    now.add(f)
    for (const g of statics(f)) walk(g)
  }
  walk('entry.js')
  const size = (fs: string[]) => fs.reduce((sum, f) => sum + gz(text(f)), 0)
  return { now: size([...now]), later: size(files.filter((f) => !now.has(f))) }
}

const rows: [string, number, number, string][] = []
let over = 0
const row = (name: string, size: number, budget: number, note = '') => {
  if (size > budget) over++
  rows.push([name, size, budget, note])
}

try {
  const css = gz(minCss('tokens.css') + minCss('base.css') + minCss('kit.css'))
  row('page CSS (tokens, base, kit)', css, CSS_BUDGET)

  for (const [name, entry, budget] of JS) {
    const { now, later } = await measure(name, entry)
    row(name, now, budget)
    if (later) row('  loaded later (the editor)', later, LATER_BUDGET)
  }

  // the control icons alone: drawn with controlIcon(), they leave the item icons' catalogue out
  const controls = join(out, 'control-icons.ts')
  writeFileSync(
    controls,
    `export { X, Plus, ChevronDown, Search, controlIcon } from ${JSON.stringify(src('icons.ts'))}`,
  )
  row('mini-ui/icons: control icons, no catalogue', (await measure('control-icons', controls)).now, 1.5)

  const typical = join(out, 'typical.ts')
  writeFileSync(
    typical,
    ['index.ts', 'date-picker.ts', 'swatches.ts'].map((f) => `export * from ${JSON.stringify(src(f))}`).join('\n'),
  )
  const t = await measure('typical', typical)
  row('a typical page: CSS + main + date picker + swatches', css + t.now, TYPICAL_BUDGET)
} finally {
  rmSync(out, { recursive: true, force: true })
}

const w = Math.max(...rows.map((r) => r[0].length))
console.log(`${'KB, gzipped'.padEnd(w)}   size  budget`)
for (const [name, size, budget] of rows)
  console.log(
    `${name.padEnd(w)} ${size.toFixed(1).padStart(6)} ${budget.toFixed(1).padStart(7)}${size > budget ? '  OVER' : ''}`,
  )
if (over) {
  console.error(`\n${over} over budget`)
  process.exit(1)
}
