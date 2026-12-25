// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/preact'

import { AllowedSite, AllowedSites } from './allowed-sites.tsx'

const SITES: AllowedSite[] = [
  {
    pattern: 'https://example.com/*',
    paused: false,
    related: ['https://auth.example.com'],
  },
  {
    pattern: 'https://paused.test/*',
    paused: true,
    related: [],
  },
]

describe('AllowedSites', () => {
  it('shows the empty text when no site is allowed', () => {
    render(<AllowedSites sites={[]} onRemove={vi.fn()} onTogglePaused={vi.fn()} />)

    expect(screen.getByText('No websites allowed yet.')).toBeInTheDocument()
  })

  it('pauses and removes a site by its pattern', () => {
    const onRemove = vi.fn()
    const onTogglePaused = vi.fn()

    render(<AllowedSites sites={SITES} onRemove={onRemove} onTogglePaused={onTogglePaused} />)

    fireEvent.click(screen.getByRole('button', { name: 'Pause https://example.com/*' }))
    expect(onTogglePaused).toHaveBeenCalledWith('https://example.com/*', true)

    fireEvent.click(screen.getByRole('button', { name: 'Remove https://paused.test/*' }))
    expect(onRemove).toHaveBeenCalledWith('https://paused.test/*')
  })

  it('hides related hosts unless the related option is on', () => {
    render(<AllowedSites sites={SITES} onRemove={vi.fn()} onTogglePaused={vi.fn()} />)

    expect(screen.queryByRole('list', { name: 'Related hosts of https://example.com/*' })).toBeNull()
  })

  it('lists related hosts under their site and removes one by origin', () => {
    const onRemoveRelated = vi.fn()

    render(
      <AllowedSites
        sites={SITES}
        related
        onRemove={vi.fn()}
        onTogglePaused={vi.fn()}
        onRemoveRelated={onRemoveRelated}
      />
    )

    expect(screen.getByRole('list', { name: 'Related hosts of https://example.com/*' })).toHaveTextContent(
      'https://auth.example.com'
    )

    fireEvent.click(screen.getByRole('button', { name: 'Remove related host https://auth.example.com' }))
    expect(onRemoveRelated).toHaveBeenCalledWith('https://example.com/*', 'https://auth.example.com')
  })
})
