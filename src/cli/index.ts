#!/usr/bin/env node
import { spawn } from 'node:child_process'

import { findBin, HELP, resolveCommand } from './commands.ts'

const [command = 'help', ...args] = process.argv.slice(2)
const cwd = process.cwd()

const run = (): void => {
  if (command === 'help' || command === '--help' || command === '-h') {
    process.stdout.write(`${HELP}\n`)

    return
  }

  const invocation = resolveCommand(command, args, cwd)

  if (!invocation) {
    throw new Error(`Unknown command "${command}"\n\n${HELP}`)
  }

  const script = findBin(invocation.pkg, invocation.bin, cwd)
  const child = spawn(process.execPath, [script, ...invocation.args], { cwd, stdio: 'inherit' })

  // The terminal sends Ctrl+C to the child too. Wait for it, so it can close the browser and its server.
  process.on('SIGINT', () => undefined)
  process.on('SIGTERM', () => child.kill('SIGTERM'))
  child.on('exit', (code) => {
    process.exitCode = code ?? 1
  })
}

try {
  run()
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
}
