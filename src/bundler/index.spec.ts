import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ConfigEnv, UserManifest, Wxt } from 'wxt'

import { defineExtension, requestedVersion } from './index.ts'

const manifest: UserManifest = { name: 'Test', version: '1.2.3' }

function env(browser: string): ConfigEnv {
  return {
    browser,
    manifestVersion: 3,
    mode: 'production',
    command: 'build',
  }
}

async function manifestFor(browser: string): Promise<UserManifest> {
  const { manifest: create } = defineExtension({ manifest })

  return typeof create === 'function' ? create(env(browser)) : {}
}

describe('defineExtension', () => {
  it('sets the minimum Chrome version only for Chromium browsers', async () => {
    await expect(manifestFor('chrome')).resolves.toEqual({ ...manifest, minimum_chrome_version: '120' })
    await expect(manifestFor('firefox')).resolves.toEqual(manifest)
  })

  it('merges custom Vite options with the defaults and lets WXT options win', async () => {
    const config = defineExtension({
      manifest,
      bundler: {
        outDir: 'out',
        vite: () => ({
          define: { FLAG: 'true' },
        }),
      },
    })
    const chrome = await config.vite?.(env('chrome'))
    const firefox = await config.vite?.(env('firefox'))

    expect(config.outDir).toBe('out')
    expect(config.imports).toBe(false)
    expect(chrome).toMatchObject({
      define: { FLAG: 'true' },
      build: { target: 'chrome120' },
    })
    expect(chrome).toMatchObject({
      optimizeDeps: { entries: ['src/entrypoints/**/*.html'] },
    })
    expect(firefox).toMatchObject({
      build: { target: 'firefox128' },
    })
  })

  it('runs a custom manifest hook after its own', async () => {
    const custom = vi.fn()
    const config = defineExtension({
      manifest,
      bundler: {
        hooks: {
          'build:manifestGenerated': custom,
        },
      },
    })
    const hook = (config.hooks as Record<string, (...args: unknown[]) => Promise<void>>)['build:manifestGenerated']
    const wxt = {
      config: { root: tmpdir() },
    } as unknown as Wxt

    await hook(wxt, manifest)
    expect(custom).toHaveBeenCalledWith(wxt, manifest)
  })
})

describe('requestedVersion', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'pw-version-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true })
  })

  it('keeps the manifest version for release builds', () => {
    expect(requestedVersion(root, '1.2.3', {})).toBeUndefined()
  })

  it('numbers development builds', () => {
    writeFileSync(join(root, '.dev-build-number'), '4\n')

    expect(requestedVersion(root, '1.2.3', { DEV_BUILD: '1' })).toBe('1.2.3.5')
    expect(requestedVersion(root, '1.2.3', { DEV_BUILD: '1' })).toBe('1.2.3.6')
  })

  it('rejects a version Chrome would not accept', () => {
    expect(requestedVersion(root, '1.2.3', { EXTENSION_VERSION: '2.0.0' })).toBe('2.0.0')
    expect(() => requestedVersion(root, '1.2.3', { EXTENSION_VERSION: '2.0.0-beta' })).toThrow('not a Chrome version')
  })
})
