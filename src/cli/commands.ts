import { existsSync, readFileSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { findRcFile } from './rc-file.ts'

export interface Invocation {
  /** npm package that owns the tool. */
  pkg: string
  bin: string
  args: string[]
}

const CONFIG_EXTENSIONS = ['ts', 'mts', 'js', 'mjs']
const CONFIG_FILES = CONFIG_EXTENSIONS.map((extension) => `plugwright.config.${extension}`)

// The sibling of this module: a .ts file in the sources, a .js file in the package.
const RC_CONFIG = join(dirname(fileURLToPath(import.meta.url)), `rc-config${extname(import.meta.url)}`)

const BUILD_COMMANDS: Record<string, string[]> = {
  dev: [],
  build: ['build'],
  zip: ['zip'],
  prepare: ['prepare'],
  clean: ['clean'],
}

export const HELP = `Usage: pw <command> [options]

  dev        Start the extension with live reload
  build      Build for production into dist/
  zip        Build and pack the store archive
  submit     Submit packed archives to the stores
  prepare    Generate types, run it after install
  clean      Remove generated files
  test       Run unit tests once, add --watch to keep running
  lint       Run ESLint
  format     Format with Prettier
  typecheck  Run the TypeScript compiler without output

Options go to the tool behind the command, for example: pw build -b firefox`

const invoke = (pkg: string, args: string[], bin = pkg): Invocation => ({
  pkg,
  bin,
  args,
})

const configArgs = (cwd: string, args: string[]): string[] => {
  if (args.some((arg) => arg === '-c' || arg === '--config' || arg.startsWith('--config='))) {
    return []
  }

  const file = CONFIG_FILES.find((name) => existsSync(join(cwd, name)))

  if (file) {
    return ['--config', file]
  }

  return findRcFile(cwd) ? ['--config', RC_CONFIG] : []
}

/** Maps a `pw` command to the tool that runs it, or returns undefined for an unknown command. */
export const resolveCommand = (command: string, args: string[], cwd: string): Invocation | undefined => {
  if (Object.hasOwn(BUILD_COMMANDS, command)) {
    return invoke('wxt', [...BUILD_COMMANDS[command], ...args, ...configArgs(cwd, args)])
  }

  switch (command) {
    case 'submit':
      return invoke('wxt', ['submit', ...args])
    case 'test':
      return invoke('vitest', args.includes('--watch') ? args : ['run', ...args])
    case 'lint':
      return invoke('eslint', args.length > 0 ? args : ['.'])
    case 'format':
      return invoke('prettier', args.length > 0 ? args : ['--write', '.'])
    case 'typecheck':
      return invoke('typescript', ['--noEmit', ...args], 'tsc')

    default:
      return undefined
  }
}

/** Finds the script of a tool installed in the project or in a parent folder. */
export const findBin = (pkg: string, bin: string, cwd: string): string => {
  for (let dir = cwd; ; dir = dirname(dir)) {
    const folder = join(dir, 'node_modules', pkg)
    const file = join(folder, 'package.json')

    if (existsSync(file)) {
      const entry = (JSON.parse(readFileSync(file, 'utf8')) as { bin?: string | Record<string, string> }).bin
      const script = typeof entry === 'string' ? entry : entry?.[bin]

      if (script) {
        return join(folder, script)
      }
    }
    if (dirname(dir) === dir) {
      throw new Error(`"${pkg}" is not installed in this project. Run: pnpm add -D ${pkg}`)
    }
  }
}
