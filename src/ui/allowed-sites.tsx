import cn from 'clsx'

import { CountBadge } from './count-badge.tsx'
import { Icon } from './icon.tsx'

import styles from './allowed-sites.module.scss'

/** One allowed site and what it has under it. Related hosts are optional: a product without them shows none. */
export interface AllowedSite {
  /** Chrome permission pattern, for example "https://example.com/*". Shown as written, and passed back on actions. */
  pattern: string
  /** Paused sites stay allowed but are not read. */
  paused: boolean
  /** Extra origins this site calls, such as an auth server. Empty for a site without related hosts. */
  related: string[]
}

interface AllowedSitesProps {
  sites: AllowedSite[]
  /** Heading text. */
  title?: string
  /** Shown when the list is empty. */
  emptyText?: string
  onRemove: (pattern: string) => void
  onTogglePaused: (pattern: string, paused: boolean) => void
  /** Show a list of related hosts under each site. Off by default. */
  related?: boolean
  onRemoveRelated?: (pattern: string, origin: string) => void
}

/** Allowed sites with pause, remove and an optional list of related hosts under each site. Presentational only. */
export const AllowedSites = ({
  sites,
  title = 'Allowed websites',
  emptyText = 'No websites allowed yet.',
  onRemove,
  onTogglePaused,
  related = false,
  onRemoveRelated,
}: AllowedSitesProps) => (
  <section className={styles.card}>
    <div className={styles.title}>
      <Icon name="globe" className={styles.icon} />
      <span>{title}</span>
      <CountBadge count={sites.length} />
    </div>
    {sites.length === 0 ? (
      <p className={styles.empty}>{emptyText}</p>
    ) : (
      <ul className={styles.list}>
        {sites.map((site) => (
          <SiteRow
            key={site.pattern}
            site={site}
            related={related}
            onRemove={onRemove}
            onTogglePaused={onTogglePaused}
            onRemoveRelated={onRemoveRelated}
          />
        ))}
      </ul>
    )}
  </section>
)

interface SiteRowProps {
  site: AllowedSite
  related: boolean
  onRemove: (pattern: string) => void
  onTogglePaused: (pattern: string, paused: boolean) => void
  onRemoveRelated?: (pattern: string, origin: string) => void
}

const SiteRow = ({ site, related, onRemove, onTogglePaused, onRemoveRelated }: SiteRowProps) => (
  <li className={cn(styles.row, site.paused && styles.paused)}>
    <span className={styles.pattern}>{site.pattern}</span>
    <button
      type="button"
      className={styles.action}
      aria-pressed={site.paused}
      onClick={() => onTogglePaused(site.pattern, !site.paused)}
    >
      {site.paused ? 'Resume' : 'Pause'}
    </button>
    <button
      type="button"
      className={styles.action}
      aria-label={`Remove ${site.pattern}`}
      onClick={() => onRemove(site.pattern)}
    >
      Remove
    </button>
    {related && site.related.length > 0 && (
      <ul className={styles.related} aria-label={`Related hosts of ${site.pattern}`}>
        {site.related.map((origin) => (
          <li key={origin} className={styles.relatedRow}>
            <span>{origin}</span>
            {onRemoveRelated && (
              <button
                type="button"
                className={styles.action}
                aria-label={`Remove related host ${origin}`}
                onClick={() => onRemoveRelated(site.pattern, origin)}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
    )}
  </li>
)
