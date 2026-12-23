// @vitest-environment jsdom
/* eslint-disable testing-library/no-container, testing-library/no-node-access -- class names are the contract with the shared styles */

import { render } from '@testing-library/preact'

import { Icon } from './icon.tsx'

describe('Icon', () => {
  it('draws a decorative inline svg using the shapes of its file', () => {
    const { container } = render(<Icon name="check" />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('focusable', 'false')
    expect(svg).toHaveAttribute('stroke', 'currentColor')
    expect(svg).toHaveAttribute('stroke-width', '2')
    expect(svg?.querySelectorAll('polyline')).toHaveLength(1)
  })

  it('adds no text, so the text of a button stays its label', () => {
    const { container } = render(<Icon name="help" />)

    expect(container.textContent).toBe('')
  })

  it('accepts a custom class and stroke width', () => {
    const { container } = render(<Icon name="help" className="custom-icon" strokeWidth={1.75} />)

    expect(container.querySelector('svg')).toHaveClass('custom-icon')
    expect(container.querySelector('svg')).toHaveAttribute('stroke-width', '1.75')
  })
})
