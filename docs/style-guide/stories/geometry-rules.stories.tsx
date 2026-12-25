import { Meta, StoryObj } from '@storybook/preact-vite'

import styles from '../guide.module.scss'

const RULES = [
  {
    name: 'describeElement',
    what: 'Names an element for a failure message: tag, id and classes, such as `div#panel.card.wide`.',
  },
  {
    name: 'outlineNotClipped',
    what: 'Reports when the focus outline of an element is cut off by an ancestor that clips its content.',
  },
  {
    name: 'fullyVisible',
    what: 'Reports when an element is cut off by a clipping ancestor, so the user cannot see all of it.',
  },
  {
    name: 'focusOutlinesWithin',
    what: 'Runs outlineNotClipped on every focusable element under a root and returns all the problems.',
  },
]

const meta = {
  title: 'Testing/Geometry rules',
  parameters: {
    docs: {
      description: {
        component:
          'Checks for rendered UI, used by the visual tests. They read the boxes the browser drew and return problems that name the element, so a failing test says what is wrong and where. Import them from `@fluxuator/plugwright/testing`.',
      },
    },
  },
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Rules: Story = {
  render: () => (
    <table className={styles['guide-table']}>
      <thead>
        <tr>
          <th>Rule</th>
          <th>What it reports</th>
        </tr>
      </thead>
      <tbody>
        {RULES.map((rule) => (
          <tr key={rule.name}>
            <td>
              <code>{rule.name}</code>
            </td>
            <td>{rule.what}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
}
