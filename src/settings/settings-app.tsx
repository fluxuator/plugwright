import { ComponentChildren } from 'preact'

import { AppInfo } from './app-info.ts'
import { KofiLine } from './kofi-line.tsx'
import { SettingsFooter, SettingsHeader, SettingsPage, TrustBlock } from './settings-shell.tsx'
import { SupportCard } from './support-card.tsx'

export interface SettingsAppProps {
  app: AppInfo
  version: string
  diagnostics?: () => string | Promise<string>
  diagnosticsNote?: string
  /** The product cards, usually one or two `SettingsColumn` elements. */
  children: ComponentChildren
}

/** The standard Settings page: header, product cards, support, privacy promise, Ko-fi and footer links. */
export function SettingsApp({ app, version, diagnostics, diagnosticsNote, children }: SettingsAppProps) {
  const { github, issues, support, website, privacy, kofi } = app.links ?? {}

  return (
    <SettingsPage>
      <SettingsHeader title={app.name} tagline={app.tagline} version={version} githubHref={github} logo={app.logo} />
      <div className="cards">{children}</div>
      <SupportCard
        appName={app.name}
        issuesHref={issues}
        supportHref={support}
        diagnostics={diagnostics}
        diagnosticsNote={diagnosticsNote}
      />
      {app.trust && <TrustBlock {...app.trust} />}
      {kofi && <KofiLine appName={app.name} href={kofi} />}
      <SettingsFooter
        links={[
          { href: website ?? null, text: 'Website' },
          { href: privacy ?? null, text: 'Privacy policy' },
        ]}
      />
    </SettingsPage>
  )
}
