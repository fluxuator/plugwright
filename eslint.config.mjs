import a11yConfig from 'eslint-config-fluxuator/a11y'
import reactConfig from 'eslint-config-fluxuator/react'
import reactTypedConfig from 'eslint-config-fluxuator/react/typed'
import reactTestingLibraryConfig from 'eslint-config-fluxuator/react-testing-library'
import vitestConfig from 'eslint-config-fluxuator/vitest'

export default [
  {
    ignores: ['**/dist/**', '**/.wxt/**', 'coverage/**', 'node_modules/**', 'eslint.config.mjs'],
  },
  ...reactConfig,
  ...reactTypedConfig,
  ...reactTestingLibraryConfig,
  ...a11yConfig,
  ...vitestConfig,
  {
    files: ['src/**/*.tsx'],
    rules: { 'react/dom-no-unknown-property': 'off' },
  },
]
