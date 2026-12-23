import { Icon } from './icon.tsx'
import { IconName } from './icons.ts'
import { PropsWithChildren } from './props.ts'

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'error'

interface StatusBadgeProps {
  tone: BadgeTone
  icon: IconName
}

/** Soft tinted status pill with an icon and text. Informational, never interactive. */
export function StatusBadge({ tone, icon, children }: PropsWithChildren<StatusBadgeProps>) {
  return (
    <span className={`chip tone-${tone}`}>
      <Icon name={icon} className="chip-icon" />
      <span>{children}</span>
    </span>
  )
}

const INFO_ICON: Record<BadgeTone, IconName> = {
  neutral: 'help',
  success: 'check',
  warning: 'shieldAlert',
  error: 'circleX',
}

interface InfoChipProps {
  text: string
  tone?: BadgeTone
}

/** Information badge with a tone. Each tone has its own icon, so meaning never depends on colour. */
export function InfoChip({ text, tone = 'neutral' }: InfoChipProps) {
  return (
    <StatusBadge tone={tone} icon={INFO_ICON[tone]}>
      {text}
    </StatusBadge>
  )
}
