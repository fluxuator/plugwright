import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['src/testing/jest-dom-setup.ts', 'src/testing/flush-effects-setup.ts'],
    sequence: { hooks: 'list' },
    include: ['src/**/*.spec.{ts,tsx}'],
  },
})
