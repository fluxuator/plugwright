import { copyFileSync, existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import type { Plugin, UserConfig } from 'vite'

/** Chrome accepts up to four dot-separated integers, each 0 to 65535, and no prerelease suffix. */
export function isChromeVersion(value: string): boolean {
  return /^\d+(\.\d+){0,3}$/.test(value) && value.split('.').every((part) => Number(part) <= 65535)
}

export interface VersionPaths {
  root?: string
  manifestPath?: string
  counterFile?: string
  /** Base version. Without it the version comes from the manifest file. */
  version?: string
}

/** Next local build version: `<manifest version>.<n>`, with `n` kept in `.dev-build-number`. */
export function nextDevVersion({
  root = process.cwd(),
  manifestPath,
  counterFile,
  version,
}: VersionPaths = {}): string {
  const manifestFile = manifestPath ? resolve(root, manifestPath) : resolve(root, 'public/manifest.json')
  const base = version ?? (JSON.parse(readFileSync(manifestFile, 'utf8')) as { version: string }).version
  const counter = counterFile ? resolve(root, counterFile) : resolve(root, '.dev-build-number')
  const previous = existsSync(counter) ? Number(readFileSync(counter, 'utf8').trim()) : 0
  const next = (Number.isInteger(previous) && previous > 0 ? previous : 0) + 1

  writeFileSync(counter, `${next}\n`)

  return `${base}.${next}`
}

export interface VersionOverrideOptions extends VersionPaths {
  env?: Record<string, string | undefined>
  pluginName?: string
  /** Output directory relative to root unless manifestPath is absolute. */
  outDir?: string
}

/**
 * Rewrites `dist/manifest.json` when `EXTENSION_VERSION` is set, or when `DEV_BUILD=1` asks for the next numbered
 * local build. The committed manifest is never changed.
 */
export function versionOverride(options: VersionOverrideOptions = {}): Plugin {
  const root = options.root ?? process.cwd()
  const env = options.env ?? process.env
  const manifestPath = options.manifestPath
    ? resolve(root, options.manifestPath)
    : resolve(root, options.outDir ?? 'dist', 'manifest.json')

  return {
    name: options.pluginName ?? 'plugwright-version-override',
    apply: 'build',
    closeBundle() {
      const requested = env.EXTENSION_VERSION
      const version =
        requested ??
        (env.DEV_BUILD === '1'
          ? nextDevVersion({ root, manifestPath: relative(root, manifestPath), counterFile: options.counterFile })
          : undefined)

      if (!version) {
        return
      }
      if (!isChromeVersion(version)) {
        throw new Error(`EXTENSION_VERSION "${version}" is not a Chrome version (up to four integers, each 0 to 65535)`)
      }

      const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as { version: string }

      manifest.version = version
      writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
    },
  }
}

export interface LiftHtmlEntriesOptions {
  root?: string
  outDir?: string
  pluginName?: string
}

/** Lifts Vite's `dist/src/<entry>` HTML mirror up to `dist/<entry>` so manifest paths stay short. */
export function liftHtmlEntries(options: LiftHtmlEntriesOptions = {}): Plugin {
  const root = options.root ?? process.cwd()
  const outDir = resolve(root, options.outDir ?? 'dist')

  return {
    name: options.pluginName ?? 'plugwright-lift-html-entries',
    apply: 'build',
    closeBundle() {
      const nested = resolve(outDir, 'src')

      if (!existsSync(nested)) {
        return
      }
      for (const entry of readdirSync(nested)) {
        renameSync(join(nested, entry), join(outDir, entry))
      }
      rmSync(nested, { recursive: true, force: true })
    },
  }
}

export interface CopyLicenseOptions {
  root?: string
  outDir?: string
  licensePath?: string
  fileName?: string
  pluginName?: string
}

/** Copies the project license into the built extension directory. */
export function copyLicense(options: CopyLicenseOptions = {}): Plugin {
  const root = options.root ?? process.cwd()
  const source = resolve(root, options.licensePath ?? 'LICENSE')
  const destination = resolve(root, options.outDir ?? 'dist', options.fileName ?? 'LICENSE')

  return {
    name: options.pluginName ?? 'plugwright-copy-license',
    apply: 'build',
    closeBundle() {
      copyFileSync(source, destination)
    },
  }
}

export interface ExtensionBuildOptions {
  root?: string
  /** Entry map: output name to path relative to root or absolute. */
  entries: Record<string, string>
  publicDir?: string | false
  outDir?: string
  target?: string
  sourcemap?: boolean
  licensePath?: string | false
  licenseFileName?: string
  manifestPath?: string
  env?: Record<string, string | undefined>
  plugins?: Plugin[]
  vite?: UserConfig
}

/** Vite preset for a Chrome MV3 extension with HTML entries, version override and Preact automatic JSX. */
export function chromeExtensionConfig(options: ExtensionBuildOptions): UserConfig {
  const root = options.root ?? process.cwd()
  const licenses: Plugin[] =
    options.licensePath === false
      ? []
      : [
          copyLicense({
            root,
            outDir: options.outDir ?? 'dist',
            licensePath: options.licensePath,
            fileName: options.licenseFileName,
          }),
        ]

  const entries = Object.fromEntries(Object.entries(options.entries).map(([name, path]) => [name, resolve(root, path)]))
  const extra = options.vite ?? {}
  const extraBuild = extra.build ?? {}

  return {
    ...extra,
    root: extra.root ?? root,
    publicDir: options.publicDir ?? 'public',
    resolve: { dedupe: ['preact'], ...extra.resolve },
    plugins: [
      liftHtmlEntries({ root, outDir: options.outDir ?? 'dist' }),
      ...licenses,
      versionOverride({ root, outDir: options.outDir ?? 'dist', manifestPath: options.manifestPath, env: options.env }),
      ...(options.plugins ?? []),
      ...(extra.plugins ?? []),
    ],
    oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
    build: {
      outDir: options.outDir ?? 'dist',
      emptyOutDir: true,
      sourcemap: options.sourcemap ?? process.env.E2E_COVERAGE === '1',
      target: options.target ?? 'chrome120',
      ...extraBuild,
      rolldownOptions: {
        input: entries,
        output: {
          entryFileNames: '[name].js',
          chunkFileNames: 'chunks/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
        },
        ...extraBuild.rolldownOptions,
      },
    },
  }
}

export interface ContentScriptBuildOptions {
  root?: string
  entry: string
  fileName?: string
  /** Required by Vite's IIFE output; use a valid JavaScript identifier. */
  name: string
  outDir?: string
  target?: string
  sourcemap?: boolean
  vite?: UserConfig
}

/** Self-contained classic IIFE content script build, written next to the main extension build. */
export function contentScriptConfig(options: ContentScriptBuildOptions): UserConfig {
  const root = options.root ?? process.cwd()
  const fileName = options.fileName ?? 'content.js'
  const extra = options.vite ?? {}
  const extraBuild = extra.build ?? {}

  return {
    ...extra,
    root: extra.root ?? root,
    publicDir: false,
    resolve: { dedupe: ['preact'], ...extra.resolve },
    oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
    build: {
      outDir: options.outDir ?? 'dist',
      emptyOutDir: false,
      target: options.target ?? 'chrome120',
      ...extraBuild,
      lib: {
        entry: resolve(root, options.entry),
        formats: ['iife'],
        name: options.name,
        ...(typeof extraBuild.lib === 'object' ? extraBuild.lib : {}),
      },
      rolldownOptions: {
        output: {
          entryFileNames: fileName,
          ...(extraBuild.rolldownOptions?.output ?? {}),
          codeSplitting: false,
        },
        ...extraBuild.rolldownOptions,
      },
    },
  }
}

export interface CoverageThresholds {
  statements?: number
  branches?: number
  functions?: number
  lines?: number
}

export interface VitestPresetOptions {
  setupFiles?: string[]
  include?: string[]
  exclude?: string[]
  coverageInclude?: string[]
  coverageExclude?: string[]
  thresholds?: CoverageThresholds
}

export function createVitestConfig(options: VitestPresetOptions = {}): Record<string, unknown> {
  return {
    test: {
      environment: 'node',
      globals: true,
      setupFiles: options.setupFiles ?? [],
      sequence: { hooks: 'list' },
      reporters: process.env.CI ? ['default', ['junit', { outputFile: 'junit.xml' }]] : ['default'],
      include: options.include ?? ['src/**/*.spec.{ts,tsx}', 'scripts/**/*.spec.ts'],
      exclude: options.exclude ?? ['src/visual/**'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'lcov'],
        include: options.coverageInclude ?? ['src/**/*.{ts,tsx}'],
        exclude: options.coverageExclude ?? ['src/**/*.spec.{ts,tsx}', 'src/testing/**'],
        thresholds: options.thresholds ?? { statements: 80, branches: 75, functions: 80, lines: 80 },
      },
    },
  }
}

