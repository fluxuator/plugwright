import { GitHubLink } from './github-link.tsx'
import { Icon } from './icon.tsx'

/** Shared privacy line, installed version and source link used by popup and panel footers. */
export function Footer({
  version,
  githubHref,
  privacyText,
  githubLabel = 'View source on GitHub',
}: {
  version: string
  githubHref: string
  privacyText: string
  githubLabel?: string
}) {
  return (
    <div className="footer">
      <span className="footer-privacy">
        <Icon name="shieldCheck" className="footer-icon status-privacy" />
        <span>{privacyText}</span>
      </span>
      <span className="footer-meta">
        <span className="footer-version" title="Installed extension version">
          v{version}
        </span>
        <GitHubLink href={githubHref} label={githubLabel} iconClassName="footer-icon" />
      </span>
    </div>
  )
}
