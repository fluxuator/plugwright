import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const MANIFEST = resolve(process.cwd(), '{{manifestPath}}')
const PACKAGE = resolve(process.cwd(), 'package.json')

function read(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>
}

function readVersion(path: string): string {
  const version = read(path).version

  if (typeof version !== 'string') {
    throw new Error(`No version in ${path}`)
  }

  return version
}

function check(): void {
  const manifestVersion = readVersion(MANIFEST)
  const packageVersion = readVersion(PACKAGE)

  if (manifestVersion !== packageVersion) {
    throw new Error(`Version mismatch: manifest ${manifestVersion}, package ${packageVersion}`)
  }
  console.log(`Versions match: ${manifestVersion}`)
}

function set(version: string): void {
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`Not a release version: ${version}`)
  }
  for (const path of [MANIFEST, PACKAGE]) {
    const data = read(path)

    data.version = version
    writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`)
  }
}

const [command, value] = process.argv.slice(2)

if (command === 'check') {
  check()
} else if (command === 'set' && value) {
  set(value)
} else {
  console.error('Usage: node scripts/version.ts check | set <version>')
  process.exitCode = 1
}
