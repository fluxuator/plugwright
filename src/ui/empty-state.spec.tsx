// @vitest-environment jsdom
/* eslint-disable testing-library/no-container, testing-library/no-node-access -- class names are the contract with the shared styles */

import { render, screen } from '@testing-library/preact'

import { EmptyState } from './empty-state.tsx'

describe('EmptyState', () => {
  it('renders the popup variant with badge, title, description, actions and hint', () => {
    const { container } = render(
      <EmptyState
        icon="alertCircle"
        tone="attention"
        title="No tokens"
        description="Open a page"
        lead={<span>Setup</span>}
        actions={<button type="button">Reload</button>}
        hint="Or check settings"
      />
    )

    expect(container.querySelector('[data-tone="attention"]')).toBeInTheDocument()
    expect(screen.getByText('Setup')).toBeInTheDocument()
    expect(screen.getByText('No tokens')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
    expect(screen.getByText('Or check settings')).toBeInTheDocument()
    expect(screen.getByTestId('empty-state')).toHaveClass('empty-state')
  })

  it('renders the neutral icon without a badge and omits optional parts', () => {
    const { container } = render(<EmptyState icon="keyRound" title="Empty" description="Nothing here" />)

    expect(container.querySelector('.empty-badge')).toBeNull()
    expect(container.querySelector('.empty-icon-neutral')).toBeInTheDocument()
    expect(container.querySelector('.empty-actions')).toBeNull()
    expect(container.querySelector('.empty-hint')).toBeNull()
  })

  it('renders the panel variant with a custom visual or a tone circle', () => {
    const { container, rerender } = render(
      <EmptyState
        variant="panel"
        icon="radar"
        title="Waiting"
        description="Listening"
        visual={<span className="custom-visual">Visual</span>}
      />
    )

    expect(container.querySelector('.empty-visual.is-custom')).toBeInTheDocument()

    rerender(<EmptyState variant="panel" icon="radar" tone="paused" title="Paused" description="Resume to scan" />)
    expect(container.querySelector('.empty-visual-paused')).toBeInTheDocument()
    expect(container.querySelector('.is-custom')).toBeNull()
  })
})
