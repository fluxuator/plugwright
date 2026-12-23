// @vitest-environment jsdom
/* eslint-disable testing-library/no-container, testing-library/no-node-access -- class names are the contract with the shared styles */

import { fireEvent, render, screen } from '@testing-library/preact'

import { ActionButton, BottomActions, PopupStateAction, StateCircle } from './buttons.tsx'

describe('ActionButton and layout helpers', () => {
  it('renders the action label, icon and tone class and runs the handler', () => {
    const onClick = vi.fn()
    const { container } = render(<ActionButton tone="reload" icon="refresh" label="Reload page" onClick={onClick} />)

    const button = screen.getByRole('button', { name: 'Reload page' })

    expect(button).toHaveClass('primary', 'centered')
    expect(container.querySelector('svg')).toBeInTheDocument()
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('wraps children in the bottom actions area', () => {
    const { container } = render(
      <BottomActions>
        <span>Actions</span>
      </BottomActions>
    )

    expect(container.firstElementChild).toHaveClass('popup-actions')
  })

  it('marks passive state circles', () => {
    const { container } = render(<StateCircle passive>Visual</StateCircle>)

    expect(container.firstElementChild).toHaveClass('popup-state-circle', 'popup-state-passive')
  })
})

describe('PopupStateAction', () => {
  it('renders passive informational content without a button', () => {
    const { container } = render(
      <PopupStateAction passive visual={<span>Icon</span>} label="No tokens" description="Open a page" />
    )

    expect(container.querySelector('button')).toBeNull()
    expect(screen.getByText('No tokens')).toBeInTheDocument()
    expect(screen.getByText('Open a page')).toBeInTheDocument()
  })

  it('combines the label and action into the accessible name and runs the click', () => {
    const onClick = vi.fn()

    render(<PopupStateAction visual={<span>Radar</span>} label="Waiting" actionLabel="Pause" onClick={onClick} />)

    const button = screen.getByRole('button', { name: 'Waiting: Pause' })

    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('engages the overlay state on hover and supports label swapping and overlays', () => {
    const { container } = render(
      <PopupStateAction
        visual={<span>Radar</span>}
        label="Waiting"
        actionLabel="Pause"
        overlay="pause"
        swapLabel
        adaptive
        compact
        reserveLabel="Resume"
      />
    )
    const button = screen.getByRole('button', { name: 'Waiting: Pause' })

    expect(button).toHaveClass('has-overlay', 'swap-label', 'is-adaptive', 'is-compact')
    fireEvent.pointerEnter(button)
    expect(button).toHaveClass('is-engaged')
    fireEvent.pointerLeave(button)
    expect(button).not.toHaveClass('is-engaged')
    expect(container.querySelector('.popup-state-overlay')).toBeInTheDocument()
    expect(container.querySelector('.popup-state-label-reserve')).toHaveTextContent('Resume')
  })
})
