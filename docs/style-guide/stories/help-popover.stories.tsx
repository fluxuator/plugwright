import { Meta, StoryObj } from '@storybook/preact-vite'

import { HelpIcon } from '#ui/help-icon.tsx'
import { HelpPopover } from '#ui/help-popover.tsx'

const meta = {
  title: 'Components/HelpPopover',
  component: HelpPopover,
  parameters: {
    docs: {
      description: {
        component: 'A button that opens a small dialog. Escape and a click outside close it.',
      },
    },
  },
  argTypes: {
    id: {
      control: false,
      description: 'Unique id of the dialog',
    },
    dialogLabel: {
      control: 'text',
      description: 'Name of the dialog for screen readers',
    },
    heading: {
      control: 'text',
      description: 'Title with a close button',
    },
    triggerLabel: {
      control: 'text',
      description: 'Name of the button for screen readers',
    },
    triggerClassName: {
      control: false,
      description: 'Class of the button',
    },
    triggerContent: {
      control: false,
      description: 'Content of the button',
    },
    sheet: {
      control: 'boolean',
      description: 'Show as a sheet instead of next to the button',
      table: {
        defaultValue: {
          summary: 'false',
        },
      },
    },
    children: {
      control: false,
      description: 'Content of the dialog',
    },
  },
  args: {
    id: 'guide-help',
    dialogLabel: 'Help',
    heading: 'Help popover',
    triggerClassName: 'help-trigger',
    triggerLabel: 'Show help',
    triggerContent: <HelpIcon size="section" />,
    children: <p>Closes on Escape, on a click outside and on scroll.</p>,
  },
} satisfies Meta<typeof HelpPopover>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
