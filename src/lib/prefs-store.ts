import { ChromeAdapter, defaultChromeAdapter, StorageAreaName, StorageChange } from './chrome-adapter'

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

export function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean'
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

export function asEnum<const T extends readonly string[]>(
  value: unknown,
  options: T,
  fallback: T[number]
): T[number] {
  return typeof value === 'string' && options.includes(value) ? (value as T[number]) : fallback
}

export function asStringArray(value: unknown, fallback: string[] = []): string[] {
  return isStringArray(value) ? value : fallback
}

function coerceByDefault<T extends object>(defaults: T, stored: Record<string, unknown>): T {
  const out: Record<string, unknown> = {}

  for (const [key, fallback] of Object.entries(defaults as Record<string, unknown>)) {
    const value = stored[key]

    if (Array.isArray(fallback)) {
      out[key] = isStringArray(value) ? value : [...fallback]
    } else if (typeof value === typeof fallback) {
      out[key] = value
    } else if (fallback !== null && typeof fallback === 'object') {
      out[key] =
        value !== null && typeof value === 'object' && !Array.isArray(value)
          ? value
          : fallback !== null && typeof fallback === 'object' && !Array.isArray(fallback)
            ? { ...(fallback as Record<string, unknown>) }
            : fallback
    } else {
      out[key] = fallback
    }
  }

  return out as T
}

/**
 * Creates a typed preference store over `chrome.storage`. Malformed or missing values fall back to defaults,
 * so older or damaged storage keeps working without a migration step.
 */
export function createPrefStore<T extends object>({
  defaults,
  parse,
  adapter,
  area = 'local',
}: CreatePrefStoreOptions<T>): PrefStore<T> {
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
      await storage().set(patch as Record<string, unknown>)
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
