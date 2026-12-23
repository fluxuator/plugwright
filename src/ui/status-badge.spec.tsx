// @vitest-environment jsdom
/* eslint-disable testing-library/no-container, testing-library/no-node-access -- class names are the contract with the shared styles */

import { render, screen } from '@testing-library/preact'

import { InfoChip, StatusBadge } from './status-badge.tsx'

describe('status badges', () => {
  it('renders a tone class, icon and text', () => {
    const { container } = render(
      <StatusBadge tone="success" icon="check">
        Verified
      </StatusBadge>
    )
    const badge = container.querySelector('.chip')

    expect(badge).toHaveClass('tone-success')
    expect(badge?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Verified')).toBeInTheDocument()
  })

  it('maps info chip tones to distinct icons', () => {
    const { container } = render(
      <>
        <InfoChip text="Neutral" />
        <InfoChip text="Success" tone="success" />
        <InfoChip text="Warning" tone="warning" />
        <InfoChip text="Error" tone="error" />
      </>
    )
    const badges = container.querySelectorAll('.chip')

    expect(badges).toHaveLength(4)
    expect(badges[0]).toHaveClass('tone-neutral')
    expect(badges[1]).toHaveClass('tone-success')
    expect(badges[2]).toHaveClass('tone-warning')
    expect(badges[3]).toHaveClass('tone-error')
  })
})
