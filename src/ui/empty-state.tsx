import cn from 'clsx'
import { ComponentChildren } from 'preact'

import { Icon } from './icon.tsx'
import { IconName } from './icons.ts'

import styles from './empty-state.module.scss'

export type EmptyVariant = 'popup' | 'panel'

/** Shared empty state: one icon, a heading, a description and optional actions, centred. Popup and panel use it. */
export type EmptyTone = 'neutral' | 'active' | 'paused' | 'attention' | 'inactive'

interface EmptyStateProps {
  icon: IconName
  tone?: EmptyTone
  title: string
  description: string
  /** Optional content above the icon, for example a setup progress line. */
  lead?: ComponentChildren
  actions?: ComponentChildren
  /** Optional secondary text under the actions: plain text, or text with one inline link. */
  hint?: ComponentChildren
  /** The DevTools panel layout: an 80px visual, centred in the available area. The popup keeps its own sizes. */
  variant?: EmptyVariant
  /** Panel only: a ready visual, such as an animated or branded mark, instead of the icon in a circle. */
  visual?: ComponentChildren
}

export const EmptyState = ({
  icon,
  tone = 'neutral',
  title,
  description,
  lead,
  actions,
  hint,
  variant = 'popup',
  visual,
}: EmptyStateProps) => {
  const content = (
    <>
      <p className={styles['empty-title']} data-pw="empty-title">
        {title}
      </p>
      <p className="empty-description">{description}</p>
      {actions !== undefined && (
        <div className={styles['empty-actions']} data-pw="empty-actions">
          {actions}
        </div>
      )}
      {hint !== undefined && <div className="empty-hint">{hint}</div>}
    </>
  )

  if (variant === 'panel') {
    return (
      <div className={cn('empty-state', styles['is-panel'])} data-testid="empty-state" data-tone={tone}>
        {visual !== undefined ? (
          <span className={cn(styles['empty-visual'], 'is-custom')} data-pw="empty-visual">
            {visual}
          </span>
        ) : (
          <span className={cn(styles['empty-visual'], styles[`empty-visual-${tone}`])} data-pw="empty-visual">
            <Icon name={icon} className={styles['empty-visual-icon']} />
          </span>
        )}
        {content}
      </div>
    )
  }

  const iconNode = <Icon name={icon} className={cn(styles['empty-icon'], styles[`empty-icon-${tone}`])} />

  return (
    <div className="empty-state" data-testid="empty-state" data-tone={tone}>
      {lead}
      {tone !== 'neutral' ? (
        <span className={cn(styles['empty-badge'], styles[`empty-badge-${tone}`])}>{iconNode}</span>
      ) : (
        iconNode
      )}
      {content}
    </div>
  )
}
