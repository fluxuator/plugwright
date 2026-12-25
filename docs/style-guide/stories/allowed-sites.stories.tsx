import { Meta, StoryObj } from '@storybook/preact-vite'

import { AllowedSite, AllowedSites } from '#ui/allowed-sites.tsx'

const SITES: AllowedSite[] = [
  {
    pattern: 'https://example.com/*',
    paused: false,
    related: ['https://auth.example.com'],
  },
  {
    pattern: 'https://paused.test/*',
    paused: true,
    related: [],
  },
]

const meta = {
  title: 'Components/Allowed sites',
  component: AllowedSites,
  parameters: {
    docs: {
      description: {
        component:
          "The list of sites the extension may read, with pause and remove. Set related to show each site's related hosts, such as an auth server, and remove them one by one. Products without related hosts leave it off.",
      },
    },
  },
  args: {
    sites: SITES,
    onRemove: () => {},
    onTogglePaused: () => {},
  },
} satisfies Meta<typeof AllowedSites>

export default meta

type Story = StoryObj<typeof meta>

export const Sites: Story = {}

export const WithRelatedHosts: Story = {
  args: {
    related: true,
    onRemoveRelated: () => {},
  },
}

export const Empty: Story = {
  args: { sites: [] },
}
