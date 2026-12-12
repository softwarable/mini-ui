// pnpm build: dist/, for what can't read TypeScript (a bundler without the "source" condition, a type checker that
// wants declarations). One .js per import in package.json (mini left out: the page has it), and the .d.ts files
// (tsconfig.build.json). The CSS needs no build: css/ is what a page loads.
import { execFileSync } from 'node:child_process'
import { readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'vite'

const root = join(import.meta.dirname, '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

/** The imports to build: export name → its source file, from package.json ("./md-editor" → src/md-editor.ts). */
export const entries = (): Record<string, string> =>
  Object.fromEntries(
    Object.entries(pkg.exports as Record<string, string | { source: string }>)
      .map(([name, target]) => [name, typeof target === 'string' ? target : target.source] as const)
      .filter(([, file]) => file.endsWith('.ts'))
      .map(([name, file]) => [name === '.' ? 'index' : name.slice(2), join(root, file)]),
  )

if (process.argv[1] === import.meta.filename) {
  rmSync(join(root, 'dist'), { recursive: true, force: true })
  await build({
    configFile: false,
    logLevel: 'warn',
    resolve: { conditions: ['source'] },
    build: {
      outDir: join(root, 'dist'),
      emptyOutDir: false,
      minify: false,
      sourcemap: true,
      lib: { entry: entries(), formats: ['es'] },
      rollupOptions: { external: ['mini'], output: { chunkFileNames: 'chunks/[name]-[hash].js' } },
    },
  })
  execFileSync('pnpm', ['exec', 'tsc', '-p', 'tsconfig.build.json'], { cwd: root, stdio: 'inherit' })
  console.log(`dist/: ${Object.keys(entries()).length} imports, with their types`)
}
