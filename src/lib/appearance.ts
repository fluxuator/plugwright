import { ChromeAdapter, defaultChromeAdapter } from './chrome-adapter.ts'

export type Theme = 'system' | 'light' | 'dark'
export type IconTheme = 'light' | 'dark'

export const FALLBACK_ICON_THEME: IconTheme = 'light'
export const SYSTEM_DARK_KEY = 'systemDark'
export const REDUCED_MOTION_KEY = 'reducedMotion'
export const THEME_KEY = 'theme'

export const iconThemeFor = (theme: Theme, systemDark: boolean | undefined): IconTheme => {
  if (theme === 'light' || theme === 'dark') {
    return theme
  }
  if (systemDark === undefined) {
    return FALLBACK_ICON_THEME
  }

  return systemDark ? 'dark' : 'light'
}

export const isTheme = (value: unknown): value is Theme => value === 'system' || value === 'light' || value === 'dark'

/** Applies the theme preference. "system" removes the attribute so the CSS media query decides. */
export const applyTheme = (theme: Theme, root: HTMLElement = document.documentElement): void => {
  if (theme === 'system') {
    root.removeAttribute('data-theme')
  } else {
    root.dataset.theme = theme
  }
}

export interface MirrorSystemThemeOptions {
  adapter?: ChromeAdapter
  media?: Pick<Window, 'matchMedia'>
}

/**
 * Extension pages report the OS dark-mode and reduced-motion flags, including live changes, so a service worker
 * can pick matching icons and visuals. The worker cannot read prefers-color-scheme itself.
 */
export const mirrorSystemTheme = (options: MirrorSystemThemeOptions = {}): (() => void) => {
  const adapter = options.adapter ?? defaultChromeAdapter()
  const media = options.media ?? window
  const dark = media.matchMedia('(prefers-color-scheme: dark)')
  const motion = media.matchMedia('(prefers-reduced-motion: reduce)')
  const report = (): void => {
    void adapter.storage.local.set({ [SYSTEM_DARK_KEY]: dark.matches, [REDUCED_MOTION_KEY]: motion.matches })
  }

  report()
  dark.addEventListener('change', report)
  motion.addEventListener('change', report)

  return () => {
    dark.removeEventListener('change', report)
    motion.removeEventListener('change', report)
  }
}

export interface FollowThemeOptions {
  adapter?: ChromeAdapter
  root?: HTMLElement
  getTheme?: () => Promise<Theme>
}

/** Re-applies the theme when the preference changes in another extension page. Returns an unsubscribe function. */
export const followThemePreference = (options: FollowThemeOptions = {}): (() => void) => {
  const adapter = options.adapter ?? defaultChromeAdapter()
  const root = options.root ?? document.documentElement
  const getTheme =
    options.getTheme ??
    (async (): Promise<Theme> => {
      const stored = await adapter.storage.local.get(null)

      return isTheme(stored[THEME_KEY]) ? stored[THEME_KEY] : 'system'
    })

  const onChanged = (changes: Record<string, { oldValue?: unknown; newValue?: unknown }>, area: string): void => {
    if (area === 'local' && THEME_KEY in changes) {
      void getTheme().then((theme) => applyTheme(theme, root))
    }
  }

  adapter.storage.onChanged.addListener(onChanged)

  return () => adapter.storage.onChanged.removeListener(onChanged)
}
