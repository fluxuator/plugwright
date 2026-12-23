import { ChromeAdapter, defaultChromeAdapter, StorageAreaName, StorageChange } from './chrome-adapter.ts'

export type PrefListener<T> = (prefs: T) => void

export interface PrefStore<T extends object> {
  readonly defaults: Readonly<T>
  get(): Promise<T>
  set(patch: Partial<T>): Promise<void>
  subscribe(listener: PrefListener<T>): () => void
}

export interface CreatePrefStoreOptions<T extends object> {
  defaults: T
  /** Turns raw storage contents into a complete, typed preference object. Defaults to defensive coercion. */
  parse?: (stored: Record<string, unknown>) => T
  adapter?: ChromeAdapter
  area?: StorageAreaName
}

export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'

export const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

export const asBoolean = (value: unknown, fallback: boolean): boolean => (typeof value === 'boolean' ? value : fallback)

export const asEnum = <const T extends readonly string[]>(
  value: unknown,
  options: T,
  fallback: T[number]
): T[number] => (typeof value === 'string' && options.includes(value) ? value : fallback)

export const asStringArray = (value: unknown, fallback: string[] = []): string[] =>
  isStringArray(value) ? value : fallback

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** The first default item sets the item type. An empty default array holds strings; use `parse` for other types. */
const coerceArray = (fallback: unknown[], value: unknown): unknown[] => {
  const itemType = fallback.length > 0 ? typeof fallback[0] : 'string'

  return Array.isArray(value) && value.every((item) => typeof item === itemType) ? (value as unknown[]) : [...fallback]
}

const coerceValue = (fallback: unknown, value: unknown): unknown => {
  if (Array.isArray(fallback)) {
    return coerceArray(fallback, value)
  }

  if (isRecord(fallback)) {
    // Unknown nested keys stay, so maps with an empty default and data of newer versions survive a read.
    return isRecord(value) ? { ...value, ...coerceRecord(fallback, value) } : { ...fallback }
  }

  // A null default says nothing about the real type, so any stored value is kept.
  if (fallback === null) {
    return value ?? null
  }

  return typeof value === typeof fallback ? value : fallback
}

const coerceRecord = (defaults: Record<string, unknown>, stored: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [key, coerceValue(fallback, stored[key])]))

const coerceByDefault = <T extends object>(defaults: T, stored: Record<string, unknown>): T =>
  coerceRecord(defaults as Record<string, unknown>, stored) as T

/**
 * Creates a typed preference store over `chrome.storage`. Malformed or missing values fall back to defaults,
 * so older or damaged storage keeps working without a migration step.
 */
export const createPrefStore = <T extends object>({
  defaults,
  parse,
  adapter,
  area = 'local',
}: CreatePrefStoreOptions<T>): PrefStore<T> => {
  const resolveAdapter = (): ChromeAdapter => adapter ?? defaultChromeAdapter()
  const storage = (): StorageAreaLikeView => {
    const current = resolveAdapter().storage

    return current[area]
  }
  const parseStored = (stored: Record<string, unknown>): T =>
    parse ? parse(stored) : coerceByDefault<T>(defaults, stored)
  const get = async (): Promise<T> => parseStored(await storage().get(null))

  return {
    defaults,
    get,
    async set(patch: Partial<T>) {
      await storage().set(patch)
    },
    subscribe(listener) {
      const keys = new Set(Object.keys(defaults))
      const onChanged = (changes: Record<string, StorageChange>, changedArea: string): void => {
        if (changedArea !== area || !Object.keys(changes).some((key) => keys.has(key))) {
          return
        }

        void get().then(listener)
      }

      resolveAdapter().storage.onChanged.addListener(onChanged)

      return () => resolveAdapter().storage.onChanged.removeListener(onChanged)
    },
  }
}

type StorageAreaLikeView = ChromeAdapter['storage']['local']
