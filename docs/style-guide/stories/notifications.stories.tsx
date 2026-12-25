import { Meta, StoryObj } from '@storybook/preact-vite'
import { useState } from 'preact/hooks'

import { announce } from '#ui/announce.ts'
import { ActionButton } from '#ui/buttons.tsx'
import { ErrorStatus, SuccessStatus } from '#ui/feedback-status.tsx'
import { FieldError } from '#ui/field-error.tsx'

import styles from '../guide.module.scss'

interface NotificationProps {
  /** What happened */
  message: string
  /** How the line looks */
  kind: 'success' | 'error' | 'field'
}

/** Shows the line and reads it to a screen reader, as an extension does after a copy. */
const Notification = ({ message, kind }: NotificationProps) => {
  const [shown, setShown] = useState(0)

  return (
    <div className={styles['guide-column']}>
      <ActionButton
        tone="enable"
        icon="check"
        label="Show notification"
        onClick={() => {
          setShown(shown + 1)
          announce(message)
        }}
      />
      {shown > 0 && kind === 'success' && <SuccessStatus key={shown}>{message}</SuccessStatus>}
      {shown > 0 && kind === 'error' && <ErrorStatus key={shown}>{message}</ErrorStatus>}
      {shown > 0 && kind === 'field' && <FieldError id="guide-error">{message}</FieldError>}
    </div>
  )
}

const meta = {
  title: 'Components/Notifications',
  component: Notification,
  parameters: {
    docs: {
      description: {
        component:
          'SuccessStatus, ErrorStatus and FieldError are the visible lines. announce() reads a text to screen readers.',
      },
    },
  },
  argTypes: {
    message: {
      control: 'text',
      description: 'What happened',
    },
    kind: {
      control: 'inline-radio',
      options: ['success', 'error', 'field'],
      description: 'How the line looks',
    },
  },
  args: {
    message: 'Copied',
    kind: 'success',
  },
} satisfies Meta<typeof Notification>

export default meta

type Story = StoryObj<typeof meta>

export const Success: Story = {}

export const Failure: Story = {
  args: {
    message: 'Could not copy',
    kind: 'error',
  },
}

export const InvalidField: Story = {
  args: {
    message: 'Enter a valid address.',
    kind: 'field',
  },
}
