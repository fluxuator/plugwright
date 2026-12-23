# Extraction report: `@fluxuator/plugwright`

Date: 2026-12-23

## Purpose

`@fluxuator/plugwright` is the shared foundation for Fluxuator Chrome MV3 extensions. It extracts generic
build infrastructure, runtime utilities, test helpers, design tokens, Preact UI primitives and the Settings
page shell from `JWT-Radar`, while keeping product code, product strings, product assets and store-release
configuration in each extension.

The package is one npm package with subpath exports. Internal folders stay separated by concern so the
Node-only Vite preset and the browser UI kit can later be split into two packages without changing consumer
imports conceptually.

Package name: `@fluxuator/plugwright`.
Local repository: `/Users/flux/Projects/Software/plugwright`.
Primary source: `/Users/flux/Projects/Software/JWT-Radar`.
Second reference: `/Users/flux/Projects/Software/Jiragami` (dirty working tree, read and copied to a
temporary directory for proof, never edited in place).

## Inventory and duplication

### JWT-Radar

JWT-Radar already has a mature Preact migration and a strict test pyramid:

- `src/ui/` contains the design tokens (`theme.css`), Settings CSS (`settings.css`), Preact primitives
  (`Icon`, `ActionButton`, `PopupStateAction`, `StatusBadge`, `EmptyState`, `HelpPopover`, `FieldError`,
  `CountBadge`, `SuccessStatus`, `ErrorStatus`, `Footer`, `GitHubLink`), theme and input-modality runtime,
  copy and announcement helpers and scroll-edge syncing.
- `src/options/` contains the Settings page shell (`PageHeader`, grid, cards, footer), form controls
  (`Toggle`, `PrefItem`, `SelectField`), the appearance segmented control and product cards (Websites,
  Keyboard shortcuts, Preferences, Security, Support).
- `src/testing/` contains `fakeChrome` and `flush-effects`.
- `vite.config.ts` contains generic MV3 build logic that is also duplicated in Jiragami:
  HTML entry lifting, Chrome version override with a local dev build counter, license copying, Preact OXC
  JSX, `chrome120` target, output naming and coverage-conditioned source maps.
- Root tooling is generic: ESLint config through `eslint-config-fluxuator`, Prettier, commitlint, husky,
  pnpm workspace policy, tsconfig, Vitest, visual Vitest, Playwright, CI, Dependabot, dependency review,
  Semgrep CE, Scorecard, release workflow and issue/PR templates.

Product-specific code that must stay in JWT-Radar:

- JWT parsing, claims, token cards, token inspector, radar visuals and radar animation.
- Toolbar icon rendering, clipboard cleanup, page/content scanning, background message protocol.
- JWT strings, links, logo assets, Ko-fi image, manifest fields, store publishing and website docs.
- Product cards on Settings: allowed websites, shortcuts, security, support and diagnostics.
- Product tokens: radar colors, JWT part colors, source pill colors and token card action geometry.
- Product tests and product screenshots.

### Jiragami

Jiragami is a second recent Preact/Vite MV3 extension. Its build has the same generic Vite concerns:
`versionOverride`, `liftHtmlEntries`, `chrome120`, separate content script build and dual entry HTML
output. Its root tooling has the same ESLint, Prettier, commitlint, pnpm and release shape.

Jiragami currently uses vanilla DOM for the Settings page and a different visual language and CSS token
set. It does not share JWT-Radar's token names, Settings card markup or UI kit. Its board renderer has
Preact components, but those render Jira page UI rather than extension-page chrome. The second-consumer
proof therefore covers the build preset and version/build plumbing, and the migration guide records the
intentional decision not to force its Settings page onto the JWT-Radar shell.

Jiragami's checkout has many uncommitted changes. The package work must not edit it. A temporary copy is
used for integration proof.

## Generic extraction boundary

### `/vite` (Node-only)

Exports build and config presets. It imports only Node builtins and uses Vite types as type-only imports,
so it never enters a browser or runtime bundle.

- `isChromeVersion(value)` and `nextDevVersion(options)`.
- `versionOverride(options)`: `EXTENSION_VERSION` or `DEV_BUILD=1` with `.dev-build-number`.
- `liftHtmlEntries(options)`: moves `dist/src/<entry>` to `dist/<entry>`.
- `copyLicense(options)`: copies the configured license into `dist`; can be disabled.
- `chromeExtensionConfig(options)`: Vite MV3 preset with Preact automatic JSX, `chrome120`, entry map,
  output naming, sourcemap policy, plugins and optional extra Vite config.
- `contentScriptConfig(options)`: self-contained IIFE content script build preset.
- `createVitestConfig`, `createVisualVitestConfig`, `createPlaywrightConfig`: config factories for
  generic test setup, with template files also shipped by the generator.

### `/lib` (runtime)

Chrome APIs are isolated behind injectable adapter functions with a default adapter bound lazily to the
`chrome` global. Tests use the injected fake or stub global `chrome`.

- `createChromeAdapter(api?)`, storage area and change listener types.
- `createPrefStore({ defaults, parse?, adapter?, area? })`: typed preference store with defensive
  parsing, `get`, `set`, `subscribe`, patch writes and generic coercion helpers for boolean, enum and
  string-array values.
- `applyTheme`, `mirrorSystemTheme`, `followThemePreference`: theme application, OS dark-mode and
  reduced-motion mirroring, cross-page preference following, with injectable adapter and media queries.
- `trackInputModality`: `data-input` pointer/keyboard modality tracking.

### `/ui` (Preact)

Only `preact` and `preact/hooks`, no `preact/compat`. Components use props/config, never product strings
or links.

