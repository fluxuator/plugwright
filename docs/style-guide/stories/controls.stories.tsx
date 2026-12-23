import { Meta, StoryObj } from '@storybook/preact-vite'
import { useState } from 'preact/hooks'

import { PrefItem, SelectField, Toggle } from '#settings/controls.tsx'
import { SettingsCard } from '#settings/settings-shell.tsx'

interface SettingProps {
  /** Name of the setting */
  title: string
  /** Text under the name */
  hint: string
}

const DELAYS = [
  { value: 30, label: '30 seconds' },
  { value: 60, label: '1 minute' },
  { value: null, label: 'Never' },
]

const Settings = ({ title, hint }: SettingProps) => {
  const [enabled, setEnabled] = useState(true)
  const [delay, setDelay] = useState<number | null>(30)

  return (
    <div className="settings">
      <SettingsCard title="General" icon="gear">
        <PrefItem
          title={title}
          hint={hint}
          control={<Toggle label={title} checked={enabled} onChange={setEnabled} />}
        />
        <PrefItem
          title="Clear after"
          hint="A SelectField."
          control={<SelectField label="Clear after" options={DELAYS} value={delay} onChange={setDelay} />}
        />
      </SettingsCard>
    </div>
  )
}

const meta = {
  title: 'Settings/Controls',
  component: Settings,
  parameters: {
    docs: {
      description: {
        component: 'SettingsCard with PrefItem rows. A row takes a Toggle or a SelectField as control.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Name of the setting',
    },
    hint: {
      control: 'text',
      description: 'Text under the name',
    },
  },
  args: {
    title: 'Enabled',
    hint: 'A Toggle.',
  },
} satisfies Meta<typeof Settings>

export default meta

type Story = StoryObj<typeof meta>

export const Card: Story = {}
