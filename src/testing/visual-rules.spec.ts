// @vitest-environment jsdom
import { describeElement, focusOutlinesWithin, Problem } from './visual-rules.ts'

describe('describeElement', () => {
  it('names the element with its id and classes', () => {
    const el = document.createElement('div')

    el.id = 'panel'
    el.className = 'card wide'

    expect(describeElement(el)).toBe('div#panel.card.wide')
  })

  it('names a bare element by its tag', () => {
    expect(describeElement(document.createElement('span'))).toBe('span')
  })
})

describe('focusOutlinesWithin', () => {
  it('returns no problems for a root without focusable elements', () => {
    const root = document.createElement('main')

    const problems: Problem[] = focusOutlinesWithin(root)

    expect(problems).toEqual([])
  })
})
