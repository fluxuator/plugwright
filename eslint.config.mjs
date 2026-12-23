import a11yConfig from 'eslint-config-fluxuator/a11y'
import reactConfig from 'eslint-config-fluxuator/react'
import reactTypedConfig from 'eslint-config-fluxuator/react/typed'
import reactTestingLibraryConfig from 'eslint-config-fluxuator/react-testing-library'
import vitestConfig from 'eslint-config-fluxuator/vitest'

import expandObjects from './eslint-rules/expand-objects.mjs'

export default [
  {
    ignores: ['**/dist/**', '**/.wxt/**', 'coverage/**', 'node_modules/**', 'eslint.config.mjs', 'eslint-rules/**'],
  },
  ...reactConfig,
  ...reactTypedConfig,
  ...reactTestingLibraryConfig,
  ...a11yConfig,
  ...vitestConfig,
  {
    files: ['**/*.{ts,tsx,mjs}'],
    ignores: ['src/ui/icons.ts'],
    plugins: {
      local: { rules: { 'expand-objects': expandObjects } },
    },
    rules: { 'local/expand-objects': 'warn' },
  },
]
