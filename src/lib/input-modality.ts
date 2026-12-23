/**
 * Records how the user last interacted, as `data-input` on the root element: `pointer` after a mouse, pen or touch
 * press, `keyboard` after a key press. The shared focus rule in theme.css draws no ring while it is `pointer`.
 */
export const trackInputModality = (root: HTMLElement = document.documentElement): (() => void) => {
  const onPointer = (): void => root.setAttribute('data-input', 'pointer')
  const onKey = (): void => root.setAttribute('data-input', 'keyboard')

  document.addEventListener('pointerdown', onPointer, true)
  document.addEventListener('keydown', onKey, true)

  return () => {
    document.removeEventListener('pointerdown', onPointer, true)
    document.removeEventListener('keydown', onKey, true)
  }
}
