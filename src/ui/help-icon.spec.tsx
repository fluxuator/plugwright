// @vitest-environment jsdom
/* eslint-disable testing-library/no-container, testing-library/no-node-access -- class names are the contract with the shared styles */

import { render } from '@testing-library/preact'

import { HelpIcon } from './help-icon.tsx'

describe('HelpIcon', () => {
  it('renders the help glyph at the lighter stroke with a size class', () => {
    const { container } = render(<HelpIcon size="section" />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveClass('help-icon', 'help-icon-section')
    expect(svg).toHaveAttribute('stroke-width', '1.75')
  })
})
