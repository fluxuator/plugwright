// @vitest-environment jsdom
import { trackInputModality } from './input-modality.ts'

describe('trackInputModality', () => {
  it('marks pointer and keyboard input on the root and removes listeners on cleanup', () => {
    const root = document.createElement('div')
    const stop = trackInputModality(root)

    document.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(root.getAttribute('data-input')).toBe('pointer')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(root.getAttribute('data-input')).toBe('keyboard')

    stop()
    document.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(root.getAttribute('data-input')).toBe('keyboard')
  })
})
