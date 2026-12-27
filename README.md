[![Stand With Ukraine](https://raw.githubusercontent.com/vshymanskyy/StandWithUkraine/main/banner-direct-single.svg)](https://stand-with-ukraine.pp.ua)

# Plugwright

[![CI](https://img.shields.io/github/actions/workflow/status/fluxuator/plugwright/ci.yml?branch=main&label=CI)](https://github.com/fluxuator/plugwright/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/codecov/c/github/fluxuator/plugwright?label=coverage)](https://codecov.io/gh/fluxuator/plugwright)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/fluxuator/plugwright/badge)](https://securityscorecards.dev/viewer/?uri=github.com/fluxuator/plugwright)
[![Latest release](https://img.shields.io/github/v/release/fluxuator/plugwright)](https://github.com/fluxuator/plugwright/releases/latest)
[![Stand With Ukraine](https://raw.githubusercontent.com/vshymanskyy/StandWithUkraine/main/badges/StandWithUkraine.svg)](https://stand-with-ukraine.pp.ua)\
[![npm version](https://img.shields.io/npm/v/%40fluxuator%2Fplugwright)](https://www.npmjs.com/package/@fluxuator/plugwright)
[![Node.js 26 or later](https://img.shields.io/badge/node-%3E%3D26-brightgreen.svg)](.nvmrc)
[![Preact 11](https://img.shields.io/badge/preact-11-673ab8.svg)](https://preactjs.com)
[![WXT 0.21](https://img.shields.io/badge/WXT-0.21-67d55e.svg)](https://wxt.dev)
[![ES modules](https://img.shields.io/badge/module-ESM-f7df1e.svg)](package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Shared foundation for browser extensions: build setup, `pw` command, UI kit and a ready Settings page. The build runs
on [WXT](https://wxt.dev), and your project only sees Plugwright.

## Install

```sh
pnpm add @fluxuator/plugwright preact
pnpm add -D wxt vite
```

Plugwright is made for my own extensions. You are welcome to use it, but the API can change in any 0.x release.

To try local changes in an extension, run `pnpm build` here and `pnpm link ../plugwright` there.

## Configure

`plugwright.config.ts`:

```ts
import { defineExtension } from '@fluxuator/plugwright/bundler'

export default defineExtension({
  manifest: { name: 'My extension', version: '1.0.0', permissions: ['storage'] },
})
```

Entrypoints live in `src/entrypoints/`: `background.ts`, `popup/index.html`, `options/index.html` and so on. They follow
the [WXT entrypoint rules](https://wxt.dev/guide/essentials/entrypoints.html). The manifest entries come from these files.
Pass any other WXT option in `bundler`.

If the options are plain data, you do not need the file above. Put them in `.pwrc`, `.pwrc.json`, `.plugwrightrc` or
`.plugwrightrc.json`, and `pw` reads it:

```json
{
  "manifest": { "name": "My extension", "version": "1.0.0", "permissions": ["storage"] }
}
```

A `plugwright.config.ts` wins over these files. It can also import options that a shared package publishes.

## Commands

| Command                                  | Result                               |
| ---------------------------------------- | ------------------------------------ |
| `pw dev`                                 | Development mode with live reload    |
| `pw build`                               | Build into `dist/chrome-mv3`         |
| `pw build -b firefox`                    | Build into `dist/firefox-mv3`        |
| `pw zip`                                 | Store archive                        |
| `pw submit`                              | Upload archives to the stores        |
| `pw test`, `lint`, `format`, `typecheck` | Vitest, ESLint, Prettier, TypeScript |

`pw` runs the tools installed in your project. `EXTENSION_VERSION=1.2.3` sets the version of a build, and `DEV_BUILD=1`
adds a build number.

## Settings page

`src/entrypoints/options/index.html` needs `<div id="app"></div>` and a module script:

```tsx
import '@fluxuator/plugwright/theme.css'
import '@fluxuator/plugwright/components.css'
import '@fluxuator/plugwright/settings.css'

import { mountSettings } from '@fluxuator/plugwright/settings'

mountSettings({
  app: {
    name: 'My extension',
    tagline: 'What it does.',
    links: {
      github: 'https://github.com/me/my-extension',
      issues: 'https://github.com/me/my-extension/issues/new',
      support: 'mailto:help@example.com',
      website: 'https://example.com',
      privacy: 'https://example.com/privacy',
      kofi: import.meta.env.WXT_KOFI_ACCOUNT && `https://ko-fi.com/${import.meta.env.WXT_KOFI_ACCOUNT}`,
    },
    trust: { title: 'Your data stays private.', text: 'Nothing leaves this browser.', checks: ['No tracking'] },
  },
  content: ProductCards,
  diagnostics: () => 'Text of the report',
})
```

The page shows each link only if you pass it. For example, the Ko-fi row appears only in a build that has
`WXT_KOFI_ACCOUNT` set.

You write `ProductCards`, for example:

```tsx
import { createPrefStore } from '@fluxuator/plugwright/lib'
import { PrefItem, SettingsCard, SettingsColumn, Toggle, usePrefs } from '@fluxuator/plugwright/settings'

const store = createPrefStore({ defaults: { enabled: true } })

function ProductCards() {
  const prefs = usePrefs(store)

  return (
    prefs && (
      <SettingsColumn>
        <SettingsCard title="General" icon="gear">
          <PrefItem
            title="Enabled"
            control={
              <Toggle label="Enabled" checked={prefs.enabled} onChange={(enabled) => void store.set({ enabled })} />
            }
          />
        </SettingsCard>
      </SettingsColumn>
    )
  )
}
```

The header, support card, privacy block, Ko-fi button and footer come from the package. A widget
without its link or text is not shown.

## SCSS

Component classes are SCSS modules with hashed names. The package compiles them into `components.css`. To write your
own styles
with the same patterns, add `sass-embedded` to your extension and use the mixins:

```scss
@use '@fluxuator/plugwright/scss' as pw;

.tag {
  @include pw.count-pill;
}
```

Each component class name has a hash. To restyle or find a part, use its `data-pw` attribute, for example
`[data-pw='popup-state-circle']`. The engaged state of the popup action is `[data-pw-engaged]`. Classes that your own
markup writes, such as `button` and `card`, stay global.

## Style guide

`pnpm styleguide` (after `pnpm install`) starts Storybook from `docs/style-guide/` on port 6006: every component with its
parameters, documentation and a theme switch.

## Exports

| Path                          | Content                                                                 |
| ----------------------------- | ----------------------------------------------------------------------- |
| `/bundler`                    | `defineExtension`                                                       |
| `/settings`                   | `mountSettings`, `SettingsApp`, cards, controls, `usePrefs`             |
| `/ui`                         | Icons, buttons, badges, empty states, help popover                      |
| `/lib`                        | `createPrefStore`, theme and Chrome adapter                             |
| `/testing`                    | `fakeChrome`, Preact effect helpers and geometry rules for visual tests |
| `/theme.css`, `/settings.css` | Design tokens and styles in CSS layers. Your own CSS wins.              |

`formatShortcut` from `/lib` returns text for every key, one named like an object member (`constructor`) included.

## Releases

`main` publishes itself. After each merge, [semantic-release](https://semantic-release.gitbook.io) reads the commit
messages, selects the version, publishes the package to npm and writes the release notes in
[GitHub Releases](https://github.com/fluxuator/plugwright/releases). The release notes are the changelog.

Write commit messages and pull request titles as [Conventional Commits](https://www.conventionalcommits.org). A pull
request merges as one commit, and its title is the message.

| Title starts with                       | Release |
| --------------------------------------- | ------- |
| `feat`, `refactor`                      | Minor   |
| `fix`, `perf`, `style`, `chore(deps)`   | Patch   |
| `feat!`, or a `BREAKING CHANGE` footer  | Major   |
| `docs`, `ci`, `test`, `chore(deps-dev)` | None    |

## Publishing actions

Two composite actions for the projects that use this toolkit. Pin them by commit SHA.

| Action                  | What it does                                                                        | Inputs                                                                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `actions/store-publish` | Uploads a release ZIP to the Chrome Web Store as a draft. Never submits for review. | `version`, `zip-prefix`, `changelog-url`, `client-id`, `client-secret`, `refresh-token`, `publisher-id`, `extension-id`, `github-token` |
| `actions/publish-docs`  | Publishes listed documents to the website repository.                               | `product`, `slug`, `website-repository`, `website-dir`, `documents`, `deploy-key`, optional `policy`, `extension-id`, `changelog`       |
