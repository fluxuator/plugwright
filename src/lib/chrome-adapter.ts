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

export interface ChromeStorage {
  local: StorageAreaLike
  session: StorageAreaLike
  sync: StorageAreaLike
  onChanged: StorageChangedEvent
}

export interface ChromeAdapter {
  storage: ChromeStorage
  permissions?: typeof chrome.permissions
  runtime?: typeof chrome.runtime
}

/** Any part of Chrome may be missing, for example in a page without the storage permission. */
export interface ChromeLike extends Omit<Partial<ChromeAdapter>, 'storage'> {
  storage?: Partial<ChromeAdapter['storage']>
}

/** A missing area reads as empty and ignores writes. */
function wrapArea(area: StorageAreaLike | undefined): StorageAreaLike {
  return {
    get: (keys) => area?.get(keys) ?? Promise.resolve({}),
    set: (items) => area?.set(items) ?? Promise.resolve(),
    remove: area?.remove?.bind(area),
  }
}

/** Builds the runtime adapter from a Chrome-like object. Defaults to the global `chrome` on first use. */
export function createChromeAdapter(api: ChromeLike = globalThis.chrome): ChromeAdapter {
  const { storage, permissions, runtime } = api

  return {
    storage: {
      local: wrapArea(storage?.local),
      session: wrapArea(storage?.session),
      sync: wrapArea(storage?.sync),
      onChanged: {
        addListener: (listener) => storage?.onChanged?.addListener(listener),
        removeListener: (listener) => storage?.onChanged?.removeListener(listener),
      },
    },
    permissions,
    runtime,
  }
}

/** Returns a fresh adapter bound to the current global `chrome`, so test stubs are always respected. */
export function defaultChromeAdapter(): ChromeAdapter {
  return createChromeAdapter()
}
