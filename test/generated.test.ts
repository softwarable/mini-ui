// @vitest-environment node
// The generated files match their sources: run `pnpm css` or `pnpm icons` when one of these fails.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { renderCss } from '../scripts/css.ts'
import { renderIcons } from '../scripts/icons.ts'

const read = (file: string) => readFileSync(join(import.meta.dirname, '../src/generated', file), 'utf8')

describe('generated files', () => {
  it('css.ts holds the stylesheets in css/ (pnpm css)', () => {
    expect(read('css.ts')).toBe(renderCss())
  })

  it('lucide.ts holds every icon the source imports (pnpm icons)', async () => {
    expect(read('lucide.ts')).toBe(await renderIcons())
  })
})
