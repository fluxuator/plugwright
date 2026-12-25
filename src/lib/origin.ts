/** Origin of an http(s) URL such as "https://example.com:8443", or null for any other URL. */
export const originOf = (url: string | undefined | null): string | null => {
  if (!url) {
    return null
  }
  try {
    const parsed = new URL(url)

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }

    return parsed.origin
  } catch {
    return null
  }
}

/**
 * Chrome permission pattern for one origin, without its subdomains. An origin on the default port has no port, and
 * Chrome then matches every port of the host.
 */
export const originPattern = (origin: string): string => `${origin}/*`

/** Inverse of originPattern. Returns null for patterns that are not single-origin. */
export const patternToOrigin = (pattern: string): string | null => {
  if (!pattern.endsWith('/*')) {
    return null
  }

  const origin = pattern.slice(0, -2)

  if (origin.includes('*')) {
    return null
  }

  return originOf(origin) === origin ? origin : null
}

/**
 * Scheme used when the user writes no scheme. Local development servers run over plain HTTP, so localhost gets
 * http; every other host gets https. `host` is a bare hostname, without port or path.
 */
export const defaultSchemeFor = (host: string): 'http' | 'https' =>
  host.toLowerCase() === 'localhost' ? 'http' : 'https'
