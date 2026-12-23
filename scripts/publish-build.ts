// Commits the packed package, with dist/, to the `build` branch and prints the commit.
// Extensions install that commit from GitHub, so nothing has to be compiled during their install.
//   pnpm publish:build            commits locally
//   pnpm publish:build --push     commits and pushes the branch
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const BRANCH = 'build'
const root = resolve(import.meta.dirname, '..')
const temp = mkdtempSync(join(tmpdir(), 'plugwright-build-'))
const packed = join(temp, 'package')
const env = { ...process.env, GIT_INDEX_FILE: join(temp, 'index') }

function run(command: string, args: string[], options: { env?: NodeJS.ProcessEnv } = {}): string {
  return execFileSync(command, args, { cwd: root, encoding: 'utf8', ...options }).trim()
}

function branchHead(): string {
  return run('git', ['for-each-ref', '--format=%(objectname)', `refs/heads/${BRANCH}`])
}

try {
  if (run('git', ['status', '--porcelain']) !== '') {
    throw new Error('publish-build: commit your changes first, so the build matches a commit')
  }

  rmSync(join(root, 'dist'), { recursive: true, force: true })
  run('pnpm', ['build'])
  run('npm', ['pack', '--ignore-scripts', '--pack-destination', temp, '--cache', join(temp, 'cache')])

  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as Record<string, unknown>
  const archive = `fluxuator-plugwright-${String(manifest.version)}.tgz`

  run('tar', ['-xzf', join(temp, archive), '-C', temp])

  // Scripts and development dependencies are useless in the packed copy, and scripts could run on install.
  delete manifest.scripts
  delete manifest.devDependencies
  writeFileSync(join(packed, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`)

  run('git', [`--work-tree=${packed}`, 'add', '--all', '--force', '.'], { env })

  const tree = run('git', ['write-tree'], { env })
  const parent = branchHead()
  const source = run('git', ['rev-parse', '--short', 'HEAD'])
  const commit = run('git', [
    'commit-tree',
    tree,
    ...(parent ? ['-p', parent] : []),
    '-m',
    `build: ${String(manifest.version)} from ${source}`,
  ])

  run('git', ['update-ref', `refs/heads/${BRANCH}`, commit])
  if (process.argv.includes('--push')) {
    run('git', ['push', 'origin', BRANCH])
  }
  process.stdout.write(`${commit}\n`)
} finally {
  rmSync(temp, { recursive: true, force: true })
}
