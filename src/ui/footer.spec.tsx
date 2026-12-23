// @vitest-environment jsdom
/* eslint-disable testing-library/no-node-access -- class names are the contract with the shared styles */

import { render, screen } from '@testing-library/preact'

import { Footer } from './footer.tsx'
import { GitHubLink } from './github-link.tsx'

describe('GitHubLink', () => {
  it('opens the repository in a new tab with an accessible name', () => {
    render(<GitHubLink href="https://example.test/repo" className="extra" iconClassName="icon-extra" />)

    const link = screen.getByRole('link', { name: 'View on GitHub' })

    expect(link).toHaveAttribute('href', 'https://example.test/repo')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveClass('github-link', 'extra')
    expect(link.querySelector('svg')).toHaveClass('icon-extra')
  })
})

describe('Footer', () => {
  it('shows the product-provided privacy text, version and source link', () => {
    render(
      <Footer version="1.2.3" githubHref="https://example.test/repo" privacyText="Stays local" githubLabel="Source" />
    )

    expect(screen.getByText('Stays local')).toBeInTheDocument()
    expect(screen.getByText('v1.2.3')).toHaveAttribute('title', 'Installed extension version')
    expect(screen.getByRole('link', { name: 'Source' })).toHaveAttribute('href', 'https://example.test/repo')
  })
})