export interface VisualVitestPresetOptions {
  include?: string[]
  optimizeDeps?: string[]
  provider: unknown
}

export function createVisualVitestConfig(options: VisualVitestPresetOptions): Record<string, unknown> {
  return {
    optimizeDeps: { include: options.optimizeDeps ?? [] },
    test: {
      globals: true,
      include: options.include ?? ['src/visual/**/*.spec.tsx'],
      browser: {
        enabled: true,
        headless: true,
        provider: options.provider,
        instances: [{ browser: 'chromium' }],
      },
    },
  }
}

export interface PlaywrightPresetOptions {
  testDir?: string
  outputDir?: string
  workers?: number
  retries?: number
}

export function createPlaywrightConfig(options: PlaywrightPresetOptions = {}): Record<string, unknown> {
  return {
    testDir: options.testDir ?? 'e2e',
    testMatch: '**/*.e2e.ts',
    outputDir: options.outputDir ?? 'e2e/test-results',
    workers: options.workers ?? 1,
    fullyParallel: false,
    retries: options.retries ?? (process.env.CI ? 1 : 0),
    reporter: [
      ['list'],
      ['html', { outputFolder: 'e2e/report', open: 'never' }],
      ['junit', { outputFile: 'e2e/junit.xml' }],
    ],
    use: { trace: 'retain-on-failure' },
  }
}
