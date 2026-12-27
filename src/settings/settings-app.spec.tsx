// @vitest-environment jsdom
import { act, render, screen, waitFor } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'

import { createChromeAdapter } from '#lib/chrome-adapter.ts'
import { createPrefStore } from '#lib/prefs-store.ts'
import { fakeChrome } from '#testing/fake-chrome.ts'

import { mountSettings } from './mount-settings.tsx'
import { SettingsApp } from './settings-app.tsx'
import { SettingsFooter } from './settings-shell.tsx'
import { SupportCard } from './support-card.tsx'
import { usePrefs } from './use-prefs.ts'

const app = { name: 'Demo', tagline: 'A demo.' }

describe('SettingsApp', () => {
  it('shows every configured widget', () => {
    render(
      <SettingsApp
        app={{
          ...app,
          links: {
            github: 'https://example.test/repo',
            issues: 'https://example.test/issues',
            support: 'mailto:help@example.test',
            website: 'https://example.test',
            privacy: 'https://example.test/privacy',
            kofi: 'https://ko-fi.com/demo',
          },
          trust: {
            title: 'Private',
            text: 'Stays here.',
            checks: ['No tracking'],
          },
        }}
        version="1.0.0"
      >
        <p>Product card</p>
      </SettingsApp>
    )

    expect(screen.getByRole('heading', { name: 'Demo' })).toBeInTheDocument()
    expect(screen.getByText('Product card')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Support me on Ko-fi' })).toHaveAttribute('href', 'https://ko-fi.com/demo')
    expect(screen.getByRole('link', { name: 'Report an issue' })).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: 'Contact support' })).not.toHaveAttribute('target')
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on GitHub' })).toBeInTheDocument()
    expect(screen.getByText('No tracking')).toBeInTheDocument()
  })

  it('shows no empty widget when nothing is configured', () => {
    render(
      <SettingsApp app={app} version="1.0.0">
        <p>Product card</p>
      </SettingsApp>
    )

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
    expect(screen.queryByText('Support')).not.toBeInTheDocument()
  })
})

describe('SettingsFooter', () => {
  it('shows a button among the links for text that has no page yet', async () => {
    const onSelect = vi.fn()

    render(
      <SettingsFooter
        links={[
          { href: 'https://example.test', text: 'Website' },
          {
            href: null,
            onSelect,
            text: 'Privacy policy',
          },
        ]}
      />
    )

    const button = screen.getByRole('button', { name: 'Privacy policy' })

    await userEvent.click(button)
    expect(onSelect).toHaveBeenCalledOnce()
    expect(screen.getByRole('navigation')).toContainElement(button)
  })

  it('prefers the page over the button', () => {
    render(
      <SettingsFooter
        links={[
          {
            href: 'https://example.test',
            onSelect: vi.fn(),
            text: 'Privacy policy',
          },
        ]}
      />
    )

    expect(screen.getByRole('link', { name: 'Privacy policy' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('SupportCard', () => {
  it('shows the report first and copies it on the second click', async () => {
    const user = userEvent.setup()

    render(<SupportCard appName="Demo" diagnostics={() => 'Version: 1'} />)
    await user.click(screen.getByRole('button', { name: 'Copy diagnostics' }))
    expect(await screen.findByRole('textbox')).toHaveValue('Version: 1')
    await expect(navigator.clipboard.readText()).resolves.toBe('')

    await user.click(screen.getByRole('button', { name: 'Copy report' }))
    expect(await screen.findByText('Report copied')).toBeInTheDocument()
    await expect(navigator.clipboard.readText()).resolves.toBe('Version: 1')
  })

  it('reports a failed diagnostics build', async () => {
    render(<SupportCard appName="Demo" diagnostics={() => Promise.reject(new Error('no'))} />)
    await userEvent.click(screen.getByRole('button', { name: 'Copy diagnostics' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not create the report.')
    expect(screen.getByRole('button', { name: 'Copy diagnostics' })).toBeEnabled()
  })
})

describe('mountSettings', () => {
  it('renders the page with the stored theme, follows preferences and cleans up', async () => {
    const adapter = createChromeAdapter(
      fakeChrome({
        local: { theme: 'dark' },
      }).chrome
    )
    const store = createPrefStore({
      defaults: { count: 1 },
      adapter,
    })
    const target = document.createElement('div')
    const Content = () => <p>Count {usePrefs(store)?.count}</p>

    document.body.append(target)

    let unmount = (): void => undefined

    await act(() => {
      unmount = mountSettings({
        app,
        adapter,
        target,
        content: Content,
      })
    })

    expect(await screen.findByText('Count 1')).toBeInTheDocument()
    expect(screen.getByText('v0.0.0')).toBeInTheDocument()
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'dark'))

    await act(() => store.set({ count: 2 }))
    expect(await screen.findByText('Count 2')).toBeInTheDocument()

    await act(() => unmount())
    expect(target).toBeEmptyDOMElement()
  })

  it('explains a missing target', () => {
    expect(() =>
      mountSettings({
        app,
        content: () => null,
        target: null,
        adapter: createChromeAdapter({}),
      })
    ).toThrow('needs an element with id "app"')
  })
})
