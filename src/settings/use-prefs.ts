import { useEffect, useState } from 'preact/hooks'

import { PrefStore } from '#lib/prefs-store.ts'

/** Current preferences, or null until the first read. Follows changes made in any extension page. */
export const usePrefs = <T extends object>(store: PrefStore<T>): T | null => {
  const [prefs, setPrefs] = useState<T | null>(null)

  useEffect(() => {
    let active = true
    const update = (next: T): void => {
      if (active) {
        setPrefs(next)
      }
    }
    const unsubscribe = store.subscribe(update)

    void store.get().then(update)

    return () => {
      active = false
      unsubscribe()
    }
  }, [store])

  return prefs
}
