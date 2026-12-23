// @vitest-environment jsdom
import { announce, createAnnouncer } from './announce.ts'

describe('screen reader announcements', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = ''
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('creates a polite status region and announces after a short delay', () => {
    const announcer = createAnnouncer('test-live')
    const region = document.getElementById('test-live')

    expect(region).toHaveAttribute('role', 'status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveClass('sr-only')

    announcer.announce('Copied')
    expect(region).toHaveTextContent('')
    vi.advanceTimersByTime(50)
    expect(region).toHaveTextContent('Copied')
  })

  it('reuses one region and replaces repeated messages', () => {
    const announcer = createAnnouncer('reuse-live')

    announcer.announce('First')
    vi.advanceTimersByTime(50)
    announcer.announce('Second')
    vi.advanceTimersByTime(50)
    expect(document.querySelectorAll('#reuse-live')).toHaveLength(1)
    expect(document.getElementById('reuse-live')).toHaveTextContent('Second')
  })

  it('provides a default announcer', () => {
    announce('Default')
    vi.advanceTimersByTime(50)
    expect(document.getElementById('plugwright-live')).toHaveTextContent('Default')
  })
})
