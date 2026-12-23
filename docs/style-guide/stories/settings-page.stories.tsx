import { Meta, StoryObj } from '@storybook/preact-vite'

import { SettingsApp } from '#settings/settings-app.tsx'
import { SettingsCard, SettingsColumn } from '#settings/settings-shell.tsx'

const GITHUB = 'https://github.com/fluxuator/plugwright'

const meta = {
  title: 'Settings/Page',
  component: SettingsApp,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'The whole Settings page. An extension passes its data and its own cards.',
      },
    },
  },
  argTypes: {
    app: {
      control: 'object',
      description: 'Name, tagline, links and the privacy block',
    },
    version: {
      control: 'text',
      description: 'Version in the header',
    },
    diagnosticsNote: {
      control: 'text',
      description: 'What the diagnostic report contains',
    },
    diagnostics: {
      control: false,
      description: 'Builds the diagnostic report',
    },
    children: {
      control: false,
      description: 'Cards of the extension',
    },
  },
  args: {
    app: {
      name: 'Plugwright',
      tagline: 'The standard Settings page.',
      links: {
        github: GITHUB,
        issues: `${GITHUB}/issues/new`,
        support: 'mailto:help@example.com',
        website: 'https://example.com',
        privacy: 'https://example.com/privacy',
        kofi: 'https://ko-fi.com/fluxuator',
      },
      trust: {
        title: 'Your data stays private.',
        text: 'Settings stay in this browser.',
        checks: ['No tracking', 'No telemetry'],
      },
    },
    version: '1.0.0',
    diagnostics: () => 'Version: 1.0.0',
    diagnosticsNote: 'The report contains only the version.',
    children: (
      <SettingsColumn>
        <SettingsCard title="Your settings" icon="gear">
          <p>Cards of the extension go here.</p>
        </SettingsCard>
      </SettingsColumn>
    ),
  },
} satisfies Meta<typeof SettingsApp>

export default meta

type Story = StoryObj<typeof meta>

export const Page: Story = {}
