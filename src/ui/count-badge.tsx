import styles from './count-badge.module.scss'

interface CountBadgeProps {
  count: number
}

/**
 * A neutral count next to a title: Allowed websites, Related hosts, Detected tokens. The badge is visual only. The
 * title names the items, and a screen reader reads the number as part of the heading.
 */
export const CountBadge = ({ count }: CountBadgeProps) => <span className={styles['count-badge']}>{count}</span>
