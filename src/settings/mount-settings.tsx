import { ComponentType, render } from 'preact'

import { applyTheme, followThemePreference, isTheme, THEME_KEY } from '../lib/appearance.ts'
import { ChromeAdapter, defaultChromeAdapter } from '../lib/chrome-adapter.ts'
import { trackInputModality } from '../lib/input-modality.ts'

import { AppInfo } from './app-info.ts'
import { SettingsApp } from './settings-app.tsx'

export interface MountSettingsOptions {
  app: AppInfo
  /** Renders the product cards. */
  content: ComponentType
  diagnostics?: () => string | Promise<string>
  diagnosticsNote?: string
  /** Defaults to the `#app` element. */
  target?: HTMLElement | null
  adapter?: ChromeAdapter
}

/**
 * Starts a Settings page: applies the stored theme, follows later changes, tracks the input modality and renders the
 * standard page. The theme is the `theme` key in `chrome.storage.local`. Returns a function that unmounts the page.
 */
export function mountSettings({
  app,
  content: Content,
  diagnostics,
  diagnosticsNote,
  target = document.querySelector<HTMLElement>('#app'),
  adapter = defaultChromeAdapter(),
}: MountSettingsOptions): () => void {
  if (!target) {
    throw new Error('mountSettings needs an element with id "app", or an explicit target')
  }

  const stopModality = trackInputModality()
  const stopTheme = followThemePreference({ adapter })

  void adapter.storage.local.get(THEME_KEY).then((stored) => {
    const theme = stored[THEME_KEY]

    if (isTheme(theme)) {
      applyTheme(theme)
    }
  })

  render(
    <SettingsApp
      app={app}
      version={adapter.runtime?.getManifest().version ?? ''}
      diagnostics={diagnostics}
      diagnosticsNote={diagnosticsNote}
    >
      <Content />
    </SettingsApp>,
    target
  )

  return () => {
    render(null, target)
    stopModality()
    stopTheme()
  }
}
