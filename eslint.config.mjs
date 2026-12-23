import a11yConfig from '@fluxuator/eslint-config/a11y'
import { allSupportedFiles, onlyTypeScriptFiles } from '@fluxuator/eslint-config/config'
import reactConfig from '@fluxuator/eslint-config/react'
import reactTypedConfig from '@fluxuator/eslint-config/react/typed'
import reactTestingLibraryConfig from '@fluxuator/eslint-config/react-testing-library'
import vitestConfig from '@fluxuator/eslint-config/vitest'

export default [
  {
    ignores: ['storybook-static/**'],
  },
  ...reactConfig,
  ...reactTypedConfig,
  ...reactTestingLibraryConfig,
  ...a11yConfig,
  ...vitestConfig,
  {
    files: allSupportedFiles,
    rules: {
      'fluxuator/expand-objects': 'warn',
    },
  },
  {
    files: [onlyTypeScriptFiles],
    rules: {
      'func-style': ['warn', 'expression', { allowArrowFunctions: true }],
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
