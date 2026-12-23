# plugwright build backend on WXT: design

Status: approved in conversation on 2026-12-23 (approach and direction). Calls marked **(my call)** were made by the author, not the user.

## Intent

Extensions (JWT-Radar, Jiragami) keep the same paths and the same commands (`pnpm build`, `pnpm build:dev`, `pnpm dev`, `pnpm package`, `pnpm test`). The build and dev machinery moves into `@fluxuator/plugwright`, which uses WXT internally. The bundler stays behind plugwright's CLI, so it can later be replaced (for example by Rsbuild) without touching consumers.

## Goals

- Consumer `package.json` scripts stay the same names. Their bodies call `plugwright <command>`.
- Build, dev and zip come from WXT (manifest generation, entrypoints, HMR, zip), not from our own Vite preset.
- Bundler is an internal adapter. Consumers never import WXT or Vite directly.
- Consumer source paths do not move unless WXT requires it.

## Non-goals

- Changing product behaviour, manifest content or output file names of JWT-Radar in this step.
- Migrating UI, tokens, settings shell or test helpers. Those are later slices.
- Publishing to a registry. Local workspace link only.

## Anti-goals

- A second build path kept alive next to WXT (no hybrid).
- Consumers depending on WXT internals (`wxt` config, `entrypoints/` naming) in their own code.

## Constraints

- Installed WXT version must be at least 7 days old (minimumReleaseAge). Checked: `wxt@0.21.5`, published 2026-10-26, MIT, engines node >=22. JWT-Radar requires node >=26.
- Preact only with `preact/hooks`, no `preact/compat`. WXT has no documented Preact integration; expected to work through WXT's Vite config hook (not verified).
- No network calls from the built extension.

## Approaches considered

1. **WXT as the backend behind plugwright CLI (chosen).** Reuses WXT's entrypoint discovery, manifest generation, dev HMR and zip/submit. Cost: adopting WXT conventions, verified by spike.
2. Own Vite preset plus thin CLI. Keeps the current layout but reimplements what WXT already provides. Rejected: more code to own over time.
3. Hybrid (own preset now, WXT for new extensions). Rejected: two build paths to maintain.

## Parts of the how

- `plugwright` bin gets subcommands `build`, `build:dev` (or `build --dev`), `dev`, `zip`. Each maps to an internal backend call. Exact names fixed in the plan after the spike.
- The WXT backend lives in one module (`src/build/`). It translates plugwright config to WXT config. Nothing outside that module imports `wxt`.
- Dev-version numbering (`EXTENSION_VERSION`, `DEV_BUILD`, `.dev-build-number`) stays in plugwright and is applied through WXT's hooks or manifest function **(my call)**.
- Third-party license copy (`copyLicense`) stays in plugwright and runs after the WXT build **(my call)**.

## Open, to verify in the spike

- Can WXT discover JWT-Radar's existing entries (`src/background/index.ts`, `src/content/index.ts`, `src/popup/popup.html`, `src/devtools/devtools.html`, `src/panel/panel.html`, `src/options/options.html`, `src/offscreen/offscreen.html`) by setting `srcDir` / `entrypointsDir`, without moving files? **(my call: try this first.)**
- Can the manifest stay in `public/manifest.json` as the source, merged through WXT's `manifest` option, or must it be generated from entrypoint annotations? Output diff against current `dist/manifest.json` decides it.
- Does WXT handle the `panel` and `offscreen` HTML pages as unlisted pages without changing their output?
- Does `wxt` dev mode work with the content script IIFE requirement (content script must be a classic script)?

## Acceptance for this step

- Spike: JWT-Radar built by WXT in a temporary copy. Diff of `dist/` file list and `manifest.json` against the current build is reported. No change to the real JWT-Radar checkout.
- Then plugwright commands `build` and `zip` pass their own tests, typecheck and lint.
- Consumer migration only after the user approves the diff.

## Left to the builder

Exact CLI flag names, error messages and internal module layout, decided in the plan.
