import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { copyDocuments } from './copy-documents.ts'

const LINES = 'PRIVACY.md:privacy.md\ndocs/website/support.md:support.md\n'

describe(copyDocuments, () => {
  let root: string
  let target: string

  const write = (path: string, text: string) => writeFileSync(join(root, path), text)

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'documents-'))
    target = join(root, 'target')
    mkdirSync(join(root, 'docs/website'), { recursive: true })
    write('PRIVACY.md', '# Privacy\n')
    write('docs/website/support.md', '# Support\n')
  })

  afterEach(() => {
    rmSync(root, {
      recursive: true,
      force: true,
    })
  })

  it('copies each listed file under its new name', () => {
    copyDocuments(root, target, LINES)

    expect(readFileSync(join(target, 'privacy.md'), 'utf8')).toBe('# Privacy\n')
    expect(readFileSync(join(target, 'support.md'), 'utf8')).toBe('# Support\n')
  })

  it('fails on a missing document', () => {
    expect(() => {
      copyDocuments(root, target, 'GONE.md:gone.md')
    }).toThrow('GONE.md does not exist')
  })

  it('fails on an HTML comment and copies no file at all', () => {
    write('docs/website/support.md', '# Support\n<!-- note -->\n')

    expect(() => {
      copyDocuments(root, target, LINES)
    }).toThrow('docs/website/support.md holds an HTML comment')
    expect(existsSync(join(target, 'privacy.md'))).toBe(false)
  })

  it('fails when no document is listed', () => {
    expect(() => {
      copyDocuments(root, target, ' \n')
    }).toThrow('No documents are listed')
  })
})
