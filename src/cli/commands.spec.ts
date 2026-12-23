import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { findBin, resolveCommand } from './commands.ts'

describe('pw commands', () => {
  let cwd: string

  beforeEach(() => {
    cwd = mkdtempSync(join(tmpdir(), 'pw-'))
  })

  afterEach(() => {
    rmSync(cwd, { recursive: true })
  })

  it('passes the project config and the options to the build tool', () => {
    writeFileSync(join(cwd, 'plugwright.config.ts'), '')

    expect(resolveCommand('dev', [], cwd)?.args).toEqual(['--config', 'plugwright.config.ts'])
    expect(resolveCommand('build', ['-b', 'firefox'], cwd)).toEqual({
      pkg: 'wxt',
      bin: 'wxt',
      args: ['build', '-b', 'firefox', '--config', 'plugwright.config.ts'],
    })
  })

  it('builds from an options file if there is no config', () => {
    writeFileSync(join(cwd, '.pwrc'), '{}')

    expect(resolveCommand('build', [], cwd)?.args.at(-1)).toMatch(/rc-config\.ts$/)

    writeFileSync(join(cwd, 'plugwright.config.ts'), '')

    expect(resolveCommand('build', [], cwd)?.args.at(-1)).toBe('plugwright.config.ts')
  })

  it('keeps an explicit config', () => {
    writeFileSync(join(cwd, 'plugwright.config.ts'), '')

    expect(resolveCommand('zip', ['-c', 'other.ts'], cwd)?.args).toEqual(['zip', '-c', 'other.ts'])
  })

  it('runs tests once unless asked to watch', () => {
    expect(resolveCommand('test', ['a.spec.ts'], cwd)?.args).toEqual(['run', 'a.spec.ts'])
    expect(resolveCommand('test', ['--watch'], cwd)?.args).toEqual(['--watch'])
  })

  it('rejects unknown commands, also names inherited from Object', () => {
    expect(resolveCommand('nope', [], cwd)).toBeUndefined()
    expect(resolveCommand('toString', [], cwd)).toBeUndefined()
  })

  it('finds a tool in a parent folder and explains a missing one', () => {
    const tool = join(cwd, 'node_modules', 'tool')
    const nested = join(cwd, 'packages', 'app')

    mkdirSync(tool, { recursive: true })
    mkdirSync(nested, { recursive: true })
    writeFileSync(
      join(tool, 'package.json'),
      JSON.stringify({
        bin: { tool: 'bin/tool.js' },
      })
    )

    expect(findBin('tool', 'tool', nested)).toBe(join(tool, 'bin/tool.js'))
    expect(() => findBin('missing-tool', 'missing-tool', nested)).toThrow('pnpm add -D missing-tool')
  })
})
