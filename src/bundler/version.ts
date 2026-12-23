import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** Chrome accepts up to four dot-separated integers, each 0 to 65535, and no prerelease suffix. */
export const isChromeVersion = (value: string): boolean =>
  /^\d+(\.\d+){0,3}$/.test(value) && value.split('.').every((part) => Number(part) <= 65535)

/** Next local build version: `<version>.<n>`, with `n` kept in `.dev-build-number`. */
export const nextDevVersion = (root: string, version: string): string => {
  const counter = join(root, '.dev-build-number')
  const previous = existsSync(counter) ? Number(readFileSync(counter, 'utf8').trim()) : 0
  const next = (Number.isInteger(previous) && previous > 0 ? previous : 0) + 1

  writeFileSync(counter, `${next}\n`)

  return `${version}.${next}`
}
