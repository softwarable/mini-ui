// Writes the palette's tokens into css/tokens.css (between its markers, or at the end the first time).
import { readFileSync, writeFileSync } from 'node:fs'
import { PALETTE_END, PALETTE_START, paletteCss } from '../src/palette.ts'

const file = new URL('../css/tokens.css', import.meta.url)
const css = readFileSync(file, 'utf8')
const start = css.indexOf(PALETTE_START)
const end = css.indexOf(PALETTE_END)
const next =
  start >= 0 && end > start
    ? css.slice(0, start) + paletteCss() + css.slice(end + PALETTE_END.length)
    : `${css.trimEnd()}\n\n${paletteCss()}\n`
writeFileSync(file, next)
console.log(next === css ? 'tokens.css: the palette was up to date' : 'tokens.css: palette written')
