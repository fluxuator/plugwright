import { cleanup } from '@testing-library/preact'
import { act } from 'preact/test-utils'

/**
 * Registers the Preact cleanup hook. Preact runs effect cleanups after paint. Unmount the components and run the
 * pending work before the test removes its Chrome and DOM globals. Call from a Vitest setup file with
 * `sequence.hooks: 'list'`.
 */
export const installFlushEffects = (): void => {
  afterEach(async () => {
    void act(() => {
      cleanup()
    })

    if (vi.isFakeTimers()) {
      vi.runOnlyPendingTimers()
    } else {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 0)
      })
    }
  })
}
