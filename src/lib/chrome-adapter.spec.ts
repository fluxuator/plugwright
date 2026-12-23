import { createChromeAdapter, defaultChromeAdapter } from './chrome-adapter.ts'

describe('createChromeAdapter', () => {
  it('forwards storage calls to local and session areas', async () => {
    const get = vi.fn((keys?: unknown) => Promise.resolve({ key: keys }))
    const set = vi.fn(() => Promise.resolve())
    const remove = vi.fn(() => Promise.resolve())
    const addListener = vi.fn()
    const removeListener = vi.fn()
    const api = {
      storage: {
        local: {
          get,
          set,
          remove,
        },
        session: {
          get,
          set,
          remove,
        },
        sync: {
          get,
          set,
          remove,
        },
        onChanged: {
          addListener,
          removeListener,
        },
      },
    }
    const adapter = createChromeAdapter(api)

    await expect(adapter.storage.local.get('key')).resolves.toEqual({ key: 'key' })
    await adapter.storage.local.set({ key: 1 })
    await adapter.storage.local.remove!('key')
    await expect(adapter.storage.session.get(null)).resolves.toEqual({ key: null })
    await adapter.storage.session.set({ key: 2 })
    await adapter.storage.session.remove!(['key'])

    const listener = vi.fn()

    adapter.storage.onChanged.addListener(listener as never)
    adapter.storage.onChanged.removeListener(listener as never)
    expect(get).toHaveBeenCalledTimes(2)
    expect(set).toHaveBeenCalledWith({ key: 1 })
    expect(remove).toHaveBeenCalledWith('key')
    expect(addListener).toHaveBeenCalledWith(listener)
    expect(removeListener).toHaveBeenCalledWith(listener)
  })

  it('falls back cleanly when optional storage methods or globals are missing', async () => {
    const adapter = createChromeAdapter({})

    await expect(adapter.storage.local.get(null)).resolves.toEqual({})
    await expect(adapter.storage.session.set({ key: 1 })).resolves.toBeUndefined()
    expect(adapter.storage.local.remove).toBeUndefined()
    expect(() => adapter.storage.onChanged.addListener(vi.fn())).not.toThrow()
  })

  it('creates a fresh adapter bound to the current global chrome', () => {
    const original = globalThis.chrome
    const fake = {
      storage: {
        local: {
          get: vi.fn(),
        },
        session: {},
        onChanged: {},
      },
    } as unknown as typeof chrome

    globalThis.chrome = fake
    expect(defaultChromeAdapter().storage.local.get).not.toBe(createChromeAdapter({}).storage.local.get)
    globalThis.chrome = original
  })
})
