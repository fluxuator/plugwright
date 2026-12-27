import { currentPlatform, formatShortcut } from './shortcut-format.ts'

describe(formatShortcut, () => {
  it('turns words into macOS symbols with spoken names', () => {
    expect(formatShortcut('Alt+Shift+J', 'mac')).toEqual([
      { label: '⌥', spoken: 'Option' },
      { label: '⇧', spoken: 'Shift' },
      { label: 'J', spoken: 'J' },
    ])
  })

  it('keeps word names on other platforms', () => {
    expect(formatShortcut('MacCtrl+Shift+K', 'other')).toEqual([
      { label: 'Ctrl', spoken: 'Ctrl' },
      { label: 'Shift', spoken: 'Shift' },
      { label: 'K', spoken: 'K' },
    ])
  })

  it('reads macOS symbol strings the same as word strings', () => {
    expect(formatShortcut('⌥⇧J', 'mac')).toEqual(formatShortcut('Alt+Shift+J', 'mac'))
  })

  it('returns null when nothing is assigned', () => {
    expect(formatShortcut('', 'mac')).toBeNull()
    expect(formatShortcut('  ', 'other')).toBeNull()
  })
})

describe(currentPlatform, () => {
  it('reads the platform from the user agent', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)')

    expect(currentPlatform()).toBe('mac')
  })

  it.each(['mac', 'other'] as const)('keeps a key named like an object member as text on %s', (platform) => {
    expect(formatShortcut('constructor', platform)).toEqual([{ label: 'constructor', spoken: 'constructor' }])
  })
})
