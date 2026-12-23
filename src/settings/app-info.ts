import { ComponentChildren } from 'preact'

/** Public links of an extension. A missing or null link hides its button, so no page points to a placeholder. */
export interface AppLinks {
  github?: string | null
  /** New issue form behind "Report an issue". */
  issues?: string | null
  /** A support page or a `mailto:` link behind "Contact support". */
  support?: string | null
  website?: string | null
  privacy?: string | null
  kofi?: string | null
}

/** The privacy promise above the footer. */
export interface AppTrust {
  title: string
  text: string
  checks: string[]
}

/** Everything product specific that the standard Settings page shows. */
export interface AppInfo {
  name: string
  tagline: string
  logo?: ComponentChildren
  links?: AppLinks
  trust?: AppTrust
}
