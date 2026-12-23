import { Mock } from 'vitest'

interface OriginsQuery {
  origins?: string[]
}

interface State {
  local: Record<string, unknown>
  session: Record<string, unknown>
  sync: Record<string, unknown>
  grants: string[]
  tabs: chrome.tabs.Tab[]
}

/**
 * A small in-memory `chrome` for specs of background and page modules. Storage areas keep real values and fire
 * onChanged, permissions answer `contains` from the granted patterns, and tabs are a plain list. Everything else is
 * a spy that does nothing. Install it with `vi.stubGlobal('chrome', fake.chrome)`.
 */
export interface FakeChrome extends State {
  chrome: typeof chrome
  /** The same object as `chrome`, typed as its spies, so specs can assert on calls and set return values. */
  spies: FakeApi
}

type Listener = (...args: unknown[]) => void

const event = () => {
  const listeners = new Set<Listener>()

  return {
    listeners,
    addListener: vi.fn((listener: Listener) => listeners.add(listener)),
    removeListener: vi.fn((listener: Listener) => listeners.delete(listener)),
    fire: (...args: unknown[]) => listeners.forEach((listener) => listener(...args)),
  }
}

export interface FakeChromeInit {
  local?: Record<string, unknown>
  session?: Record<string, unknown>
  sync?: Record<string, unknown>
  grants?: string[]
  tabs?: chrome.tabs.Tab[]
  /** Returns true when `target` is fully covered by `grant`. Defaults to a basic host-pattern check. */
  matches?: (target: string, grant: string) => boolean
}

/** A spy that resolves to a fixed value. */
interface Resolves {
  (): Mock<() => Promise<void>>
  <T>(value: T): Mock<() => Promise<T>>
}

const resolves = ((value?: unknown) => vi.fn(() => Promise.resolve(value))) as Resolves

const parsePattern = (
  value: string
): {
  scheme: string
  host: string
  port: string
} | null => {
  const match = /^(https?|\*):\/\/([^/]+)(?::(\d+))?(\/.*)?$/.exec(value.trim())

  if (!match) {
    return null
  }

  const host = match[2].toLowerCase()
  const scheme = match[1]
  const port = (match[3] as string | undefined) ?? ''

  return {
    scheme,
    host,
    port,
  }
}

/** Basic Chrome host-pattern containment, enough for typical permission specs. */
export const defaultPatternMatches = (target: string, grant: string): boolean => {
  const parsedTarget = parsePattern(target)
  const parsedGrant = parsePattern(grant)

  if (!parsedTarget || !parsedGrant) {
    return target === grant
  }
  if (parsedTarget.port !== parsedGrant.port) {
    return false
  }
  if (parsedGrant.scheme !== '*' && parsedTarget.scheme !== parsedGrant.scheme) {
    return false
  }
  if (parsedTarget.scheme === '*' && parsedGrant.scheme !== '*') {
    return false
  }
  if (parsedGrant.host.startsWith('*.')) {
    const base = parsedGrant.host.slice(2)

    return parsedTarget.host === base || parsedTarget.host.endsWith(`.${base}`)
  }

  return parsedTarget.host === parsedGrant.host
}

const buildApi = (state: State, matches: (target: string, grant: string) => boolean) => {
  const onChanged = event()

  const area = (name: 'local' | 'session' | 'sync') => {
    const data = () => state[name]

    return {
      get: vi.fn((keys?: string | string[] | Record<string, unknown> | null) => {
        if (keys === null || keys === undefined) {
          return Promise.resolve({ ...data() })
        }
        if (typeof keys === 'object' && !Array.isArray(keys)) {
          const defaults = keys

          return Promise.resolve(
            Object.fromEntries(
              Object.entries(defaults).map(([key, fallback]) => [key, key in data() ? data()[key] : fallback])
            )
          )
        }

        const list = Array.isArray(keys) ? keys : [keys]

        return Promise.resolve(Object.fromEntries(list.filter((key) => key in data()).map((key) => [key, data()[key]])))
      }),
      set: vi.fn((items: Record<string, unknown>) => {
        const changes = Object.fromEntries(
          Object.entries(items).map(([key, value]) => [key, { oldValue: data()[key], newValue: value }])
        )

        Object.assign(data(), items)
        onChanged.fire(changes, name)

        return Promise.resolve()
      }),
      remove: vi.fn((keys: string | string[]) => {
        const present = (Array.isArray(keys) ? keys : [keys]).filter((key) => key in data())
        const changes = Object.fromEntries(present.map((key) => [key, { oldValue: data()[key] }]))

        present.forEach((key) => delete data()[key])
        if (present.length > 0) {
          onChanged.fire(changes, name)
        }

        return Promise.resolve()
      }),
    }
  }

  const covered = (origin: string): boolean => state.grants.some((grant) => grant === origin || matches(origin, grant))

  const api = {
    storage: {
      local: area('local'),
      session: area('session'),
      sync: area('sync'),
      onChanged,
    },
    permissions: {
      contains: vi.fn(({ origins = [] }: OriginsQuery) => Promise.resolve(origins.every(covered))),
      getAll: vi.fn(() => Promise.resolve({ origins: [...state.grants] })),
      request: resolves(true),
      remove: resolves(true),
      onAdded: event(),
      onRemoved: event(),
    },
    tabs: {
      get: vi.fn((tabId: number) => {
        const tab = state.tabs.find((item) => item.id === tabId)

        return tab ? Promise.resolve(tab) : Promise.reject(new Error(`No tab with id: ${tabId}.`))
      }),
      query: vi.fn(() => Promise.resolve([...state.tabs])),
      create: resolves({}),
      reload: resolves(),
      onUpdated: event(),
      onRemoved: event(),
    },
    scripting: {
      executeScript: resolves([]),
      getRegisteredContentScripts: resolves([] as chrome.scripting.RegisteredContentScript[]),
      registerContentScripts: resolves(),
      unregisterContentScripts: resolves(),
    },
    action: {
      setIcon: resolves(),
      setTitle: resolves(),
      setBadgeText: resolves(),
      setBadgeBackgroundColor: resolves(),
      setBadgeTextColor: resolves(),
      openPopup: resolves(),
    },
    runtime: {
      id: 'test',
      getURL: vi.fn((path: string) => `chrome-extension://test/${path}`),
      sendMessage: vi.fn<(message: unknown) => Promise<unknown>>(() => Promise.resolve(undefined)),
      openOptionsPage: resolves(),
      getManifest: vi.fn(() => ({ version: '0.0.0' })),
      onMessage: event(),
      onInstalled: event(),
      onStartup: event(),
    },
    webRequest: { onBeforeSendHeaders: event() },
    alarms: {
      onAlarm: event(),
      create: resolves(),
      clear: resolves(true),
    },
    commands: {
      getAll: resolves([] as chrome.commands.Command[]),
      onCommand: event(),
    },
    devtools: {
      inspectedWindow: {
        tabId: state.tabs[0]?.id ?? 1,
      },
      panels: {
        create: resolves({}),
      },
    },
  }

  return api
}

export type FakeApi = ReturnType<typeof buildApi>

export const fakeChrome = (init: FakeChromeInit = {}): FakeChrome => {
  const state: State = {
    local: init.local ?? {},
    session: init.session ?? {},
    sync: init.sync ?? {},
    grants: init.grants ?? [],
    tabs: init.tabs ?? [],
  }
  const api = buildApi(state, init.matches ?? defaultPatternMatches)

  return {
    chrome: api as unknown as typeof chrome,
    spies: api,
    ...state,
  }
}