- `Icon`, `IconName`, `IconName` shapes (decorative inline SVG).
- `ActionButton`, `BottomActions`, `StateCircle`, `PopupStateAction`.
- `StatusBadge`, `InfoChip`, `BadgeTone`.
- `EmptyState`.
- `SuccessStatus`, `ErrorStatus`.
- `HelpIcon`, `HelpPopover`.
- `CountBadge`, `FieldError`.
- `Footer` and `GitHubLink` with required/configurable text and URL props.
- `copyText`, `announce`, `syncScrollEdges`.

JWT-specific UI remains local: `Logo`, `SettingsButton` wrapper, `ExpiryChip`, `SourcePill`, token cards,
countdown ring, radar and inspector pieces.

### `/settings` (Preact)

Settings page shell, generic cards, controls and preference rows.

- `SettingsPage`, `SettingsHeader`, `SettingsCard`, `SettingsColumn`, `SettingsFooter`.
- `TrustBlock` with configurable title, text, checks and icon.
- `Toggle`, `PrefItem`, `SelectField`, `Segmented`, `AppearanceControl`.
- `AppearanceControl` is presentation and change notification only; callers apply the theme and persist.

Product cards remain in the extension.

### `/testing`

- `fakeChrome`: in-memory `chrome` with storage local/session, onChanged, permissions, tabs, scripting,
  action, runtime, webRequest, alarms, commands and devtools; generic pattern containment for permission
  checks; spies exposed for assertions.
- `installFlushEffects`: registers the Preact Testing Library cleanup and pending timer flush hook. Used
  by the package setup and by consumer `flush-effects.ts` setup files.

### CSS exports

- `@fluxuator/plugwright/theme.css`: semantic tokens, base typography, shared buttons, links, badges,
  fields, empty states, popup state actions, help popovers, scroll edges, footer, GitHub link, feedback
  and utility primitives.
- `@fluxuator/plugwright/settings.css`: Settings page shell, cards, columns, switches, preference rows,
  selects, segmented control, icon buttons, fields and footer links.

CSS collision strategy: package rules are wrapped in ordered cascade layers
`plugwright.tokens`, `plugwright.components` and `plugwright.settings`. Consumer CSS is unlayered, so an
extension can override any package rule without specificity hacks, and token overrides are plain CSS
custom properties on `:root` or `[data-theme]`. Class names remain the stable short names emitted by the
components and are documented as part of the package API.

### Package infrastructure templates and CLI

Removed on 2026-12-23: `templates/` and the `init`/`sync` CLI are replaced by importable config presets and
reusable GitHub workflows, which are not built yet. The files remain in git history at commit `4e78526`.
The original design was:

The package also ships the repository conventions as templates plus a `plugwright` CLI:

- Dotfiles: `.editorconfig`, `.nvmrc`, `.gitignore`, `.prettierignore`.
- Config: `package.json` conventions documentation, `pnpm-workspace.yaml`, ESLint, Prettier, commitlint,
  husky commit-msg, tsconfig, Vitest, visual Vitest and Playwright templates.
- GitHub: CI, dependency review, Semgrep CE, Scorecard, Dependabot, auto-merge, release, PR template and
  issue templates.
- Scripts: version set/check, generic third-party notices generate/check and release packaging helpers.
- CLI `init` and `sync`: renders templates from an existing or supplied config and records
  `.plugwright.json` in the consumer. `init` preserves existing files unless forced; `sync` updates
  managed template files and can be run repeatedly.

Product store-publish workflows, docs website publishing, toolbar icon generation and brand assets are
not part of the core templates.

## Decisions and intentional deviations

- License: the package code is MIT licensed so public extensions can declare it as a build dependency.
  JWT-Radar itself remains under its own source-available license; moving generic code into an MIT
  package is a deliberate relicensing decision made for reuse. Third-party icon shapes keep their
  original Lucide/Octicons licenses and notices. No JWT-Radar logo, name, store identifier, link or tip
  asset is copied into the package.
- One package, subpath exports, internal folder separation. No early split into runtime/UI packages.
- Preact is a peer dependency, not a package dependency. The package runtime has no network, analytics or
  remote code. `temporal-polyfill` is not needed by the generic package.
- Existing JWT DOM class names are preserved to keep behaviour and visual tests unchanged; collision
  safety is provided by cascade layers plus documented class and token contracts.
- JWT-Radar keeps thin re-export files or product wrappers where product context is needed (links,
  logo, expiry chip, Settings links). Extracted implementations are removed from JWT-Radar.
- Jiragami's Settings page is not migrated to the JWT-Radar shell because it intentionally uses a
  different design and vanilla DOM. Its build configs are the second-consumer integration target.
- The CSS token contrast/colorblind specs and visual focus/visibility rules are moved/duplicated into
  the package for the shared CSS; JWT keeps its product-specific visual tests.
- Chrome APIs remain directly usable in product background code that was not part of this extraction.
  New and extracted runtime code uses the adapter seam; `fakeChrome` covers both.

## Verification plan

1. Build, lint, format, typecheck and test `@fluxuator/plugwright`, including browser visual rules for
   focus outlines and popover visibility, CSS token contrast and color perception, Vite preset behavior
   and CLI template generation.
2. Link the package into JWT-Radar, migrate the Vite config, UI primitives, tokens, Settings shell and
   controls, then run JWT unit tests, typecheck, lint, format, build, visual tests and Playwright e2e.
3. Run the CLI against a temporary Jiragami copy, apply the Vite preset migration there and verify its
   build/tests without touching the original dirty checkout.
4. Document any checks that could not be run and any intentional deviations.
