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
  {
    // Hook names of the build tool contain a colon.
    files: ['src/bundler/index.ts'],
    rules: { '@typescript-eslint/naming-convention': 'off' },
  },
  {
    // The class names are the contract between the components and the shared styles, so the specs read them.
    files: ['src/ui/**/*.spec.tsx'],
    rules: { 'testing-library/no-container': 'off', 'testing-library/no-node-access': 'off' },
  },
  {
    files: ['{src,demo}/**/*.tsx'],
    rules: { 'react/dom-no-unknown-property': 'off' },
  },
]
