import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      // The canvas, DOM and build glue is covered by the browser tests in e2e/.
      include: ['src/{colors,config,dates,preview,schedule}.ts', 'src/sim/**', 'src/effects/{index,style}.ts'],
      thresholds: { statements: 92, branches: 85, functions: 95, lines: 95 },
    },
  },
})
