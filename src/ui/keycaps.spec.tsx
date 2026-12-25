// @vitest-environment jsdom

import { render, screen } from '@testing-library/preact'

import { formatShortcut } from '#lib/shortcut-format.ts'

import { Keycaps } from './keycaps.tsx'

describe('Keycaps', () => {
  it('shows the not-assigned text when there are no keys', () => {
    render(<Keycaps keys={null} />)

    expect(screen.getByText('Not assigned')).toBeInTheDocument()
  })

  it('hides the symbols from assistive technology and reads the spoken names', () => {
    render(<Keycaps keys={formatShortcut('Alt+J', 'mac')} />)

    expect(screen.getByText('⌥')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Option J', { selector: 'span' })).toBeInTheDocument()
  })
})
