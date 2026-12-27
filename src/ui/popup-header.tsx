import { ComponentChildren } from 'preact'

import { SettingsButton } from './settings-button.tsx'

import styles from './popup-header.module.scss'

interface PopupHeaderProps {
  /** Product name. It also names the settings button. */
  title: string
  logo: ComponentChildren
  onOpenSettings: () => void
}

/** The brand row of a toolbar popup: logo and name on one line, the settings gear on the right. */
export const PopupHeader = ({ title, logo, onOpenSettings }: PopupHeaderProps) => (
  <div className="row">
    <div className={styles.brand}>
      {logo}
      <h1 className="title">{title}</h1>
    </div>
    <SettingsButton label={`${title} settings`} onOpen={onOpenSettings} />
  </div>
)
