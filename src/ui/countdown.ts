/** The longest value the countdown shows: 9:59. A longer delay still runs in full, it reads 9:59 at first. */
export const MAX_COUNTDOWN_SECONDS = 9 * 60 + 59

/** Time left at which the countdown turns amber, then red. Fixed, whatever delay is configured. */
export const COUNTDOWN_WARNING_MS = 30_000
export const COUNTDOWN_CRITICAL_MS = 10_000

export type CountdownTone = 'safe' | 'warning' | 'critical'

/** Time left as a compact label: "42s" under a minute, "2:30" from a minute, never past "9:59". Never negative. */
export const formatCountdown = (remainingMs: number): string => {
  const total = Math.min(MAX_COUNTDOWN_SECONDS, Math.max(0, Math.ceil(remainingMs / 1000)))

  if (total < 60) {
    return `${total}s`
  }

  const minutes = Math.floor(total / 60)
  const seconds = String(total % 60).padStart(2, '0')

  return `${minutes}:${seconds}`
}

/** Green while there is time, amber in the final 30 seconds, red in the final 10. */
export const countdownTone = (remainingMs: number): CountdownTone => {
  if (remainingMs <= COUNTDOWN_CRITICAL_MS) {
    return 'critical'
  }

  return remainingMs <= COUNTDOWN_WARNING_MS ? 'warning' : 'safe'
}

/** Share of the delay still left, 0 to 1. The ring and its arc both follow this. */
export const remainingShare = (remainingMs: number, totalMs: number): number =>
  Math.min(1, Math.max(0, remainingMs / totalMs))
