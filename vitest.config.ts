import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // mini is TypeScript source (its "source" export), so it's transformed, never a stale pre-bundled copy
  resolve: { conditions: ['source'] },
  optimizeDeps: { exclude: ['mini'] },
  test: {
    projects: [
      {
        // Fast tests in a simulated DOM: most of them.
        extends: true,
        test: {
          name: 'unit',
          environment: 'happy-dom',
          include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
          server: { deps: { inline: ['mini'] } },
        },
      },
      {
        // Real browsers (Playwright) for what a simulated DOM can't show: shared stylesheets, the mini layer, the
        // browser's own dialog and popover, focus, computed styles. Chromium, and WebKit (Safari's engine). Needs
        // Playwright's builds for the pinned `playwright` version: pnpm exec playwright install chromium webkit.
        extends: true,
        test: {
          name: 'browser',
          include: ['tests-browser/**/*.test.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }, { browser: 'webkit' }],
          },
        },
      },
    ],
  },
})
