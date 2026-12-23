/** Narrow Chrome API surface used by the runtime helpers. Everything can be replaced in tests. */

export type StorageAreaName = 'local' | 'session' | 'sync'

export interface StorageChange {
  oldValue?: unknown
  newValue?: unknown
}

export interface StorageAreaLike {
  get: (keys?: string | string[] | Record<string, unknown> | null) => Promise<Record<string, unknown>>
  set: (items: Record<string, unknown>) => Promise<void>
  remove?: (keys: string | string[]) => Promise<void>
}

export interface StorageChangedEvent {
  addListener: (listener: (changes: Record<string, StorageChange>, area: string) => void) => void
  removeListener: (listener: (changes: Record<string, StorageChange>, area: string) => void) => void
}

export interface ChromeAdapter {
  storage: {
    local: StorageAreaLike
    session: StorageAreaLike
    sync: StorageAreaLike
    onChanged: StorageChangedEvent
  }
  permissions?: typeof chrome.permissions
  runtime?: typeof chrome.runtime
}

/** Builds the runtime adapter from a Chrome-like object. Defaults to the global `chrome` on first use. */
export function createChromeAdapter(api: Partial<ChromeAdapter> = globalThis.chrome): ChromeAdapter {
  const storage = api.storage

  return {
    storage: {
      local: {
        get: (keys) => storage?.local?.get(keys) ?? Promise.resolve({}),
        set: (items) => storage?.local?.set(items) ?? Promise.resolve(),
        remove: storage?.local?.remove ? (keys) => storage.local.remove!(keys) : undefined,
      },
      session: {
        get: (keys) => storage?.session?.get(keys) ?? Promise.resolve({}),
        set: (items) => storage?.session?.set(items) ?? Promise.resolve(),
        remove: storage?.session?.remove ? (keys) => storage.session.remove!(keys) : undefined,
      },
      sync: {
        get: (keys) => storage?.sync?.get(keys) ?? Promise.resolve({}),
        set: (items) => storage?.sync?.set(items) ?? Promise.resolve(),
        remove: storage?.sync?.remove ? (keys) => storage.sync.remove!(keys) : undefined,
      },
      onChanged: {
        addListener: (listener) => storage?.onChanged?.addListener(listener),
        removeListener: (listener) => storage?.onChanged?.removeListener(listener),
      },
    },
    permissions: api.permissions,
    runtime: api.runtime,
  }
}

/** Returns a fresh adapter bound to the current global `chrome`, so test stubs are always respected. */
export function defaultChromeAdapter(): ChromeAdapter {
  return createChromeAdapter()
}

/** Kept for API compatibility with older callers. */
export function resetDefaultChromeAdapter(): void {}
