import { Icon } from './icon.tsx'
import { IconName } from './icons.ts'
import { PropsWithChildren } from './props.ts'

interface FeedbackLineProps {
  className: string
  icon: IconName
}

/**
 * A short result line with an icon and text, so the outcome never depends on colour. Shared by the popup (copy
 * result), the support card, the websites card and Settings. Pass a `key` when the line must replay its entrance.
 */
function FeedbackLine({ className, icon, children }: PropsWithChildren<FeedbackLineProps>) {
  return (
    <span className={className}>
      <Icon name={icon} className="copy-status-icon" />
      <span>{children}</span>
    </span>
  )
}

interface SuccessStatusProps {
  icon?: IconName
}

export function SuccessStatus({ children, icon = 'check' }: PropsWithChildren<SuccessStatusProps>) {
  return (
    <FeedbackLine className="copy-status-ok" icon={icon}>
      {children}
    </FeedbackLine>
  )
}

export function ErrorStatus({ children }: PropsWithChildren) {
  return (
    <FeedbackLine className="copy-status-error" icon="alertCircle">
      {children}
    </FeedbackLine>
  )
}
