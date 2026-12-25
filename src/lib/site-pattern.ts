/**
 * Parses user input into a Chrome host permission pattern and normalizes it.
 *
 * Supported input is a subset of Chrome match patterns (https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns):
 *   https://example.com/*     HTTPS only
 *   *://example.com/*         HTTP and HTTPS
 *   https://*.example.com/*   the domain and its subdomains
 *   *://localhost/*           any local host, any port
 *   http://localhost:3000/*   one specific port (Chrome needs an explicit http or https scheme for ports)
 * Ordinary URLs and bare hostnames are accepted and normalized into the same form.
 * Paths are not part of a host permission, so they are dropped and reported as a note.
 * A pattern without a port covers every port. A pattern with a port, the default one included, covers only that port.
 */

import { defaultSchemeFor } from './origin.ts'
import { parsePortRange, rangePorts } from './port-range.ts'

type PatternScheme = 'http' | 'https' | '*'

export interface SitePattern {
  scheme: PatternScheme
  /** Hostname without the leading "*.". */
  host: string
  /** True for *.host, which covers the host itself and every subdomain. */
  wildcard: boolean
  /** Explicit port, as written, the default port included. Undefined means every port. */
  port?: string
}

interface ParsedPattern {
  ok: true
  /** Normalized Chrome match pattern, always ending in /*. */
  pattern: string
  site: SitePattern
  /** Changes or assumptions the user should see before access is requested. */
  notes: string[]
}

interface ParsedPatterns {
  ok: true
  patterns: string[]
  notes: string[]
}

interface RejectedPattern {
  ok: false
  error: string
}

export type PatternResult = ParsedPattern | RejectedPattern

const PATH_NOTE = 'Paths are ignored. A host permission covers the whole host.'

const HTTP_DEFAULT_NOTE = 'You gave no scheme, so the extension uses HTTP for localhost.'
const HTTPS_DEFAULT_NOTE = 'You gave no scheme, so the extension uses HTTPS only.'

const SCHEME_PREFIX = /^([a-z*][a-z0-9+.-]*):\/\//i

const reject = (error: string): RejectedPattern => ({ ok: false, error })

const formatPattern = (site: SitePattern): string => {
  const port = site.port === undefined ? '' : `:${site.port}`

  return `${site.scheme}://${site.wildcard ? '*.' : ''}${site.host}${port}/*`
}

interface NormalizedHostname {
  hostname: string
  converted: boolean
}

/** Accepts a hostname in standard form. Non-ASCII names are converted to punycode by the URL parser. */
/** Lowercase DNS labels separated by dots, no trailing dot. */
const PLAIN_HOSTNAME = /^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/

const normalizeHostname = (host: string): NormalizedHostname | null => {
  let hostname: string

  try {
    hostname = new URL(`https://${host}`).hostname
  } catch {
    return null
  }

  const ascii = [...host].every((char) => char.charCodeAt(0) < 128)

  // ASCII input must already be in standard form, so "0x7f.1" or "a%2Fb" are rejected instead of rewritten.
  if (ascii && hostname !== host) {
    return null
  }
  // Whatever the URL parser produced must be a plain DNS name. Unicode dots and separators can normalize into
  // characters the matcher does not expect, so the output is checked again instead of trusted.
  if (!PLAIN_HOSTNAME.test(hostname)) {
    return null
  }

  return { hostname, converted: !ascii }
}

/**
 * Parses user input into a normalized Chrome match pattern. Never throws.
 * Rejections carry a short message that the settings page shows inline.
 */
