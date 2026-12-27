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

  it('keeps settings in the component layer, so disabled states win over plain rules', () => {
    const layers: string[] = []

    parse(read('settings.css')).walkAtRules('layer', (rule) => {
      layers.push(rule.params)
    })

    expect(layers).toEqual(['plugwright.components'])
  })
})

describe('support privacy note', () => {
  it('centres its icon on the first line of the text, whatever the line height', () => {
    const margins: string[] = []

    parse(read('settings.css')).walkRules('.support-privacy-icon', (rule) => {
      rule.walkDecls('margin-top', (declaration) => {
        margins.push(declaration.value)
      })
    })

    expect(margins).toEqual(['calc((1lh - 14px) / 2)'])
  })
})
