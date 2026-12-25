import { Meta, StoryObj } from '@storybook/preact-vite'

import { RemoveButton } from '#ui/remove-button.tsx'
import { SettingsButton } from '#ui/settings-button.tsx'

const meta = {
  title: 'Components/Icon buttons',
  component: RemoveButton,
  parameters: {
    docs: {
      description: {
        component:
          'Two icon-only buttons. RemoveButton is a trash icon that removes one item, placed beside its other controls. SettingsButton is a gear icon that opens settings, a 32px ghost button. Both need an accessible label.',
      },
    },
  },
  args: {
    label: 'Remove',
    onRemove: () => {},
  },
} satisfies Meta<typeof RemoveButton>

export default meta

type Story = StoryObj<typeof meta>

export const Remove: Story = {}

export const Settings: Story = {
  render: () => <SettingsButton label="Open settings" onOpen={() => {}} />,
}
