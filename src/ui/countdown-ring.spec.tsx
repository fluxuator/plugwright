// @vitest-environment jsdom

import { render, screen } from '@testing-library/preact'

import { countdownTone, formatCountdown, remainingShare } from './countdown.ts'
import { CountdownRing } from './countdown-ring.tsx'

const DESCRIPTION = 'Time until the copied token is cleared from the clipboard'

describe('CountdownRing', () => {
  it('uses the description as the tooltip and accessible name', () => {
    render(<CountdownRing remainingMs={51_000} totalMs={60_000} description={DESCRIPTION} />)

    expect(screen.getByRole('img', { name: `${DESCRIPTION}: 51s left` })).toHaveAttribute('title', DESCRIPTION)
  })

  it('names the ring by the time left when no description is given', () => {
    render(<CountdownRing remainingMs={51_000} totalMs={60_000} />)

    expect(screen.getByRole('img', { name: '51s left' })).toBeInTheDocument()
  })

  it('goes from safe to warning to critical as the time runs out', () => {
    const { rerender } = render(<CountdownRing remainingMs={48_000} totalMs={60_000} />)

    expect(screen.getByRole('img')).toHaveAttribute('data-tone', 'safe')

    rerender(<CountdownRing remainingMs={25_000} totalMs={60_000} />)
    expect(screen.getByRole('img')).toHaveAttribute('data-tone', 'warning')

    rerender(<CountdownRing remainingMs={8_000} totalMs={60_000} />)
    expect(screen.getByRole('img')).toHaveAttribute('data-tone', 'critical')
  })

  it('shows the time left inside the ring', () => {
    render(<CountdownRing remainingMs={150_000} totalMs={600_000} />)

    expect(screen.getByText('2:30')).toBeInTheDocument()
  })
})

describe('countdown helpers', () => {
  it('formats seconds under a minute and minutes from a minute, never past 9:59', () => {
    expect(formatCountdown(42_000)).toBe('42s')
    expect(formatCountdown(150_000)).toBe('2:30')
    expect(formatCountdown(3_600_000)).toBe('9:59')
    expect(formatCountdown(-5_000)).toBe('0s')
  })

  it('switches tone at 30 and 10 seconds', () => {
    expect(countdownTone(31_000)).toBe('safe')
    expect(countdownTone(30_000)).toBe('warning')
    expect(countdownTone(10_000)).toBe('critical')
  })

  it('clamps the share of delay left between 0 and 1', () => {
    expect(remainingShare(30_000, 60_000)).toBe(0.5)
    expect(remainingShare(90_000, 60_000)).toBe(1)
    expect(remainingShare(-1, 60_000)).toBe(0)
  })
})
