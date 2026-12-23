/** Screen-reader announcements for clipboard results and other short status changes. */

export interface Announcer {
  announce(message: string): void
}

export function createAnnouncer(regionId = 'plugwright-live'): Announcer {
  function region(): HTMLElement {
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

/** Replaces the message so a repeated result is announced again. */
export function announce(message: string): void {
  if (!defaultAnnouncer) {
    defaultAnnouncer = createAnnouncer()
  }
  defaultAnnouncer.announce(message)
}
