import { Keycap } from '#lib/shortcut-format.ts'

import styles from './keycaps.module.scss'

interface KeycapsProps {
  /** Keys to show, as returned by formatShortcut. Null shows the not-assigned text. */
  keys: Keycap[] | null
  /** Text shown when nothing is assigned. */
  emptyText?: string
}

/**
 * A shortcut as keycaps. The visible symbols are hidden from assistive technology, which reads the spoken names from
 * a visually hidden list instead.
 */
export const Keycaps = ({ keys, emptyText = 'Not assigned' }: KeycapsProps) => {
  if (keys === null) {
    return <span className={styles.empty}>{emptyText}</span>
  }

  return (
    <span className={styles.keycaps}>
      {keys.map((key) => (
        <kbd key={`${key.label}-${key.spoken}`} className={styles.keycap} aria-hidden="true">
          {key.label}
        </kbd>
      ))}
      <span className={styles.visuallyHidden}>{keys.map((key) => key.spoken).join(' ')}</span>
    </span>
  )
}
