import { IconName, ICONS } from './icons.ts'

interface IconProps {
  name: IconName
  className?: string
  /** Styling hook for an extension, since class names are hashed. */
  // eslint-disable-next-line @typescript-eslint/naming-convention -- a data attribute name
  'data-pw'?: string
}

/** The shapes of an SVG file, without its <svg> element. */
const shapesOf = (svg: string) => svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'))

/** Decorative inline icon. Colour follows the surrounding text colour through currentColor. */
export const Icon = ({ name, className = 'icon', 'data-pw': hook }: IconProps) => (
  <svg
    viewBox="0 0 256 256"
    className={className}
    data-pw={hook}
    aria-hidden="true"
    focusable="false"
    fill="currentColor"
    data-icon={name}
    // eslint-disable-next-line react/dom-no-dangerously-set-innerhtml -- our own SVG files, bundled at build time
    dangerouslySetInnerHTML={{ __html: shapesOf(ICONS[name]) }}
  />
)
