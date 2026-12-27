// @vitest-environment jsdom

import { render } from '@testing-library/preact'

import { Theme } from '#lib/appearance.ts'

import { useTheme } from './use-theme.ts'

interface PageProps {
  theme?: Theme
}

const Page = ({ theme }: PageProps) => {
  useTheme(theme)

  return null
}

const systemIsDark = (matches: boolean): void => {
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

const root = document.documentElement

describe('useTheme', () => {
  it.each([
    ['dark', false, 'dark', true],
    ['light', true, 'light', false],
    ['system', true, undefined, true],
    [undefined, false, undefined, false],
  ] as const)('applies %s when the system is dark: %s', (theme, system, attribute, dark) => {
    systemIsDark(system)

    render(<Page theme={theme} />)

    expect(root.dataset.theme).toBe(attribute)
    expect(root.classList.contains('dark')).toBe(dark)
  })
})
