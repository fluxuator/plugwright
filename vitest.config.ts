import { defaultClientConditions, defaultServerConditions } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { conditions: ['plugwright-source', ...defaultClientConditions] },
  ssr: {
    resolve: {
      conditions: ['plugwright-source', ...defaultServerConditions],
    },
  },
  test: {
    css: {
      include: /\.module\.scss$/,
    },
    environment: 'node',
    globals: true,
    setupFiles: ['src/testing/jest-dom-setup.ts', 'src/testing/flush-effects-setup.ts'],
    sequence: {
      hooks: 'list',
    },
    include: ['src/**/*.spec.{ts,tsx}'],
  },
})
