/* eslint-disable vitest/no-conditional-expect -- a property has something to check only for an accepted input */
import * as fc from 'fast-check'

import { isPausedFor, isSamePattern, isWithinPattern } from './match-pattern.ts'
import { accessPattern, originOf, originPattern, patternToOrigin } from './origin.ts'
import { MAX_PORT_RANGE, parsePortRange } from './port-range.ts'
import { formatShortcut } from './shortcut-format.ts'
import { parseSitePattern, parseSitePatterns, withoutPath } from './site-pattern.ts'

// Addresses built from the parts the parsers treat specially, which random strings almost never hit.
const address = fc
  .tuple(
    fc.constantFrom('', 'http://', 'https://', '*://', 'HTTPS://', 'ftp://'),
    fc.constantFrom('', '*.', '*'),
    fc.oneof(fc.domain(), fc.constantFrom('localhost', '127.0.0.1', '0x7f.1', 'a_b.test', 'пример.укр', 'a..b', '')),
    fc.constantFrom('', '.', ':0', ':80', ':443', ':0080', ':65536', ':8000-8005', ':-', ':x'),
    fc.constantFrom('', '/', '/*', '/a/*', '?q=/*', '#h')
  )
  .map((parts) => parts.join(''))

const input = fc.oneof(fc.string({ unit: 'binary' }), address)

describe('parsers', () => {
  it('accepts only patterns that parse to themselves', async () => {
    await fc.assert(
      fc.property(input, (text) => {
        const parsed = parseSitePattern(text)

        if (parsed.ok) {
          expect(parseSitePattern(parsed.pattern)).toMatchObject({
            ok: true,
            pattern: parsed.pattern,
          })
          expect(isSamePattern(text, [parsed.pattern])).toBe(true)
          expect(isWithinPattern(parsed.pattern, parsed.pattern)).toBe(true)
        }
      })
    )
  })

  it('never throws on the Add field and drops a path only into an accepted value', async () => {
    await fc.assert(
      fc.property(input, (text) => {
        parseSitePatterns(text)

        const stripped = withoutPath(text)

        if (stripped !== null) {
          expect(parseSitePatterns(stripped).ok).toBe(true)
        }
      })
    )
  })

  it('keeps a port range inside its limits', async () => {
    await fc.assert(
      fc.property(input, (text) => {
        const parsed = parsePortRange(text)

        if (parsed.kind === 'range') {
          const { start, end } = parsed.range

          expect(start).toBeGreaterThanOrEqual(1)
          expect(end).toBeLessThanOrEqual(65535)
          expect(end - start).toBeGreaterThanOrEqual(0)
          expect(end - start).toBeLessThan(MAX_PORT_RANGE)
        }
      })
    )
  })

  it('round-trips the origin of any web page', async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.webUrl(), input), (url) => {
        const origin = originOf(url)

        if (origin !== null) {
          expect(originOf(origin)).toBe(origin)
          expect(patternToOrigin(originPattern(origin))).toBe(origin.includes('*') ? null : origin)
          expect(accessPattern(origin)).toMatch(/:\d+\/\*$/)
        }
      })
    )
  })

  it('pauses a page whenever its own origin is paused', async () => {
    await fc.assert(
      fc.property(fc.webUrl({ withFragments: true, withQueryParameters: true }), (url) => {
        const origin = originOf(url)

        if (origin !== null) {
          expect(isPausedFor([origin], url)).toBe(true)
          expect(isPausedFor([origin], origin)).toBe(true)
        }
      })
    )
  })

  it('pauses a paused host in its trailing-dot spelling', async () => {
    await fc.assert(
      fc.property(input, input, (first, second) => {
        const parsed = parseSitePattern(first)

        if (parsed.ok && !parsed.site.wildcard) {
          const { scheme, host, port } = parsed.site
          const page = `${scheme === '*' ? 'https' : scheme}://${host}.${port ? `:${port}` : ''}/`

          expect(isPausedFor([parsed.pattern], page)).toBe(true)
        }
        isPausedFor([first], second)
      })
    )
  })

  it('formats any shortcut into keycaps with a label and a spoken form', async () => {
    await fc.assert(
      fc.property(
        fc.string({ unit: 'binary' }),
        fc.constantFrom('mac' as const, 'other' as const),
        (text, platform) => {
          for (const keycap of formatShortcut(text, platform) ?? []) {
            expect(typeof keycap.label).toBe('string')
            expect(typeof keycap.spoken).toBe('string')
          }
        }
      )
    )
  })
})
