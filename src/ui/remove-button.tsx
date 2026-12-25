import cn from 'clsx'

import { Icon } from './icon.tsx'

import styles from './remove-button.module.scss'

interface RemoveButtonProps {
  onRemove: () => void
  /** Accessible name. */
  label?: string
  /** Tooltip text. */
  tooltip?: string
  /** Extra classes, for the place the button sits in: a corner, a row, a toolbar. */
  className?: string
  /** Takes the button out of focus and out of the accessibility tree while another control covers its place. */
  inert?: boolean
}

/** Trash icon that removes one item. Put it beside the item's other controls, never inside them. No confirmation. */
export const RemoveButton = ({
  onRemove,
  label = 'Remove',
  tooltip = label,
  className,
  inert = false,
}: RemoveButtonProps) => (
  <button
    type="button"
    className={cn(styles['remove-button'], className)}
    aria-label={label}
    title={tooltip}
    inert={inert}
    onClick={onRemove}
    data-pw="remove-button"
  >
    <Icon name="trash2" className={styles.icon} />
  </button>
)
