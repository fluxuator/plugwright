// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/preact'

import { PopupHeader } from './popup-header.tsx'

describe('PopupHeader', () => {
  it('shows the product name and opens its settings from the gear', () => {
    const onOpenSettings = vi.fn()

    render(<PopupHeader title="Demo" logo={<img alt="Demo logo" />} onOpenSettings={onOpenSettings} />)

    expect(screen.getByRole('heading', { name: 'Demo' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Demo logo' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Demo settings' }))
    expect(onOpenSettings).toHaveBeenCalledOnce()
  })
})
