// Writes src/generated/css.ts: the kit's stylesheet (css/kit.css with its @imports in place) and the checkbox's, as
// text, for components' shadow roots. Plain TS, so mini-ui works with any bundler, not only Vite (whose ?inline did
// this before). Run `pnpm css` after changing a file in css/; a test checks the file is up to date.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { transform } from 'lightningcss'

const root = join(import.meta.dirname, '..')
const CSS = join(root, 'css')
const OUT = join(root, 'src/generated/css.ts')

/** A stylesheet with its @import "./x.css" lines replaced by the files, and files it points at (url("./x.svg"))
 *  written in as data: in a shadow root, a relative address would be read against the page's. */
export function inlineCss(file: string): string {
  return readFileSync(join(CSS, file), 'utf8')
    .replace(/^@import "\.\/([\w-]+\.css)";\n/gm, (_, name: string) => `${inlineCss(name).trimEnd()}\n`)
    .replace(/url\("\.\/([\w-]+\.svg)"\)/g, (_, name: string) => {
      const svg = readFileSync(join(CSS, name), 'utf8').trim()
      return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`
    })
}

/** Minified (comments and spaces out; the CSS itself as written: no targets, so nothing is rewritten for old
 *  browsers). The files in css/ keep their comments: they're the docs. */
export const minifyCss = (css: string, name: string): string =>
  transform({ filename: name, code: Buffer.from(css), minify: true }).code.toString()

const literal = (css: string) => `\`${css.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')}\``

/** The file's text. */
export function renderCss(): string {
  return [
    "// Written by scripts/css.ts (pnpm css) from the files in css/: don't edit.",
    '',
    '/** css/kit.css, with controls.css, select.css, control-groups.css and check.css in place. */',
    `export const kitCss: string = ${literal(minifyCss(inlineCss('kit.css'), 'kit.css'))}`,
    '',
    "/** css/controls.css: the controls' slice of the kit (buttons, fields, the focus ring), for a component. */",
    `export const controlsCss: string = ${literal(minifyCss(inlineCss('controls.css'), 'controls.css'))}`,
    '',
    '/** css/check.css: the three-state checkbox alone. */',
    `export const checkCss: string = ${literal(minifyCss(inlineCss('check.css'), 'check.css'))}`,
    '',
  ].join('\n')
}

if (process.argv[1] === import.meta.filename) {
  const next = renderCss()
  let now = ''
  try {
    now = readFileSync(OUT, 'utf8')
  } catch {}
  writeFileSync(OUT, next)
  console.log(next === now ? 'css.ts: up to date' : 'css.ts: written')
}
