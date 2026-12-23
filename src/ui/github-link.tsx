import { Icon } from './icon.tsx'

interface GitHubLinkProps {
  href: string
  className?: string
  iconClassName?: string
  label?: string
}

/** Link to a public source repository. The label is both the tooltip and the accessible name. */
export function GitHubLink({ href, className, iconClassName, label = 'View on GitHub' }: GitHubLinkProps) {
  return (
    <a
      className={className ? `github-link ${className}` : 'github-link'}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      aria-label={label}
    >
      <Icon name="github" className={iconClassName} />
    </a>
  )
}
