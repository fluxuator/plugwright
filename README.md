# Plugwright

Shared foundation for browser extensions: build setup, `pw` command, UI kit and a ready Settings page. The build runs
on [WXT](https://wxt.dev), and your project only sees Plugwright.

## Install

The package is not on npm. The `build` branch holds the compiled package, and an extension installs one commit of it:

```sh
pnpm add -D "git+ssh://git@github.com/fluxuator/plugwright.git#<commit>" wxt
pnpm add preact
```

After a change in Plugwright, commit it, run `pnpm publish:build --push` and install the commit it prints. To try local
changes first, run `pnpm link ../plugwright` in the extension and do not commit the result.

## Configure

`plugwright.config.ts`:

```ts
import { defineExtension } from '@fluxuator/plugwright/wxt'

export default defineExtension({
  manifest: { name: 'My extension', version: '1.0.0', permissions: ['storage'] },
})
```

Entrypoints live in `src/entrypoints/`: `background.ts`, `popup/index.html`, `options/index.html` and so on. They follow
the [WXT entrypoint rules](https://wxt.dev/guide/essentials/entrypoints.html). The manifest entries come from these files.
Pass any other WXT option in `wxt`.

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

```tsx
import '@fluxuator/plugwright/theme.css'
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
      kofi: 'https://ko-fi.com/me',
    },
    trust: { title: 'Your data stays private.', text: 'Nothing leaves this browser.', checks: ['No tracking'] },
  },
  content: ProductCards,
  diagnostics: () => 'Text of the report',
})
```

You write `ProductCards`. The header, support card, privacy block, Ko-fi button and footer come from the package. A widget
without its link or text is not shown. [`examples/basic`](examples/basic) is a complete extension.

## Exports

| Path                          | Content                                                     |
| ----------------------------- | ----------------------------------------------------------- |
| `/wxt`                        | `defineExtension`                                           |
| `/settings`                   | `mountSettings`, `SettingsApp`, cards, controls, `usePrefs` |
| `/ui`                         | Icons, buttons, badges, empty states, help popover          |
| `/lib`                        | `createPrefStore`, theme and Chrome adapter                 |
| `/testing`                    | `fakeChrome` and Preact effect helpers                      |
| `/vite`                       | Vite preset for extensions that do not use `pw` yet         |
| `/theme.css`, `/settings.css` | Design tokens and styles in CSS layers. Your own CSS wins.  |
