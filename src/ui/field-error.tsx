import { Icon } from './icon.tsx'
import { PropsWithChildren } from './props.ts'

import styles from './field-error.module.scss'

interface FieldErrorProps {
  id: string
}

/**
 * The validation message under a field. A plain line with an icon, never a status badge: no fill, no border, no pill.
 * Give it an `id` and point the field at it with `aria-describedby`, so screen readers read it with the field.
 */
export function FieldError({ id, children }: PropsWithChildren<FieldErrorProps>) {
  return (
    <p id={id} className="field-error" role="alert">
      <Icon name="alertCircle" className={styles['field-error-icon']} />
      <span>{children}</span>
    </p>
  )
}
