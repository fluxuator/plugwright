import '@fluxuator/plugwright/theme.css'
import '@fluxuator/plugwright/settings.css'

import { createPrefStore, Theme } from '@fluxuator/plugwright/lib'
import {
  AppearanceControl,
  mountSettings,
  PrefItem,
  SettingsCard,
  SettingsColumn,
  Toggle,
  usePrefs,
} from '@fluxuator/plugwright/settings'

interface Prefs {
  theme: Theme
  enabled: boolean
}

const store = createPrefStore<Prefs>({ defaults: { theme: 'system', enabled: true } })

function Content() {
  const prefs = usePrefs(store)

  if (!prefs) {
    return null
  }

  return (
    <>
      <SettingsColumn>
        <SettingsCard title="General" icon="gear">
          <PrefItem
            title="Enabled"
            hint="Turns the extension on for every page."
            control={
              <Toggle label="Enabled" checked={prefs.enabled} onChange={(enabled) => void store.set({ enabled })} />
            }
          />
        </SettingsCard>
      </SettingsColumn>
      <SettingsColumn>
        <SettingsCard title="Appearance" icon="lightbulb">
          <AppearanceControl current={prefs.theme} onChange={(theme) => void store.set({ theme })} />
        </SettingsCard>
      </SettingsColumn>
    </>
  )
}

mountSettings({
  app: {
    name: 'Plugwright example',
    tagline: 'One file, a full Settings page.',
    links: {
      github: 'https://github.com/fluxuator/plugwright',
      issues: 'https://github.com/fluxuator/plugwright/issues/new',
      kofi: 'https://ko-fi.com/fluxuator',
      website: 'https://www.shkodiak.com',
    },
    trust: {
      title: 'Your data stays private.',
      text: 'Settings stay in this browser.',
      checks: ['No tracking', 'No telemetry'],
    },
  },
  content: Content,
  diagnostics: () => `Version: ${chrome.runtime.getManifest().version}`,
  diagnosticsNote: 'The report contains only the extension version.',
})
