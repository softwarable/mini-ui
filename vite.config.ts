// The demo page (pnpm dev): every class and component, live.
import { defaultClientConditions, defineConfig } from 'vite'

export default defineConfig({
  root: 'demo',
  // mini is installed from git as TypeScript source: its "source" export
  resolve: { conditions: ['source', ...defaultClientConditions] },
  // served as it is, not pre-bundled: a cached copy outlives a new mini (and its source needs no bundling)
  optimizeDeps: { exclude: ['mini'] },
})
