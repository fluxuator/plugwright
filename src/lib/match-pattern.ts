/**
 * Containment between Chrome host permission patterns: whether one pattern lies inside another, and which grant covers
 * a target. Parsing lives in site-pattern.ts.
 */

import { parseSitePattern, SitePattern } from './site-pattern.ts'

const DEFAULT_PORT = {
  http: '80',
  https: '443',
}

/** A pattern's whole path is "/*". A URL whose path, query or hash merely ends that way is not one. */
const MATCH_PATTERN = /^(?:[^/?#]*:\/\/)?[^/?#]+\/\*$/

/** True when every origin matched by `sub` is also matched by `grant`. A grant without a port covers every port. */
export const within = (sub: SitePattern, grant: SitePattern): boolean => {
  if (grant.scheme !== '*' && sub.scheme !== grant.scheme) {
    return false
  }
  if (grant.port !== undefined && sub.port !== grant.port) {
    return false
  }
  if (!grant.wildcard) {
    return !sub.wildcard && sub.host === grant.host
  }

  return sub.host === grant.host || sub.host.endsWith(`.${grant.host}`)
}

/** Parses a pattern or an origin such as "https://example.com". Returns undefined when invalid. */
const siteOf = (target: string): SitePattern | undefined => {
  const parsed = parseSitePattern(target)

  if (!parsed.ok) {
    return undefined
  }

  const { site } = parsed

  // A pattern ends in "/*", and without a port it means every port. An origin or a URL without a port is on the
  // default port of its scheme.
  if (site.port !== undefined || site.scheme === '*' || MATCH_PATTERN.test(target.trim())) {
    return site
  }

  return { ...site, port: DEFAULT_PORT[site.scheme] }
}

/** True when `target` (pattern or origin) lies entirely inside `grant`. */
export const isWithinPattern = (target: string, grant: string): boolean => {
  const sub = siteOf(target)
  const parent = siteOf(grant)

  return sub !== undefined && parent !== undefined && within(sub, parent)
}

/**
 * The granted pattern that covers `target`. Exact hosts win over wildcards, so the most specific
 * grant is reported. Returns undefined when nothing covers it.
 */
export const coveringGrant = (target: string, grants: string[]): string | undefined => {
  const hits = grants.filter((grant) => isWithinPattern(target, grant))

  return hits.sort((a, b) => Number(a.includes('*.')) - Number(b.includes('*.')))[0]
}

/** Granted patterns that are entirely inside `target`, for example subdomains a wildcard would add. */
export const includedGrants = (target: string, grants: string[]): string[] =>
  grants.filter((grant) => isWithinPattern(grant, target))

/** True when `target` is the same normalized pattern as one of `grants`. */
export const isSamePattern = (target: string, grants: string[]): boolean => {
  const normalized = parseSitePattern(target)

  if (!normalized.ok) {
    return false
  }

  return grants.some((grant) => {
    const existing = parseSitePattern(grant)

    return existing.ok && existing.pattern === normalized.pattern
  })
}

/**
 * Removes one trailing dot from the host of a target. "example.com." names the same host as "example.com", so a page
 * on that spelling must not escape a pause on the other.
 */
const withoutTrailingDot = (target: string): string =>
  target.replace(/^([^/:]*:\/\/)?([^/:]+)\.((?::\d+)?(?:\/.*)?)$/, '$1$2$3').replace(/^([^/:]+)\.$/, '$1')

/**
 * Pause check: fails closed. A target or an entry that cannot be parsed counts as paused whenever anything is paused,
 * so a spelling the parser does not know cannot slip past the pause.
 */
export const isPausedFor = (paused: string[], target: string): boolean => {
  if (paused.length === 0) {
    return false
  }

  const sub = siteOf(withoutTrailingDot(target))

  if (sub === undefined) {
    return true
  }

  return paused.some((entry) => {
    // A paused origin without a port pauses the host on every port.
    const parsed = parseSitePattern(entry)

    // A target without a known port, such as a pattern for every port, overlaps a pause on any port.
    return !parsed.ok || within(sub, sub.port === undefined ? { ...parsed.site, port: undefined } : parsed.site)
  })
}
