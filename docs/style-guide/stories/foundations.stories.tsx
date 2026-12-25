import { Meta, StoryObj } from '@storybook/preact-vite'

import { Footer } from '#ui/footer.tsx'
import { Icon } from '#ui/icon.tsx'
import { IconName, ICONS } from '#ui/icons.ts'

import styles from '../guide.module.scss'

const NAMES = Object.keys(ICONS) as IconName[]
const COLORS = [
  '--bg',
  '--panel',
  '--surface',
  '--border',
  '--fg',
  '--muted',
  '--primary',
  '--color-active',
  '--color-error',
]

const meta = {
  title: 'Foundations',
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Icons: Story = {
  render: () => (
    <ul className={styles['guide-grid']}>
      {NAMES.map((name) => (
        <li key={name}>
          <Icon name={name} />
          {name}
        </li>
      ))}
    </ul>
  ),
}

export const Colors: Story = {
  render: () => (
    <ul className={styles['guide-grid']}>
      {COLORS.map((name) => (
        <li key={name}>
          <span className={styles['guide-swatch']} style={{ background: `var(${name})` }} />
          {name}
        </li>
      ))}
    </ul>
  ),
}

export const PopupFooter: Story = {
  render: () => <Footer version="1.0.0" githubHref="https://github.com/example" privacyText="Local processing only." />,
}
