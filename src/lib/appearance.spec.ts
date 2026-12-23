// @vitest-environment jsdom
import { createChromeAdapter } from './chrome-adapter'
import {
  applyTheme,
  FALLBACK_ICON_THEME,
  followThemePreference,
  iconThemeFor,
  isTheme,
  mirrorSystemTheme,
  REDUCED_MOTION_KEY,
  SYSTEM_DARK_KEY,
} from './appearance'
import { fakeChrome } from '../testing/fake-chrome'

describe('appearance helpers', () => {
  it('maps the stored theme and system flag to an icon theme', () => {
    expect(iconThemeFor('light', false)).toBe('light')
    expect(iconThemeFor('dark', false)).toBe('dark')
    expect(iconThemeFor('system', true)).toBe('dark')
    expect(iconThemeFor('system', false)).toBe('light')
    expect(iconThemeFor('system', undefined)).toBe(FALLBACK_ICON_THEME)
  })

  it('recognizes only the three theme values', () => {
    expect(isTheme('system')).toBe(true)
    expect(isTheme('light')).toBe(true)
    expect(isTheme('dark')).toBe(true)
    expect(isTheme('blue')).toBe(false)
    expect(isTheme(undefined)).toBe(false)
  })

  it('writes or clears the data-theme attribute', () => {
    const root = document.createElement('div')

    applyTheme('dark', root)
    expect(root.dataset.theme).toBe('dark')
    applyTheme('light', root)
    expect(root.dataset.theme).toBe('light')
    applyTheme('system', root)
    expect(root.hasAttribute('data-theme')).toBe(false)
  })
})

function media(matches: boolean) {
  const listeners = new Set<() => void>()

  return {
    matches,
    addEventListener: vi.fn((_event: string, listener: () => void) => listeners.add(listener)),
    removeEventListener: vi.fn((_event: string, listener: () => void) => listeners.delete(listener)),
    fire: () => listeners.forEach((listener) => listener()),
    listeners,
  }
}

describe('mirrorSystemTheme', () => {
  it('reports dark mode and reduced motion and updates live', async () => {
    const fake = fakeChrome()
    const adapter = createChromeAdapter(fake.chrome as never)
    const dark = media(false)
    const motion = media(true)
    const matchMedia = vi.fn((query: string) => (query.includes('dark') ? dark : motion))
    const stop = mirrorSystemTheme({
      adapter,
      media: { matchMedia } as unknown as Pick<Window, 'matchMedia'>,
    })

    await Promise.resolve()
    expect(fake.local).toEqual({ [SYSTEM_DARK_KEY]: false, [REDUCED_MOTION_KEY]: true })

    dark.matches = true
    dark.fire()
    await Promise.resolve()
    expect(fake.local[SYSTEM_DARK_KEY]).toBe(true)

    stop()
    expect(dark.removeEventListener).toHaveBeenCalled()
    expect(motion.removeEventListener).toHaveBeenCalled()
  })
})

describe('followThemePreference', () => {
  it('applies theme changes from local storage and stops listening', async () => {
    const fake = fakeChrome({ local: { theme: 'system' } })
    const adapter = createChromeAdapter(fake.chrome as never)
    const root = document.createElement('div')
    const stop = followThemePreference({ adapter, root })

    await adapter.storage.local.set({ theme: 'dark' })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(root.dataset.theme).toBe('dark')

    await adapter.storage.session.set({ theme: 'light' })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(root.dataset.theme).toBe('dark')

    stop()
    await adapter.storage.local.set({ theme: 'light' })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(root.dataset.theme).toBe('dark')
  })

  it('uses a custom theme loader when supplied', async () => {
    const fake = fakeChrome()
    const adapter = createChromeAdapter(fake.chrome as never)
    const root = document.createElement('div')
    const stop = followThemePreference({ adapter, root, getTheme: () => Promise.resolve('light') })

    await adapter.storage.local.set({ theme: 'dark' })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(root.dataset.theme).toBe('light')
    stop()
  })
})
