import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { ExtensionOptions } from '#bundler/index.ts'

/** Options files that `pw` reads if there is no `plugwright.config.*`. The first one wins. */
export const RC_FILES = ['.pwrc', '.pwrc.json', '.plugwrightrc', '.plugwrightrc.json']

export const findRcFile = (cwd: string): string | undefined => RC_FILES.find((name) => existsSync(join(cwd, name)))

/** Reads the extension options from the JSON options file of a project. */
export const readRcFile = (cwd: string): ExtensionOptions => {
  const name = findRcFile(cwd)

  if (!name) {
    throw new Error(`No options file in ${cwd}. Add one of: ${RC_FILES.join(', ')}`)
  }

  let options: unknown

  try {
    options = JSON.parse(readFileSync(join(cwd, name), 'utf8'))
  } catch (error) {
    throw new Error(`${name} is not valid JSON`, { cause: error })
  }

  if (typeof options !== 'object' || options === null || !('manifest' in options)) {
    throw new Error(`${name} must be an object with a "manifest" field`)
  }

  return options as ExtensionOptions
}
