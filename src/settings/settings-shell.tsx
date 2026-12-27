import { ComponentChildren } from 'preact'
import { PropsWithChildren } from 'preact/compat'

import { GitHubLink } from '#ui/github-link.tsx'
import { Icon } from '#ui/icon.tsx'
import { IconName } from '#ui/icons.ts'

import styles from './settings-shell.module.scss'

export interface SettingsHeaderProps {
  title: string
  tagline: string
  version: string
  /** Without it the header shows no source link. */
  githubHref?: string | null
  logo?: ComponentChildren
  githubLabel?: string
  githubLinkClassName?: string
  githubIconClassName?: string
}

/** Shared Settings header: product logo, title, tagline, version and source link. */
export const SettingsHeader = ({
  title,
  tagline,
  version,
  githubHref,
  logo,
  githubLabel = 'View on GitHub',
  githubLinkClassName = 'settings-github',
  githubIconClassName = styles['settings-github-icon'],
}: SettingsHeaderProps) => (
  <header className={styles['settings-header']}>
    {logo}
    <div>
      <h1>{title}</h1>
      <p>{tagline}</p>
    </div>
    <div className={styles['header-meta']}>
      <span className="version" title="Installed extension version">
        v{version}
      </span>
      {githubHref && (
        <GitHubLink
          href={githubHref}
          label={githubLabel}
          className={githubLinkClassName}
          iconClassName={githubIconClassName}
        />
      )}
    </div>
  </header>
)

export const SettingsPage = ({ children }: PropsWithChildren) => <main className="settings">{children}</main>

export const SettingsColumn = ({ children }: PropsWithChildren) => <div className="column">{children}</div>

interface SettingsCardProps {
  title: string
  icon?: IconName
  iconTone?: 'muted' | 'active' | 'inspect' | 'privacy'
}

export const SettingsCard = ({ title, icon, iconTone = 'muted', children }: PropsWithChildren<SettingsCardProps>) => (
  <section className="card">
    <div className="card-title">
      {icon !== undefined && <Icon name={icon} className={`card-icon card-icon-${iconTone}`} />}
      <span>{title}</span>
    </div>
    {children}
  </section>
)

interface TrustBlockProps {
  title: string
  text: string
  checks: string[]
  icon?: IconName
}

export const TrustBlock = ({ title, text, checks, icon = 'shieldCheck' }: TrustBlockProps) => (
  <section className={styles['trust']}>
    <div className={styles['trust-heading']}>
      <Icon name={icon} className={styles['trust-icon']} />
      <h2>{title}</h2>
    </div>
    <p className={styles['trust-text']}>{text}</p>
    <ul className={styles['trust-checks']}>
      {checks.map((statement) => (
        <li key={statement}>
          <Icon name="check" className={styles['check-icon']} />
          <span>{statement}</span>
        </li>
      ))}
    </ul>
  </section>
)

export interface FooterLink {
  href: string | null
  text: string
  /** Shown as a button while there is no page to link to, for example to open the text in a dialog. */
  onSelect?: () => void
}

interface SettingsFooterProps {
  links: FooterLink[]
  navLabel?: string
}

/** The footer shows an entry only if it has a destination or an action. */
export const SettingsFooter = ({ links, navLabel = 'Project links' }: SettingsFooterProps) => {
  const present = links.filter((link) => link.href !== null || link.onSelect !== undefined)

  if (present.length === 0) {
    return null
  }

  return (
    <footer className={styles['settings-footer']}>
      <nav className={styles['footer-links']} data-pw="footer-links" aria-label={navLabel}>
        {present.map((link) =>
          link.href === null ? (
            <button key={link.text} type="button" onClick={link.onSelect}>
              {link.text}
            </button>
          ) : (
            <a key={link.text} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.text}
            </a>
          )
        )}
      </nav>
    </footer>
  )
}
