import cn from 'clsx'

import { GitHubLink } from './github-link.tsx'
import { Icon } from './icon.tsx'

import styles from './footer.module.scss'

interface FooterProps {
  version: string
  githubHref: string
  privacyText: string
  githubLabel?: string
}

/** Shared privacy line, installed version and source link used by popup and panel footers. */
export function Footer({ version, githubHref, privacyText, githubLabel = 'View source on GitHub' }: FooterProps) {
  return (
    <div className="footer">
      <span className={styles['footer-privacy']}>
        <Icon name="shieldCheck" className={cn(styles['footer-icon'], 'status-privacy')} />
        <span>{privacyText}</span>
      </span>
      <span className={styles['footer-meta']}>
        <span className="footer-version" title="Installed extension version">
          v{version}
        </span>
        <GitHubLink href={githubHref} label={githubLabel} iconClassName={styles['footer-icon']} />
      </span>
    </div>
  )
}
