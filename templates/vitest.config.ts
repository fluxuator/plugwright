import { createVitestConfig } from '@fluxuator/plugwright/vite'

export default createVitestConfig({
  setupFiles: ['src/testing/flush-effects.ts'],
  exclude: ['src/visual/**'],
  thresholds: { statements: 80, branches: 75, functions: 80, lines: 80 },
})
