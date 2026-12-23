/** Screen-reader announcements for clipboard results and other short status changes. */

export interface Announcer {
  announce(message: string): void
}

export const createAnnouncer = (regionId = 'plugwright-live'): Announcer => {
  const region = (): HTMLElement => {
    const existing = document.getElementById(regionId)

    if (existing) {
      return existing
    }

    const node = document.createElement('div')

    node.id = regionId
    node.className = 'sr-only'
    node.setAttribute('role', 'status')
    node.setAttribute('aria-live', 'polite')
    node.setAttribute('aria-atomic', 'true')
    document.body.append(node)

    return node
  }

  const body = document.body as HTMLElement | null

  if (body) {
    region()
  } else {
    document.addEventListener('DOMContentLoaded', region, { once: true })
  }

  return {
    announce(message: string) {
      const node = region()

      node.textContent = ''
      setTimeout(() => {
        node.textContent = message
      }, 50)
    },
  }
}

let defaultAnnouncer: Announcer | undefined

/** Replaces the message, so the screen reader reads a repeated result again. */
export const announce = (message: string): void => {
  defaultAnnouncer ??= createAnnouncer()
  defaultAnnouncer.announce(message)
}
