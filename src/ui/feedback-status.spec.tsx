// @vitest-environment jsdom
/* eslint-disable testing-library/no-container, testing-library/no-node-access -- class names are the contract with the shared styles */

import { render, screen } from '@testing-library/preact'

import { ErrorStatus, SuccessStatus } from './feedback-status.tsx'

describe('feedback status lines', () => {
  it('renders success with a check icon by default and supports another icon', () => {
    const { container, rerender } = render(<SuccessStatus>Copied</SuccessStatus>)

    expect(screen.getByText('Copied')).toBeInTheDocument()
    expect(container.querySelector('.copy-status-ok')).toBeInTheDocument()

    rerender(<SuccessStatus icon="clipboard">Saved</SuccessStatus>)
    expect(container.querySelector('.copy-status-ok')).toBeInTheDocument()
  })

  it('renders errors with the alert icon', () => {
    const { container } = render(<ErrorStatus>Copy failed</ErrorStatus>)

    expect(screen.getByText('Copy failed')).toBeInTheDocument()
    expect(container.querySelector('.copy-status-error')).toBeInTheDocument()
  })
})
