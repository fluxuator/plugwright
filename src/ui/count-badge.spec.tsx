// @vitest-environment jsdom
/* eslint-disable testing-library/no-node-access -- class names are the contract with the shared styles */

import { render, screen } from '@testing-library/preact'

import { CountBadge } from './count-badge.tsx'

import styles from './count-badge.module.scss'

describe('CountBadge', () => {
  it('renders the count in a neutral badge', () => {
    const { container } = render(<CountBadge count={12} />)

    expect(screen.getByText('12')).toBeInTheDocument()
    expect(container.firstElementChild).toHaveClass(styles['count-badge'])
  })
})
