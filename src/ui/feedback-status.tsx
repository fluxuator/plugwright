import { PropsWithChildren } from 'preact/compat'

import { Icon } from './icon.tsx'
import { IconName } from './icons.ts'

import styles from './feedback-status.module.scss'

interface FeedbackLineProps {
  className: string
  icon: IconName
}

/**
 * A short result line with an icon and text, so the outcome never depends on colour. Shared by the popup (copy
 * result), the support card, the websites card and Settings. Pass a `key` when the line must replay its entrance.
 */
const FeedbackLine = ({ className, icon, children }: PropsWithChildren<FeedbackLineProps>) => (
  <span className={className}>
    <Icon name={icon} className={styles['copy-status-icon']} data-pw="copy-status-icon" />
    <span>{children}</span>
  </span>
)

interface SuccessStatusProps {
  icon?: IconName
}

export const SuccessStatus = ({ children, icon = 'check' }: PropsWithChildren<SuccessStatusProps>) => (
  <FeedbackLine className={styles['copy-status-ok']} icon={icon}>
    {children}
  </FeedbackLine>
)

export const ErrorStatus = ({ children }: PropsWithChildren) => (
  <FeedbackLine className={styles['copy-status-error']} icon="alertCircle">
    {children}
  </FeedbackLine>
)
