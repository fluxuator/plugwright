import { Meta, StoryObj } from '@storybook/preact-vite'

import { formatShortcut } from '#lib/shortcut-format.ts'
import { Keycaps } from '#ui/keycaps.tsx'

const meta = {
  title: 'Components/Keycaps',
  component: Keycaps,
  parameters: {
    docs: {
      description: {
        component:
          "A shortcut shown as keycaps. Pass the result of formatShortcut, which turns Chrome's shortcut string into the right names for the platform. Macintosh shows symbols; screen readers hear the spoken names.",
      },
    },
  },
  args: {
    keys: formatShortcut('Alt+Shift+J', 'other'),
  },
} satisfies Meta<typeof Keycaps>

export default meta

type Story = StoryObj<typeof meta>

export const Shortcut: Story = {}

export const macOS: Story = {
  args: { keys: formatShortcut('Alt+Shift+J', 'mac') },
}

export const NotAssigned: Story = {
  args: { keys: formatShortcut('', 'other') },
}
