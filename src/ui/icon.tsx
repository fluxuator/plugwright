/* eslint-disable react/dom-no-unknown-property -- Preact without compat needs the real SVG attribute names */

import { IconName, ICONS } from './icons.ts'

interface IconProps {
  name: IconName
  className?: string
  /** Defaults to the shared 2px stroke. Help icons use 1.75px. */
  strokeWidth?: number
  /** Styling hook for an extension, because class names have a hash. */
  // eslint-disable-next-line @typescript-eslint/naming-convention -- a data attribute name
  'data-pw'?: string
}

/** The shapes of an SVG file, without its <svg> element and without the line breaks, which would become text. */
const shapesOf = (svg: string) =>
  svg
    .slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'))
    .replace(/>\s+</g, '><')
    .trim()

/** Decorative inline icon. Colour follows the surrounding text colour through currentColor. */
export const Icon = ({ name, className = 'icon', strokeWidth = 2, 'data-pw': hook }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    data-pw={hook}
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    stroke-width={strokeWidth}
    stroke-linecap="round"
    stroke-linejoin="round"
    // eslint-disable-next-line react/dom-no-dangerously-set-innerhtml -- our own SVG files, bundled at build time
    dangerouslySetInnerHTML={{ __html: shapesOf(ICONS[name]) }} // nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml
  />
)
