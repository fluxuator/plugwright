import a11yConfig from 'eslint-config-fluxuator/a11y'
import { allSupportedFiles, onlyTypeScriptFiles } from 'eslint-config-fluxuator/config'
import reactConfig from 'eslint-config-fluxuator/react'
import reactTypedConfig from 'eslint-config-fluxuator/react/typed'
import reactTestingLibraryConfig from 'eslint-config-fluxuator/react-testing-library'
import vitestConfig from 'eslint-config-fluxuator/vitest'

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
