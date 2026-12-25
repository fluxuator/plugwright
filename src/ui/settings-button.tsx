import cn from 'clsx'

import { Icon } from './icon.tsx'

import styles from './settings-button.module.scss'

interface SettingsButtonProps {
  onOpen: () => void
  /** Accessible name. Icon-only, so it must say what it opens. */
  label: string
  /** Tooltip text. */
  tooltip?: string
}

/** Icon-only gear button that opens settings. A 32px hit area, ghost until hovered or pressed. */
export const SettingsButton = ({ onOpen, label, tooltip = 'Settings' }: SettingsButtonProps) => (
  <button
    type="button"
    className={cn('button', 'icon', styles['settings-button'])}
    aria-label={label}
    title={tooltip}
    onClick={onOpen}
    data-pw="settings-button"
  >
    <Icon name="gear" className={styles.icon} />
  </button>
)
