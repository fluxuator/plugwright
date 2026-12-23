// @vitest-environment jsdom
import { render, screen } from '@testing-library/preact'

import { CountBadge } from './count-badge.tsx'

describe('CountBadge', () => {
  it('renders the count in a neutral badge', () => {
    const { container } = render(<CountBadge count={12} />)

    expect(screen.getByText('12')).toBeInTheDocument()
    expect(container.firstElementChild).toHaveClass('count-badge')
  })
})