export const parseSitePattern = (input: string): PatternResult => {
  const raw = input.trim()

  if (raw === '') {
    return reject('Enter a website, such as example.com or https://example.com/*.')
  }
  if (/\s/.test(raw)) {
    return reject('Remove the spaces from the address.')
  }

  const notes: string[] = []
  let scheme: PatternScheme | undefined
  let rest = raw
  const schemeMatch = SCHEME_PREFIX.exec(raw)

  if (schemeMatch) {
    const name = schemeMatch[1].toLowerCase()

    if (name !== 'http' && name !== 'https' && name !== '*') {
      return reject(`The ${schemeMatch[1]}:// scheme is not supported. Use https://, http://, or *:// for both.`)
    }
    scheme = name
    rest = raw.slice(schemeMatch[0].length)
  } else if (raw.includes('://')) {
    return reject('Start the address with a scheme such as https://, http://, or *://.')
  }

  const slash = rest.indexOf('/')
  const authority = slash === -1 ? rest : rest.slice(0, slash)

  // Characters that start a different URL part once parsed. Rejected before parsing, so the host is never ambiguous.
  if (/[\\?#]/.test(authority)) {
    return reject('Remove the characters \\ ? # from the address.')
  }

  const path = slash === -1 ? '' : rest.slice(slash)

  if (authority.includes('@')) {
    return reject('Addresses with user names are not supported.')
  }
  if (authority.startsWith('[')) {
    return reject('IPv6 addresses are not supported yet.')
  }

  let hostPart = authority
  let port: string | undefined
  const portMatch = /:([^:]*)$/.exec(authority)

  if (portMatch) {
    hostPart = authority.slice(0, portMatch.index)

    const digits = portMatch[1]

    if (!/^\d{1,5}$/.test(digits) || Number(digits) < 1 || Number(digits) > 65535) {
      return reject('A port must be a number from 1 to 65535.')
    }
    if (scheme === '*') {
      return reject('Chrome accepts ports only with http:// or https://. Write the scheme you need.')
    }
    port = String(Number(digits))
  }
  if (path !== '' && path !== '/' && path !== '/*') {
    notes.push(PATH_NOTE)
  }

  if (hostPart === '*') {
    return reject('You cannot allow all websites at once. Add the websites you use one at a time.')
  }

  let host = hostPart.toLowerCase()
  let wildcard = false

  if (host.includes('*')) {
    if (!host.startsWith('*.') || host.slice(2).includes('*')) {
      return reject(
        'Wildcards only work as the first label, like *.example.com. Partial wildcards such as *example.com are not supported.'
      )
    }
    host = host.slice(2)
    wildcard = true
    if (!host.includes('.') && host !== 'localhost') {
      return reject('A wildcard needs a full domain, such as *.example.com.')
    }
  }

  if (host === '') {
    return reject('Enter a hostname after the scheme, such as example.com.')
  }
  if (host.endsWith('.')) {
    return reject('Remove the trailing dot from the hostname.')
  }

  const hostname = normalizeHostname(host)

  if (!hostname) {
    return reject(`"${hostPart}" is not a valid hostname.`)
  }
  if (hostname.converted) {
    notes.push(`The extension uses ${hostname.hostname} for matching.`)
  }

  if (scheme === undefined) {
    scheme = defaultSchemeFor(hostname.hostname)

    // `*://` is refused with a port, so the advice for HTTPS depends on whether there is one.
    const httpsAdvice = port === undefined ? 'Write *:// to include HTTP.' : 'Write http:// for HTTP.'

    notes.push(
      scheme === 'http' ? `${HTTP_DEFAULT_NOTE} Write https:// for HTTPS.` : `${HTTPS_DEFAULT_NOTE} ${httpsAdvice}`
    )
  }

  const site: SitePattern = {
    scheme,
    host: hostname.hostname,
    wildcard,
    ...(port === undefined ? {} : { port }),
  }

  return {
    ok: true,
    pattern: formatPattern(site),
    site,
    notes,
  }
}

/**
 * Parses the Add field: one pattern, or a port range such as "localhost:8002-8005" that gives one pattern per port.
 * Each port goes through parseSitePattern, so every rule of a single pattern applies to every port.
 */
export const parseSitePatterns = (input: string): ParsedPatterns | RejectedPattern => {
  const parsed = parsePortRange(input)

  if (parsed.kind === 'error') {
    return reject(parsed.message)
  }
  if (parsed.kind === 'none') {
    const single = parseSitePattern(input)

    return single.ok
      ? {
          ok: true,
          patterns: [single.pattern],
          notes: single.notes,
        }
      : single
  }

  const patterns: string[] = []
  const seen = new Set<string>()
  const notes = new Set<string>()

  for (const port of rangePorts(parsed.range)) {
    const result = parseSitePattern(`${parsed.range.host}:${port}`)

    if (!result.ok) {
      return result
    }
    if (!seen.has(result.pattern)) {
      seen.add(result.pattern)
      patterns.push(result.pattern)
    }
    // A range refuses a scheme, so the single-pattern advice to write one does not apply to it.
    result.notes.forEach((note) =>
      notes.add([HTTP_DEFAULT_NOTE, HTTPS_DEFAULT_NOTE].find((prefix) => note.startsWith(prefix)) ?? note)
    )
  }

  if (parsed.range.hasPath) {
    notes.add(PATH_NOTE)
  }

  return {
    ok: true,
    patterns,
    notes: [...notes],
  }
}

/**
 * The pattern that replaces an address which has a path, or null when there is nothing to cut. A host permission
 * covers the whole host, so the path is removed where the user can see it, instead of staying in the field.
 */
export const withoutPath = (input: string): string | null => {
  const parsed = parsePortRange(input)

  if (parsed.kind === 'range') {
    const { host, start, end, hasPath } = parsed.range

    return hasPath && parseSitePatterns(input).ok ? `${host}:${start}-${end}` : null
  }

  const result = parseSitePattern(input)

  return result.ok && result.notes.includes(PATH_NOTE) ? result.pattern : null
}
