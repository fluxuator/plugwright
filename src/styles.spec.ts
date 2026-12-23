import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { parse } from 'postcss'

const read = (file: string): string => readFileSync(join(import.meta.dirname, file), 'utf8')

describe('stylesheets', () => {
  it.each(['theme.css', 'settings.css'])('%s parses and has no rule nested in another rule', (file) => {
    const nested: string[] = []

    parse(read(file)).walkRules((rule) => {
      if (rule.parent?.type === 'rule') {
        nested.push(rule.selector)
      }
    })

    expect(nested).toEqual([])
  })
})
