// @vitest-environment jsdom
import { clippingAncestors, describeElement, focusOutlinesWithin, Problem } from './visual-rules.ts'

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

describe('clippingAncestors', () => {
  const nest = (position: string) => {
    const card = document.createElement('div')
    const child = document.createElement('div')

    card.style.overflowX = 'hidden'
    child.style.position = position
    card.append(child)
    // jsdom computes styles only for attached elements.
    document.body.append(card)

    return child
  }

  it('reports an ancestor that clips an element in the flow', () => {
    expect(clippingAncestors(nest('static'))).toHaveLength(1)
  })

  it('lets a fixed element escape it', () => {
    expect(clippingAncestors(nest('fixed'))).toHaveLength(0)
  })
})

describe('focus after focusOutlinesWithin', () => {
  it('leaves nothing focused when nothing was focused before', () => {
    const root = document.createElement('main')

    root.append(document.createElement('button'))
    document.body.append(root)
    focusOutlinesWithin(root)

    expect(document.activeElement).toBe(document.body)
    root.remove()
  })
})
