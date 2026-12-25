import { Meta, StoryObj } from '@storybook/preact-vite'

import { CountBadge } from '#ui/count-badge.tsx'
import { InfoChip } from '#ui/status-badge.tsx'

import styles from '../guide.module.scss'

const TONES = ['neutral', 'success', 'warning', 'error'] as const

const meta = {
  title: 'Components/Badges',
  component: InfoChip,
  parameters: {
    docs: {
      description: {
        component: 'InfoChip picks an icon for its tone. CountBadge is a number next to a title.',
      },
    },
  },
  argTypes: {
    text: {
      control: 'text',
      description: 'Visible text',
    },
    tone: {
      control: 'inline-radio',
      options: TONES,
      description: 'Meaning of the badge',
      table: {
        defaultValue: {
          summary: 'neutral',
        },
      },
    },
  },
  args: {
    text: 'Success',
    tone: 'success',
  },
} satisfies Meta<typeof InfoChip>

export default meta

type Story = StoryObj<typeof meta>

export const Chip: Story = {}

export const AllTones: Story = {
  render: () => (
    <div className={styles['guide-row']}>
      {TONES.map((tone) => (
        <InfoChip key={tone} tone={tone} text={tone} />
      ))}
      <CountBadge count={3} />
    </div>
  ),
}
