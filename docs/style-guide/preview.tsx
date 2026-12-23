import { Preview } from '@storybook/preact-vite'

import { applyTheme, isTheme } from '#lib/appearance.ts'
import { trackInputModality } from '#lib/input-modality.ts'

import '#theme.css'
import '#settings.css'
import './guide.css'

trackInputModality()

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    controls: {
      expanded: true,
    },
  },
  globalTypes: {
    theme: {
      description: 'Theme of the components',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: ['system', 'light', 'dark'],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, context) => {
      const { theme } = context.globals

      if (isTheme(theme)) {
        applyTheme(theme)
      }

      return <Story />
    },
  ],
}

export default preview
