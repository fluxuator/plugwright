import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { mergeConfig } from 'vite'
import { UserConfig, UserManifest, WxtHooks } from 'wxt'

import { isChromeVersion, nextDevVersion } from './version.ts'

export interface ExtensionOptions {
  /** Product manifest fields. Entrypoints such as the background, popup and options page are added by the build. */
  manifest: UserManifest
  /** Lowest supported Chrome version. Sets the manifest field and the JavaScript target. */
  minimumChromeVersion?: string
  /** Lowest supported Firefox version. Sets the JavaScript target of Firefox builds. */
  minimumFirefoxVersion?: string
  /** Any WXT option, for the cases the defaults do not cover. It wins over the defaults. */
  bundler?: UserConfig
}

type Hooks = Partial<Pick<WxtHooks, 'build:manifestGenerated' | 'build:publicAssets'>>

/** The version requested by `EXTENSION_VERSION` or `DEV_BUILD=1`, or undefined for a plain release build. */
export function requestedVersion(
  root: string,
  version: string,
  env: NodeJS.ProcessEnv = process.env
): string | undefined {
  const requested = env.EXTENSION_VERSION ?? (env.DEV_BUILD === '1' ? nextDevVersion(root, version) : undefined)

  if (requested !== undefined && !isChromeVersion(requested)) {
    throw new Error(`EXTENSION_VERSION "${requested}" is not a Chrome version (up to four integers, each 0 to 65535)`)
  }

  return requested
}

function createHooks(custom: UserConfig['hooks'] = {}): UserConfig['hooks'] {
  const user = custom as Hooks

  return {
    ...custom,
    // eslint-disable-next-line @typescript-eslint/naming-convention -- WXT hook name
    async 'build:manifestGenerated'(wxt, manifest) {
      const version = requestedVersion(wxt.config.root, manifest.version)

      if (version !== undefined) {
        manifest.version = version
      }
      await user['build:manifestGenerated']?.(wxt, manifest)
    },
    // eslint-disable-next-line @typescript-eslint/naming-convention -- WXT hook name
    async 'build:publicAssets'(wxt, files) {
      const license = join(wxt.config.root, 'LICENSE')

      if (existsSync(license)) {
        files.push({ absoluteSrc: license, relativeDest: 'LICENSE' })
      }
      await user['build:publicAssets']?.(wxt, files)
    },
  }
}

/** The whole build setup of an extension: Manifest V3, Preact, browser targets, output folder, version and license. */
export function defineExtension({
  manifest,
  minimumChromeVersion = '120',
  minimumFirefoxVersion = '128',
  bundler = {},
}: ExtensionOptions): UserConfig {
  return {
    srcDir: 'src',
    outDir: 'dist',
    manifestVersion: 3,
    // Explicit imports only, so editors, ESLint and tests see the same names as the build.
    imports: false,
    ...bundler,
    // The manifest version is the released one, package.json may have none.
    zip: {
      artifactTemplate: '{{name}}-{{version}}-{{browser}}.zip',
      ...bundler.zip,
    },
    manifest: ({ browser }) => ({
      ...(browser === 'firefox' || browser === 'safari' ? {} : { minimum_chrome_version: minimumChromeVersion }),
      ...manifest,
    }),
    hooks: createHooks(bundler.hooks),
    vite: async (env) =>
      mergeConfig(
        {
          build: {
            target: env.browser === 'firefox' ? `firefox${minimumFirefoxVersion}` : `chrome${minimumChromeVersion}`,
          },
          // Without this the dev server also scans built pages in dist/ and test reports, and gives up.
          optimizeDeps: {
            entries: [`${bundler.srcDir ?? 'src'}/${bundler.entrypointsDir ?? 'entrypoints'}/**/*.html`],
          },
          oxc: {
            jsx: {
              runtime: 'automatic',
              importSource: 'preact',
            },
          },
          // A linked plugwright brings its own Preact. Two copies break hooks.
          resolve: { dedupe: ['preact'] },
        },
        (await bundler.vite?.(env)) ?? {}
      ),
  }
}
