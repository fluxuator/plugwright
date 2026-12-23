import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { readRcFile } from './rc-file.ts'

describe('options file', () => {
  let cwd: string

  beforeEach(() => {
    cwd = mkdtempSync(join(tmpdir(), 'pw-rc-'))
  })

  afterEach(() => {
    rmSync(cwd, { recursive: true })
  })

  it.each(['.pwrc', '.pwrc.json', '.plugwrightrc', '.plugwrightrc.json'])('reads %s', (name) => {
    writeFileSync(join(cwd, name), '{ "manifest": { "name": "Demo" } }')

    expect(readRcFile(cwd).manifest.name).toBe('Demo')
  })

  it('names the file that is not valid JSON', () => {
    writeFileSync(join(cwd, '.pwrc'), '{')

    expect(() => readRcFile(cwd)).toThrow('.pwrc is not valid JSON')
  })

  it('rejects a file without a manifest', () => {
    writeFileSync(join(cwd, '.pwrc'), '{}')

    expect(() => readRcFile(cwd)).toThrow('"manifest"')
  })
})
