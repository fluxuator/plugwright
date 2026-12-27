// @vitest-environment jsdom

import { render, screen, waitFor } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'

import { Ask, useConfirm } from './confirm-dialog.tsx'

// jsdom has no modal dialogs.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement): void {
    this.open = true
  }
})

const answers: boolean[] = []

interface PageProps {
  input: Parameters<Ask>[0]
}

const Page = ({ input }: PageProps) => {
  const { ask, dialog } = useConfirm()

  return (
    <>
      <button type="button" onClick={() => void ask(input).then((sure) => answers.push(sure))}>
        Open
      </button>
      {dialog}
    </>
  )
}

const open = async (input: Parameters<Ask>[0]): Promise<void> => {
  answers.length = 0
  render(<Page input={input} />)
  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
}

describe('useConfirm', () => {
  it.each([
    ['Remove', true],
    ['Cancel', false],
  ])('answers to %s and gives the focus back', async (name, sure) => {
    await open({
      title: 'Remove site',
      message: 'Sure?',
      action: 'Remove',
    })

    expect(screen.getByRole('dialog', { name: 'Remove site' })).toHaveAccessibleDescription('Sure?')
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name }))
    await waitFor(() => expect(answers).toEqual([sure]))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus()
  })

  it('only closes a message that asks nothing', async () => {
    await open({ title: 'About', message: 'Text' })

    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(answers).toEqual([false]))
  })
})
