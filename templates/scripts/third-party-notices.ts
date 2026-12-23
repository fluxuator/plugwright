import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const OUTPUT = resolve(process.cwd(), 'THIRD-PARTY-NOTICES.txt')
const LICENSE = resolve(process.cwd(), 'LICENSE')

function notice(): string {
  const license = existsSync(LICENSE) ? readFileSync(LICENSE, 'utf8') : 'License file not found.\n'

  return [
    '{{appName}}',
    'Runtime dependencies and bundled @fluxuator/plugwright code are distributed under their own licenses.',
    '',
    'Plugwright (MIT License)',
    '',
    license.trim(),
    '',
    'Third-party icons and dependencies keep their upstream licenses.',
    '',
  ].join('\n')
}

const content = notice()

if (process.argv[2] === 'check') {
  if (!existsSync(OUTPUT) || readFileSync(OUTPUT, 'utf8') !== content) {
    console.error('THIRD-PARTY-NOTICES.txt is out of date. Run pnpm notices.')
    process.exitCode = 1
  }
} else {
  writeFileSync(OUTPUT, content)
  console.log('Wrote THIRD-PARTY-NOTICES.txt')
}
