import { Meta, StoryObj } from '@storybook/preact-vite'
import { fn } from 'storybook/test'

import { ActionButton, BottomActions } from '#ui/buttons.tsx'
import { SHAPES } from '#ui/icons.ts'

const meta = {
  title: 'Components/ActionButton',
  component: ActionButton,
  parameters: {
    docs: {
      description: {
        component: 'The labelled button with an icon. Wrap several in BottomActions to stack them.',
      },
    },
  },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['enable', 'secondary'],
      description: 'enable is the primary action of a screen',
    },
    icon: {
      control: 'select',
      options: Object.keys(SHAPES),
      description: 'Icon before the label',
    },
    label: {
      control: 'text',
      description: 'Visible text',
    },
    onClick: {
      description: 'Called on a click',
    },
  },
  args: {
    tone: 'enable',
    icon: 'check',
    label: 'Allow',
    onClick: fn(),
  },
} satisfies Meta<typeof ActionButton>

export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = {
  args: {
    tone: 'secondary',
    icon: 'close',
    label: 'Cancel',
  },
}

export const Stacked: Story = {
  render: (args) => (
    <BottomActions>
      <ActionButton {...args} />
      <ActionButton {...args} tone="secondary" icon="close" label="Cancel" />
    </BottomActions>
  ),
}
