import { Meta, StoryObj } from '@storybook/preact-vite'

import { CountdownRing } from '#ui/countdown-ring.tsx'

import styles from '../guide.module.scss'

const meta = {
  title: 'Components/CountdownRing',
  component: CountdownRing,
  parameters: {
    docs: {
      description: {
        component:
          'A ring with the time left inside. Green, then amber for the last 30 seconds, then red for the last 10.',
      },
    },
  },
  args: {
    remainingMs: 45_000,
    totalMs: 60_000,
    size: 'default',
  },
} satisfies Meta<typeof CountdownRing>

export default meta

type Story = StoryObj<typeof meta>

export const Ring: Story = {}

export const Tones: Story = {
  render: () => (
    <div className={styles['guide-row']}>
      {[150_000, 45_000, 20_000, 5_000].map((remainingMs) => (
        <CountdownRing key={remainingMs} remainingMs={remainingMs} totalMs={180_000} />
      ))}
      <CountdownRing remainingMs={45_000} totalMs={60_000} size="compact" />
    </div>
  ),
}
