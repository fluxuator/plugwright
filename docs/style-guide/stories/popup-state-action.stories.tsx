import { Meta, StoryObj } from '@storybook/preact-vite'
import { fn } from 'storybook/test'

import { PopupStateAction } from '#ui/buttons.tsx'
import { Icon } from '#ui/icon.tsx'

const meta = {
  title: 'Components/PopupStateAction',
  component: PopupStateAction,
  parameters: {
    docs: {
      description: {
        component: 'The one round action of a popup state. The circle and the label are one button.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'The text of the state',
    },
    actionLabel: {
      control: 'text',
      description: 'What a click does. Hover and focus swap the label for it',
    },
    overlay: {
      control: 'inline-radio',
      options: ['pause', 'play'],
      description: 'Glyph over the visual on hover',
    },
    swapLabel: {
      control: 'boolean',
      description: 'Swap the label on hover and focus',
    },
    passive: {
      control: 'boolean',
      description: 'A state without an action',
    },
    description: {
      control: 'text',
      description: 'Text under a passive state',
    },
    visual: {
      control: false,
      description: 'Content of the circle',
    },
    onClick: {
      description: 'Called on a click',
    },
  },
  args: {
    visual: <Icon name="globe" className="popup-state-icon" />,
    label: 'Active',
    actionLabel: 'Pause',
    overlay: 'pause',
    swapLabel: true,
    onClick: fn(),
  },
} satisfies Meta<typeof PopupStateAction>

export default meta

type Story = StoryObj<typeof meta>

export const Active: Story = {}

export const Passive: Story = {
  args: {
    passive: true,
    label: 'Unsupported page',
    description: 'Open a website to start.',
    visual: <Icon name="ban" className="popup-state-icon" />,
  },
}
