import { Meta, StoryObj } from '@storybook/preact-vite'

import { JsonLeafValue, JsonTree } from '#ui/json-tree.tsx'

import styles from '../guide.module.scss'

const VALUE = {
  sub: '1234567890',
  admin: true,
  exp: 1_900_000_000,
  note: null,
  roles: ['editor', 'viewer'],
  profile: {
    name: 'Jane Doe',
    address: {
      city: 'Springfield',
    },
  },
}

const meta = {
  title: 'Components/JsonTree',
  component: JsonTree,
  parameters: {
    docs: {
      description: {
        component: 'An expandable JSON tree with a colour for each type. Values render as text, never as markup.',
      },
    },
  },
  args: {
    value: VALUE,
  },
} satisfies Meta<typeof JsonTree>

export default meta

type Story = StoryObj<typeof meta>

export const Tree: Story = {}

export const Leaf: Story = {
  render: () => (
    <div className={styles['guide-row']}>
      <JsonLeafValue value="text" />
      <JsonLeafValue value={42} />
      <JsonLeafValue value />
      <JsonLeafValue value={null} />
    </div>
  ),
}
