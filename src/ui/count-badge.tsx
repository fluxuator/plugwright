import styles from './count-badge.module.scss'

interface CountBadgeProps {
  count: number
}

/**
 * A neutral count next to a title: Allowed websites, Related hosts, Detected tokens. The badge is decoration for sighted
 * readers; the title says what is counted, so the number is read as part of the heading.
 */
export function CountBadge({ count }: CountBadgeProps) {
  return <span className={styles['count-badge']}>{count}</span>
}
