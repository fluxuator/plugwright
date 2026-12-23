import { ComponentChildren } from 'preact'

import { Icon } from './icon.tsx'
import { IconName } from './icons.ts'

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'error'

/** Soft tinted status pill with an icon and text. Informational, never interactive. */
export function StatusBadge({
  tone,
  icon,
  children,
}: {
  tone: BadgeTone
  icon: IconName
  children: ComponentChildren
}) {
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

/** Information badge with a tone. Each tone has its own icon, so meaning never depends on colour. */
export function InfoChip({ text, tone = 'neutral' }: { text: string; tone?: BadgeTone }) {
  return (
    <StatusBadge tone={tone} icon={INFO_ICON[tone]}>
      {text}
    </StatusBadge>
  )
}
