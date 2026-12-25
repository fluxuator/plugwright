import cn from 'clsx'

import { countdownTone, formatCountdown, remainingShare } from './countdown.ts'

import styles from './countdown-ring.module.scss'

const RING_RADIUS = 16.5
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

interface CountdownRingProps {
  remainingMs: number
  totalMs: number
  /** What the ring counts down: its tooltip and accessible name. The name always ends with the time left. */
  description?: string
  /** `compact` is the toolbar size, the height of the compact controls beside it. */
  size?: 'default' | 'compact'
}

export const CountdownRing = ({ remainingMs, totalMs, description, size = 'default' }: CountdownRingProps) => {
  const tone = countdownTone(remainingMs)
  const label = formatCountdown(remainingMs)
  const arcOffset = RING_LENGTH * (1 - remainingShare(remainingMs, totalMs))

  return (
    <span
      className={cn(styles.countdown, styles[tone], size === 'compact' && styles.compact)}
      role="img"
      aria-label={description ? `${description}: ${label} left` : `${label} left`}
      title={description}
      data-tone={tone}
    >
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        <circle
          cx={20}
          cy={20}
          r={RING_RADIUS}
          className={styles.track}
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={0}
          transform="rotate(-90 20 20)"
        />
        <circle
          cx={20}
          cy={20}
          r={RING_RADIUS}
          className={styles.arc}
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={arcOffset}
          transform="rotate(-90 20 20)"
        />
      </svg>
      <span className={cn(styles.text, label.length > 3 && styles.textLong)}>{label}</span>
    </span>
  )
}
