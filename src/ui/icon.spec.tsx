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
    expect(svg).toHaveAttribute('fill', 'currentColor')
    expect(svg).toHaveAttribute('data-icon', 'check')
    expect(svg?.querySelectorAll('path')).toHaveLength(1)
  })

  it('accepts a custom class', () => {
    const { container } = render(<Icon name="help" className="custom-icon" />)

    expect(container.querySelector('svg')).toHaveClass('custom-icon')
  })
})
