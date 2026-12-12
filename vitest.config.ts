import { defineConfig } from 'vitest/config'

export default defineConfig({
  // mini is TypeScript source (its "source" export), so Vitest transforms it rather than loading it as is
  resolve: { conditions: ['source'] },
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    server: { deps: { inline: ['mini'] } },
  },
})
