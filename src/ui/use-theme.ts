import { useEffect } from 'preact/hooks'

import { applyTheme, Theme } from '#lib/appearance.ts'

/**
 * Applies the chosen theme to the page and follows the operating system while it is "system". The `dark` class tells
 * product styles which of the two is on screen.
 */
export const useTheme = (theme: Theme | undefined): void => {
  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)')
    const root = document.documentElement
    const apply = (): void => {
      applyTheme(theme ?? 'system', root)
      root.classList.toggle('dark', theme === 'dark' || (theme !== 'light' && system.matches))
    }

    apply()
    system.addEventListener('change', apply)

    return () => system.removeEventListener('change', apply)
  }, [theme])
}
