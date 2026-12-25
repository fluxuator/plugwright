// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/preact'

import { RemoveButton } from './remove-button.tsx'

describe('RemoveButton', () => {
  it('names the button and runs the handler on click', () => {
    const onRemove = vi.fn()

    render(<RemoveButton label="Remove token" onRemove={onRemove} />)

    fireEvent.click(screen.getByRole('button', { name: 'Remove token' }))

    expect(onRemove).toHaveBeenCalledOnce()
  })

  it('uses the label as the tooltip unless one is given', () => {
    const { rerender } = render(<RemoveButton label="Remove" onRemove={vi.fn()} />)

    expect(screen.getByRole('button')).toHaveAttribute('title', 'Remove')

    rerender(<RemoveButton label="Remove" tooltip="Delete this row" onRemove={vi.fn()} />)

    expect(screen.getByRole('button')).toHaveAttribute('title', 'Delete this row')
  })

  it('takes the button out of the accessibility tree when inert', () => {
    render(<RemoveButton label="Remove" inert onRemove={vi.fn()} />)

    expect(screen.getByRole('button', { hidden: true })).toHaveAttribute('inert')
  })
})
