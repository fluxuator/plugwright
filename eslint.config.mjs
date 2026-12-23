import {allSupportedFiles} from 'eslint-config-fluxuator/config'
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
    files: allSupportedFiles,
    ignores: ['src/ui/icons.ts'],
    rules: {
      'fluxuator/expand-objects': 'warn',
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'func-style': ['warn', 'expression', {allowArrowFunctions: true}],
      'prefer-arrow-callback': 'warn',
      // The list replaces the one of the shared config, so it repeats its WithStatement
      'no-restricted-syntax': [
        'warn',
        'WithStatement',
        {
          selector: 'TSTypeAnnotation > TSTypeLiteral',
          message: 'Name this object type: move it to an interface.',
        },
      ],
    },
  },
]
