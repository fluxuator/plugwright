import { Meta, StoryObj } from '@storybook/preact-vite'

import { ActionButton } from '#ui/buttons.tsx'
import { EmptyState } from '#ui/empty-state.tsx'
import { SHAPES } from '#ui/icons.ts'

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: {
    docs: {
      description: {
        component: 'One icon, a heading, a description and optional actions. For the popup and panel.',
      },
    },
  },
  argTypes: {
    icon: {
      control: 'select',
      options: Object.keys(SHAPES),
      description: 'Icon above the title',
    },
    tone: {
      control: 'select',
      options: ['neutral', 'active', 'paused', 'attention', 'inactive'],
      description: 'Colour of the icon',
      table: {
        defaultValue: {
          summary: 'neutral',
        },
      },
    },
    variant: {
      control: 'inline-radio',
      options: ['popup', 'panel'],
      description: 'Layout of the popup or of the DevTools panel',
      table: {
        defaultValue: {
          summary: 'popup',
        },
      },
    },
    title: {
      control: 'text',
      description: 'Heading',
    },
    description: {
      control: 'text',
      description: 'Text under the heading',
    },
    hint: {
      control: 'text',
      description: 'Secondary text under the actions',
    },
    lead: {
      control: false,
      description: 'Content above the icon',
    },
    actions: {
      control: false,
      description: 'Buttons under the description',
    },
    visual: {
      control: false,
      description: 'Panel only: own visual instead of the icon',
    },
  },
  args: {
    icon: 'globe',
    tone: 'attention',
    title: 'Nothing here yet',
    description: 'Allow a website to start.',
    actions: <ActionButton tone="enable" icon="check" label="Allow" onClick={() => undefined} />,
  },
} satisfies Meta<typeof EmptyState>

export default meta

type Story = StoryObj<typeof meta>

export const Popup: Story = {}

export const Panel: Story = {
  args: { variant: 'panel' },
}
