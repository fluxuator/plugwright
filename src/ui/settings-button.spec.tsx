// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/preact'

import { SettingsButton } from './settings-button.tsx'

describe('SettingsButton', () => {
  it('is named by its label and opens settings on click', () => {
    const onOpen = vi.fn()

    render(<SettingsButton label="Open settings" onOpen={onOpen} />)

    const button = screen.getByRole('button', { name: 'Open settings' })

    expect(button).toHaveAttribute('title', 'Settings')
    fireEvent.click(button)
    expect(onOpen).toHaveBeenCalledOnce()
  })
})
