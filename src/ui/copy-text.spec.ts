// @vitest-environment jsdom
import { copyText } from './copy-text.ts'

describe('copyText', () => {
  it('resolves true after a successful clipboard write', async () => {
    const writeText = vi.fn(() => Promise.resolve())

    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    await expect(copyText('secret')).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith('secret')
  })

  it('resolves false when the browser rejects the write', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn(() => Promise.reject(new Error('denied'))) },
      configurable: true,
    })
    await expect(copyText('secret')).resolves.toBe(false)
  })
})
