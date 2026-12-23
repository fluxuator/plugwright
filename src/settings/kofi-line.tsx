import { Icon } from '#ui/icon.tsx'

interface KofiLineProps {
  appName: string
  href: string
}

/** Ko-fi row. A plain link with a bundled cup image: nothing loads from ko-fi.com. */
export function KofiLine({ appName, href }: KofiLineProps) {
  return (
    <p className="support-line">
      <span>Enjoy using {appName}?</span>
      <a className="button primary support-button" href={href} target="_blank" rel="noopener noreferrer">
        <span className="kofi-mark" aria-hidden="true" />
        <span>Support me on Ko-fi</span>
        <Icon name="external" className="external-mark" />
      </a>
    </p>
  )
}
