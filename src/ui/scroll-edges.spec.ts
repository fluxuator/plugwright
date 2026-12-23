// @vitest-environment jsdom
import { syncScrollEdges } from './scroll-edges.ts'

interface SetLayoutInput {
  scrollTop: number
  clientHeight: number
  scrollHeight: number
}

const setLayout = (element: HTMLElement, values: SetLayoutInput) => {
  Object.defineProperties(element, {
    scrollTop: {
      value: values.scrollTop,
      configurable: true,
      writable: true,
    },
    clientHeight: {
      value: values.clientHeight,
      configurable: true,
    },
    scrollHeight: {
      value: values.scrollHeight,
      configurable: true,
    },
  })
}

describe('syncScrollEdges', () => {
  it('toggles fade attributes on the parent frame from scroll position', () => {
    const frame = document.createElement('div')
    const list = document.createElement('div')

    frame.append(list)
    syncScrollEdges(list)
    expect(frame.hasAttribute('data-fade-top')).toBe(false)
    expect(frame.hasAttribute('data-fade-bottom')).toBe(false)

    setLayout(list, {
      scrollTop: 40,
      clientHeight: 100,
      scrollHeight: 300,
    })
    syncScrollEdges(list)
    expect(frame.hasAttribute('data-fade-top')).toBe(true)
    expect(frame.hasAttribute('data-fade-bottom')).toBe(true)

    list.scrollTop = 199
    syncScrollEdges(list)
    expect(frame.hasAttribute('data-fade-bottom')).toBe(false)
  })

  it('does nothing without a parent element', () => {
    const list = document.createElement('div')

    expect(() => syncScrollEdges(list)).not.toThrow()
  })
})
