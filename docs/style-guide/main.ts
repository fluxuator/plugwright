import { StorybookConfig } from '@storybook/preact-vite'
import { defaultClientConditions, mergeConfig } from 'vite'

const config: StorybookConfig = {
  stories: ['./stories/*.stories.tsx'],
  addons: ['@storybook/addon-docs'],
  framework: '@storybook/preact-vite',
  core: {
    disableTelemetry: true,
  },
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      // Read the sources, not the built package, so an edit shows up at once.
      resolve: { conditions: ['plugwright-source', ...defaultClientConditions] },
      oxc: {
        jsx: {
          runtime: 'automatic',
          importSource: 'preact',
        },
      },
    }),
}

export default config
