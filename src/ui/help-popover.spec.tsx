// @vitest-environment jsdom
/* eslint-disable testing-library/no-container, testing-library/no-node-access -- class names are the contract with the shared styles */

import { fireEvent, render, screen } from '@testing-library/preact'

import { HelpPopover } from './help-popover.tsx'

interface PopoverOptions {
  heading?: string
  sheet?: boolean
}

function renderPopover(props: PopoverOptions = {}) {
  return render(
    <HelpPopover
      id="sample-help"
      dialogLabel="About tokens"
      triggerClassName="help-trigger"
      triggerLabel="About tokens"
      triggerContent={<span>?</span>}
      {...props}
    >
      <p>Help content</p>
    </HelpPopover>
  )
}

describe('HelpPopover', () => {
  it('opens and closes from the trigger and labels the dialog', () => {
    renderPopover()

    const trigger = screen.getByRole('button', { name: 'About tokens' })
    const dialog = document.getElementById('sample-help')!

    expect(dialog).toHaveAttribute('hidden')
    fireEvent.click(trigger)
    expect(dialog).not.toHaveAttribute('hidden')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(dialog).toHaveAttribute('aria-label', 'About tokens')
    fireEvent.click(trigger)
    expect(dialog).toHaveAttribute('hidden')
  })

  it('closes on Escape and on an outside click', () => {
    renderPopover()

    const trigger = screen.getByRole('button', { name: 'About tokens' })
    const dialog = document.getElementById('sample-help')!

    fireEvent.click(trigger)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(dialog).toHaveAttribute('hidden')

    fireEvent.click(trigger)
    fireEvent.click(document.body)
    expect(dialog).toHaveAttribute('hidden')
  })

  it('uses a heading as the dialog name, focuses Close and restores trigger focus', () => {
    renderPopover({ heading: 'Related hosts' })

    const trigger = screen.getByRole('button', { name: 'About tokens' })
    const dialog = document.getElementById('sample-help')!

    fireEvent.click(trigger)

    const title = document.getElementById('sample-help-title')!

    expect(dialog).toHaveAttribute('aria-labelledby', 'sample-help-title')
    expect(dialog).not.toHaveAttribute('aria-label')
    expect(title).toHaveTextContent('Related hosts')
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(dialog).toHaveAttribute('hidden')
    expect(trigger).toHaveFocus()
  })

  it('renders a sheet variant inline and closes when the page moves', () => {
    const { container } = renderPopover({ sheet: true })
    const trigger = screen.getByRole('button', { name: 'About tokens' })

    fireEvent.click(trigger)
    expect(container.querySelector('.help-popover-sheet')).toBeInTheDocument()
    fireEvent(window, new Event('scroll'))
    expect(document.getElementById('sample-help')).toHaveAttribute('hidden')
  })
})
