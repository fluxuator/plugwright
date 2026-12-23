// @vitest-environment jsdom
/* eslint-disable testing-library/no-container, testing-library/no-node-access -- class names are the contract with the shared styles */

import { render, screen } from '@testing-library/preact'

import { FieldError } from './field-error.tsx'

describe('FieldError', () => {
  it('renders an alert line with the id and icon', () => {
    const { container } = render(<FieldError id="field-error">Enter a valid origin</FieldError>)

    expect(screen.getByRole('alert')).toHaveAttribute('id', 'field-error')
    expect(screen.getByText('Enter a valid origin')).toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveClass('field-error-icon')
  })
})
