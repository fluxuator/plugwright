import { fakeChrome } from '#testing/fake-chrome.ts'

import { createChromeAdapter } from './chrome-adapter.ts'
import { asBoolean, asEnum, asStringArray, createPrefStore, isBoolean, isStringArray } from './prefs-store.ts'

describe('preference coercion helpers', () => {
  it('checks booleans and string arrays', () => {
    expect(isBoolean(true)).toBe(true)
    expect(isBoolean('true')).toBe(false)
    expect(isStringArray(['a', 'b'])).toBe(true)
    expect(isStringArray(['a', 1])).toBe(false)
    expect(isStringArray('a')).toBe(false)
  })

  it('falls back on malformed values', () => {
    expect(asBoolean(true, false)).toBe(true)
    expect(asBoolean('yes', false)).toBe(false)
    expect(asEnum('dark', ['system', 'light', 'dark'] as const, 'system')).toBe('dark')
    expect(asEnum('other', ['system', 'light', 'dark'] as const, 'system')).toBe('system')
    expect(asStringArray(['a'], ['fallback'])).toEqual(['a'])
    expect(asStringArray('a', ['fallback'])).toEqual(['fallback'])
    expect(asStringArray(undefined)).toEqual([])
  })
})

interface Counter {
  count: number
}

interface Prefs {
  enabled: boolean
  theme: 'system' | 'light' | 'dark'
  ids: string[]
  nested: Counter
}

const defaults: Prefs = {
  enabled: true,
  theme: 'system',
  ids: [],
  nested: { count: 1 },
}

describe('createPrefStore', () => {
  it('reads defaults and coerces malformed stored values', async () => {
    const fake = fakeChrome({
      local: {
        enabled: 'yes',
        theme: 'dark',
        ids: [1],
        nested: null,
      },
    })
    const store = createPrefStore<Prefs>({
      defaults,
      adapter: createChromeAdapter(fake.chrome),
    })

    await expect(store.get()).resolves.toEqual({
      enabled: true,
      theme: 'dark',
      ids: [],
      nested: { count: 1 },
    })
  })

  it('keeps typed arrays, nullable values and unknown nested keys, and fills missing nested keys', async () => {
    const stored = {
      sizes: [4, 8],
      limit: 30,
      nested: {
        count: 'bad',
        extra: true,
      },
    }
    const store = createPrefStore({
      defaults: {
        sizes: [1],
        limit: null as number | null,
        nested: {
          count: 1,
          label: 'a',
        },
      },
      adapter: createChromeAdapter(fakeChrome({ local: stored }).chrome),
    })

    await expect(store.get()).resolves.toEqual({
      sizes: [4, 8],
      limit: 30,
      nested: {
        count: 1,
        label: 'a',
        extra: true,
      },
    })
  })

  it('uses a custom parser when given and writes patches through storage', async () => {
    const fake = fakeChrome({
      local: { custom: 2 },
    })
    const store = createPrefStore<{ custom: number }>({
      defaults: { custom: 1 },
      parse: (stored) => ({ custom: typeof stored.custom === 'number' ? stored.custom : 0 }),
      adapter: createChromeAdapter(fake.chrome),
    })

    await expect(store.get()).resolves.toEqual({ custom: 2 })
    await store.set({ custom: 3 })
    expect(fake.local).toEqual({ custom: 3 })
    await expect(store.get()).resolves.toEqual({ custom: 3 })
  })

  it('notifies subscribers only for the watched area and keys, and unsubscribes', async () => {
    const fake = fakeChrome({
      local: {
        enabled: false,
        theme: 'light',
      },
    })
    const store = createPrefStore<Prefs>({
      defaults,
      adapter: createChromeAdapter(fake.chrome),
    })
    const listener = vi.fn()

    const unsubscribe = store.subscribe(listener)

    await store.set({ theme: 'dark' })
    await Promise.resolve()
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ theme: 'dark' }))

    vi.clearAllMocks()
    await fake.spies.storage.session.set({ enabled: false })
    expect(listener).not.toHaveBeenCalled()

    await fake.spies.storage.local.set({ unrelated: true })
    expect(listener).not.toHaveBeenCalled()

    unsubscribe()
    await store.set({ enabled: true })
    await Promise.resolve()
    expect(listener).not.toHaveBeenCalled()
  })
})
