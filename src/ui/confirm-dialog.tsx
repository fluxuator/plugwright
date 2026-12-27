import { JSX } from 'preact'
import { useCallback, useEffect, useId, useRef, useState } from 'preact/hooks'

import styles from './confirm-dialog.module.scss'

interface AskInput {
  title: string
  message: string
  /** The confirm button. Without it the dialog only informs and has one button, Close. */
  action?: string
}

export type Ask = (input: AskInput) => Promise<boolean>

type Pending = AskInput & { resolve: (sure: boolean) => void; back: HTMLElement | null }

interface ConfirmDialogProps {
  pending: Pending
  close: (sure: boolean) => void
}

const ConfirmDialog = ({ pending, close }: ConfirmDialogProps) => {
  const id = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const firstRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    dialogRef.current?.showModal()
    firstRef.current?.focus()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className={`card ${styles.dialog}`}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
      onClose={() => close(false)}
    >
      <h2 id={`${id}-title`}>{pending.title}</h2>
      <p id={`${id}-message`}>{pending.message}</p>
      <div className={styles.actions}>
        {pending.action !== undefined && (
          <button ref={firstRef} type="button" className="button" onClick={() => close(false)}>
            Cancel
          </button>
        )}
        <button
          ref={pending.action === undefined ? firstRef : undefined}
          type="button"
          className="button primary"
          onClick={() => close(true)}
        >
          {pending.action ?? 'Close'}
        </button>
      </div>
    </dialog>
  )
}

interface Confirm {
  ask: Ask
  dialog: JSX.Element | null
}

/** A modal dialog. `ask` resolves true when the user confirms. The focus goes back to where it was. */
export const useConfirm = (): Confirm => {
  const [pending, setPending] = useState<Pending | null>(null)
  const ask = useCallback<Ask>(
    (input) =>
      new Promise((resolve) => {
        setPending({
          ...input,
          resolve,
          back: document.activeElement as HTMLElement | null,
        })
      }),
    []
  )
  const close = (sure: boolean): void => {
    setPending(null)
    pending?.resolve(sure && pending.action !== undefined)
    pending?.back?.focus()
  }

  return { ask, dialog: pending && <ConfirmDialog pending={pending} close={close} /> }
}
