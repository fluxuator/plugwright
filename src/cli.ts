#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export interface ProjectConfig {
  appName: string
  packageName: string
  manifestPath: string
  zipName: string
  repoUrl: string
  license: string
  author: string
  owner: string
  storeWorkflow: boolean
}

const CONFIG_FILE = '.plugwright.json'
const TEMPLATE_MARKER = '{{'

export function templatesDir(): string {
  return resolve(import.meta.dirname, '..', 'templates')
}

function templateFiles(dir: string, prefix = ''): string[] {
  const out: string[] = []

  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const rel = prefix ? `${prefix}/${entry}` : entry

    if (statSync(full).isDirectory()) {
      out.push(...templateFiles(full, rel))
    } else {
      out.push(rel)
    }
  }

  return out.sort()
}

export function renderTemplate(content: string, config: ProjectConfig): string {
  const values: Record<string, string> = {
    appName: config.appName,
    packageName: config.packageName,
    manifestPath: config.manifestPath,
    zipName: config.zipName,
    repoUrl: config.repoUrl,
    license: config.license,
    author: config.author,
    owner: config.owner,
    storeWorkflow: String(config.storeWorkflow),
  }

  return content.replace(/\{\{(\w+)\}\}/g, (match, key: string) => (key in values ? values[key] : match))
}

export function defaultConfig(cwd: string, overrides: Partial<ProjectConfig> = {}): ProjectConfig {
  let packageJson: Record<string, unknown> = {}

  if (existsSync(join(cwd, 'package.json'))) {
    packageJson = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')) as Record<string, unknown>
  }

  const packageName =
    overrides.packageName ??
    (typeof packageJson.name === 'string' ? packageJson.name : relative(process.cwd(), cwd).split('/').pop() ?? 'extension')

  return {
    appName: overrides.appName ?? packageName,
    packageName,
    manifestPath: overrides.manifestPath ?? 'public/manifest.json',
    zipName: overrides.zipName ?? packageName,
    repoUrl: overrides.repoUrl ?? `https://github.com/fluxuator/${packageName}`,
    license: overrides.license ?? (typeof packageJson.license === 'string' ? packageJson.license : 'MIT'),
    author: overrides.author ?? 'Andrii Shkodiak',
    owner: overrides.owner ?? 'fluxuator',
    storeWorkflow: overrides.storeWorkflow ?? false,
  }
}

export interface InitOptions extends Partial<ProjectConfig> {
  force?: boolean
}

export function initProject(cwd: string, options: InitOptions = {}): { config: ProjectConfig; written: string[]; skipped: string[] } {
  const config = defaultConfig(cwd, options)
  const written: string[] = []
  const skipped: string[] = []

  for (const rel of templateFiles(templatesDir())) {
    const destination = resolve(cwd, rel)

    if (existsSync(destination) && !options.force) {
      skipped.push(rel)
      continue
    }
    const content = renderTemplate(readFileSync(join(templatesDir(), rel), 'utf8'), config)

    if (content.includes(TEMPLATE_MARKER)) {
      throw new Error(`Unresolved placeholder in template ${rel}`)
    }
    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(destination, content)
    written.push(rel)
  }

  writeFileSync(join(cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`)

  return { config, written, skipped }
}

export function syncProject(cwd: string): { config: ProjectConfig; written: string[] } {
  const configPath = join(cwd, CONFIG_FILE)

  if (!existsSync(configPath)) {
    throw new Error(`No ${CONFIG_FILE} found in ${cwd}. Run plugwright init first.`)
  }

  const config = JSON.parse(readFileSync(configPath, 'utf8')) as ProjectConfig
  const written: string[] = []

  for (const rel of templateFiles(templatesDir())) {
    const destination = resolve(cwd, rel)

    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(destination, renderTemplate(readFileSync(join(templatesDir(), rel), 'utf8'), config))
    written.push(rel)
  }

  return { config, written }
}

function parseArgs(argv: string[]): { command: string; flags: Record<string, string | boolean> } {
  const [command = 'help', ...rest] = argv
  const flags: Record<string, string | boolean> = {}

  for (let index = 0; index < rest.length; index += 1) {
    const arg = rest[index]

    if (!arg.startsWith('--')) {
      continue
    }
    const key = arg.slice(2)

    if (key === 'force' || key === 'store-workflow') {
      flags[key] = true
      continue
    }
    const value = rest[index + 1]

    if (value === undefined) {
      throw new Error(`Missing value for --${key}`)
    }
    flags[key] = value
    index += 1
  }

  return { command, flags }
}

export function runCli(argv: string[], cwd = process.cwd()): string {
  const { command, flags } = parseArgs(argv)

  if (command === 'init') {
    const result = initProject(cwd, {
      force: flags.force === true,
      appName: typeof flags.name === 'string' ? flags.name : undefined,
      packageName: typeof flags.package === 'string' ? flags.package : undefined,
      manifestPath: typeof flags.manifest === 'string' ? flags.manifest : undefined,
      zipName: typeof flags.zip === 'string' ? flags.zip : undefined,
      repoUrl: typeof flags.repo === 'string' ? flags.repo : undefined,
      license: typeof flags.license === 'string' ? flags.license : undefined,
      author: typeof flags.author === 'string' ? flags.author : undefined,
      owner: typeof flags.owner === 'string' ? flags.owner : undefined,
      storeWorkflow: flags['store-workflow'] === true,
    })

    return `Initialized ${result.config.packageName}: wrote ${result.written.length}, skipped ${result.skipped.length} existing files`
  }
  if (command === 'sync') {
    const result = syncProject(cwd)

    return `Synced ${result.config.packageName}: wrote ${result.written.length} files`
  }

  return [
    'Usage: plugwright <init|sync> [options]',
    '  init [--name name] [--package package] [--manifest path] [--zip name] [--repo url]',
    '       [--license id] [--author name] [--owner handle] [--store-workflow] [--force]',
    '  sync',
  ].join('\n')
}

const isMain = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) {
  try {
    console.log(runCli(process.argv.slice(2)))
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
