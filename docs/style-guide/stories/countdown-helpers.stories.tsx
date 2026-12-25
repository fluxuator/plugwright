import { Meta, StoryObj } from '@storybook/preact-vite'

import {
  COUNTDOWN_CRITICAL_MS,
  COUNTDOWN_WARNING_MS,
  countdownTone,
  formatCountdown,
  remainingShare,
} from '#ui/countdown.ts'

import styles from '../guide.module.scss'

const SAMPLES_MS = [150_000, 45_000, 20_000, 5_000, 0]

const meta = {
  title: 'Components/Countdown helpers',
  parameters: {
    docs: {
      description: {
        component: `Plain functions behind the CountdownRing. They are exported from \`@fluxuator/plugwright/ui\`, so a view can format a time or pick a colour without the ring.

- \`formatCountdown(ms)\`: "42s" under a minute, "2:30" from a minute, never past "9:59", never negative.
- \`countdownTone(ms)\`: "safe", then "warning" at ${COUNTDOWN_WARNING_MS / 1000} s left, then "critical" at ${COUNTDOWN_CRITICAL_MS / 1000} s left.
- \`remainingShare(ms, totalMs)\`: 0 to 1, the share of the delay still left. The ring's arc follows it.`,
      },
    },
  },
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Functions: Story = {
  render: () => (
    <table className={styles['guide-table']}>
      <thead>
        <tr>
          <th>Time left</th>
          <th>formatCountdown</th>
          <th>countdownTone</th>
          <th>remainingShare (of 60 s)</th>
        </tr>
      </thead>
      <tbody>
        {SAMPLES_MS.map((ms) => (
          <tr key={ms}>
            <td>{ms} ms</td>
            <td>
              <code>{formatCountdown(ms)}</code>
            </td>
            <td>
              <code>{countdownTone(ms)}</code>
            </td>
            <td>
              <code>{remainingShare(ms, 60_000).toFixed(2)}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
}
