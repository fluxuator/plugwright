/**
 * Turns a command shortcut such as "Alt+Shift+J" into keycaps. Chrome reports a shortcut in one format on every
 * platform, so the mapping to macOS symbols happens here. Each keycap carries a spoken form, so screen readers say
 * "Option Shift J" instead of reading the symbols.
 */

export type Platform = 'mac' | 'other'

/** The platform the page runs on: macOS gets Command and Option names, everything else gets Ctrl and Alt. */
export const currentPlatform = (): Platform => (navigator.userAgent.includes('Mac') ? 'mac' : 'other')

export interface Keycap {
  /** Text shown on the keycap. macOS modifiers use their symbols. */
  label: string
  /** Plain words for assistive technology. */
  spoken: string
}

const MAC_SYMBOL = new Map([
  ['Alt', '⌥'],
  ['Shift', '⇧'],
  ['Ctrl', '⌃'],
  ['MacCtrl', '⌃'],
  ['Command', '⌘'],
  ['MacCommand', '⌘'],
])

const MAC_SPOKEN = new Map([
  ['Alt', 'Option'],
  ['Shift', 'Shift'],
  ['Ctrl', 'Control'],
  ['MacCtrl', 'Control'],
  ['Command', 'Command'],
  ['MacCommand', 'Command'],
])

const OTHER_NAME = new Map([
  ['MacCtrl', 'Ctrl'],
  ['MacCommand', 'Command'],
])

/**
 * Chrome reports macOS shortcuts with symbols ("⌥⇧J") and other platforms with words ("Alt+Shift+J"). Both are
 * turned into the word form first, so one mapping handles them.
 */
const SYMBOL_NAME: Record<string, string> = {
  '⌥': 'Alt',
  '⇧': 'Shift',
  '⌃': 'Ctrl',
  '⌘': 'Command',
}

const partsOf = (shortcut: string): string[] => {
  if (/[⌥⇧⌃⌘]/u.test(shortcut)) {
    const characters = [...shortcut]
    const modifiers = characters.filter((char) => char in SYMBOL_NAME).map((char) => SYMBOL_NAME[char])
    const key = characters
      .filter((char) => !(char in SYMBOL_NAME))
      .join('')
      .trim()

    return key === '' ? modifiers : [...modifiers, key]
  }

  return shortcut.split('+').map((part) => part.trim())
}

/** Returns null when nothing is assigned, so the caller can show "Not assigned". */
export const formatShortcut = (shortcut: string, platform: Platform): Keycap[] | null => {
  const parts = partsOf(shortcut).filter((part) => part !== '')

  if (parts.length === 0) {
    return null
  }

  return parts.map((part) => {
    if (platform === 'mac') {
      return { label: MAC_SYMBOL.get(part) ?? part, spoken: MAC_SPOKEN.get(part) ?? part }
    }

    const name = OTHER_NAME.get(part) ?? part

    return { label: name, spoken: name }
  })
}
