/**
 * Scroll-edge fades for a scrollable list inside a `.scroll-frame`. The CSS draws the fades. This only sets
 * data-fade-top or data-fade-bottom on the frame while that side hides cards.
 */
export const syncScrollEdges = (list: HTMLElement): void => {
  const frame = list.parentElement

  if (!frame) {
    return
  }

  // One pixel of tolerance: fractional scroll offsets must not leave a fade showing at the very end.
  const overflowsAbove = list.scrollTop > 1
  const overflowsBelow = list.scrollTop + list.clientHeight < list.scrollHeight - 1

  frame.toggleAttribute('data-fade-top', overflowsAbove)
  frame.toggleAttribute('data-fade-bottom', overflowsBelow)
}
