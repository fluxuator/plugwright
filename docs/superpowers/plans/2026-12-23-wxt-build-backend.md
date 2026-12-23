# WXT build backend for plugwright Implementation Plan

> Superseded on 2026-12-23. WXT is an optional peer dependency behind `defineExtension` (`src/wxt`) and the `pw` command
> (`src/cli`). Moving JWT-Radar to `src/entrypoints/` is still open. See the README for the current API.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Consumers keep their paths and `pnpm` script names. Build, dev and zip run through `plugwright <command>`, which uses WXT internally.

**Architecture:** plugwright CLI maps each command to one internal backend module (`src/build/`). Only that module imports `wxt`. Consumers keep `src/` and `public/` where they are, if the spike shows WXT can read them via `srcDir` / `entrypointsDir`.

**Tech Stack:** TypeScript, WXT 0.21.5 (MIT, published 2026-10-26, older than the 7-day minimum release age), Vite via WXT, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-23-wxt-build-backend-design.md`

## Global Constraints

- WXT version: `0.21.5` exact pin, older than 7 days.
- Node: consumers need `>=26` (JWT-Radar `engines`); WXT needs `>=22`.
- Preact with `preact/hooks` only, no `preact/compat`.
- Built extension makes no network calls.
- Content script stays a classic IIFE (no ES module output).
- No em dashes or en dashes; single quotes; no semicolons; 120-char lines.

## Review Focus

1. Build run from a path with spaces or non-ASCII characters: output paths resolve correctly.
2. Running `plugwright build` twice: second run produces the same `dist/` (no stale files left, no failed cleanup).
3. Missing entry file (for example `src/panel/panel.html` deleted): clear error naming the entry, not a silent skip.
4. `DEV_BUILD=1` with no `.dev-build-number` file: number created once, then incremented, matching current `versionOverride` behaviour.
5. Dev build of a consumer with no `public/manifest.json`: error names the missing file.

Each line above gets its test in the owning task (Tasks 3 and 4).

---

### Task 1: Spike, WXT builds JWT-Radar in a temp copy

No product change. Output is a diff report.

**Files:**

- Create: `$TMPDIR/wxt-spike/` (copy of JWT-Radar, not the real checkout)
- Create: `docs/superpowers/plans/spike-report-wxt.md` (in plugwright)

**Interfaces:**

- Consumes: JWT-Radar `vite.config.ts`, `public/manifest.json`, `src/**` entry paths.
- Produces: `spike-report-wxt.md` listing, for each question below, yes/no and evidence.

- [ ] **Step 1: Copy JWT-Radar to a temp dir without node_modules**

Run: `rsync -a --exclude node_modules --exclude dist --exclude coverage /Users/flux/Projects/Software/JWT-Radar/ "$TMPDIR/wxt-spike/"`
Expected: directory exists, `public/manifest.json` present.

- [ ] **Step 2: Record baseline output**

Run (in JWT-Radar real checkout, read-only): `pnpm build` is not allowed here, so instead copy the existing `dist/` as the baseline: `cp -R /Users/flux/Projects/Software/JWT-Radar/dist "$TMPDIR/wxt-baseline"`
Expected: baseline list of files and `manifest.json` saved.

- [ ] **Step 3: Install WXT in the spike copy**

Run: `cd "$TMPDIR/wxt-spike" && pnpm add -D wxt@0.21.5`
Expected: install succeeds with the pinned version.

- [ ] **Step 4: Point WXT at existing paths**

Write `wxt.config.ts` in the spike with `srcDir: 'src'` and `entrypointsDir: 'src'` (or per-entry `entrypoints` if discovery fails). Do not move files.
Expected: `pnpm wxt prepare` lists all seven entries (background, content, popup, devtools, panel, options, offscreen).

- [ ] **Step 5: Build and diff**

Run: `pnpm wxt build && diff -r "$TMPDIR/wxt-baseline" .output/chrome-mv3` (path of WXT output may differ; record it).
Expected: report differences in file list, `manifest.json` keys, content-script format (IIFE), license file.

- [ ] **Step 6: Write the report**

Write `docs/superpowers/plans/spike-report-wxt.md` answering the four "Open, to verify" questions in the spec, each with yes/no and evidence line. Commit nothing yet.

### Task 2: Backend module in plugwright

Blocked until the user approves the Task 1 report.

**Files:**

- Create: `src/build/wxt-backend.ts`
- Create: `src/build/wxt-backend.spec.ts`
- Modify: `package.json` (add `wxt` exact dependency)

**Interfaces:**

- Consumes: spike report decisions (srcDir, entrypointsDir, manifest source).
- Produces: `runBuild(options: BuildOptions): Promise<void>`, `runDev(options: BuildOptions): Promise<void>`, `runZip(options: BuildOptions): Promise<void>`, where `BuildOptions = { root: string; dev: boolean }`.

- [ ] **Step 1: Write failing test for config translation**

Test asserts: `toWxtConfig({ root: '/x', dev: false })` returns `{ root: '/x', srcDir: 'src', entrypointsDir: 'src', manifestVersion: 3 }` (exact values from spike report).

- [ ] **Step 2: Run test, expect FAIL** (module missing).

- [ ] **Step 3: Implement `toWxtConfig` and the three `run*` functions as thin calls into WXT's programmatic API.** Only this file imports `wxt`.

- [ ] **Step 4: Run test, expect PASS.** Run `pnpm test src/build` and `pnpm check-types`.

- [ ] **Step 5: Commit** `feat(build): add WXT backend behind plugwright CLI`

### Task 3: CLI commands and error cases

**Files:**

- Modify: `src/cli.ts`
- Test: `src/cli.spec.ts`

**Interfaces:**

- Consumes: `runBuild`, `runDev`, `runZip` from Task 2.
- Produces: bin commands `plugwright build`, `plugwright build --dev`, `plugwright dev`, `plugwright zip`.

- [ ] **Step 1: Write failing tests** for: unknown command exits 1 with usage; `build --dev` sets `dev: true`; missing `public/manifest.json` error names the file (Review Focus 5); missing entry file error names the entry (Review Focus 3).
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement the dispatch in `src/cli.ts`.** Keep existing `init` / `sync` behaviour unchanged.
- [ ] **Step 4: Run tests, expect PASS.** Also `pnpm lint` and `pnpm format:check`.
- [ ] **Step 5: Commit** `feat(cli): add build, dev and zip commands`

### Task 4: Version override and license copy as hooks

**Files:**

- Modify: `src/build/wxt-backend.ts`
- Test: `src/build/version.spec.ts`

**Interfaces:**

- Consumes: existing `versionOverride` logic (`EXTENSION_VERSION`, `DEV_BUILD`, `.dev-build-number`).
- Produces: `applyVersion(manifest, env, root): manifest` and `copyLicense(outDir, root): void`, called from WXT hooks.

- [ ] **Step 1: Write failing tests** for Review Focus 4 (`DEV_BUILD=1`, no number file, increments once) and for `EXTENSION_VERSION` override.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement** by porting the logic from the current `src/vite/index.ts` (`versionOverride`, `copyLicense`), unchanged in behaviour.
- [ ] **Step 4: Run tests, expect PASS.**
- [ ] **Step 5: Commit** `feat(build): port version override and license copy to WXT hooks`

### Task 5: Consumer migration (JWT-Radar) after approval

Blocked until the user approves a diff of the real JWT-Radar build output against the baseline.

**Files (in JWT-Radar, only after approval):**

- Modify: `package.json` scripts: `"build": "plugwright build"`, `"build:dev": "plugwright build --dev"`, `"dev": "plugwright dev"`, `"package"` unchanged in name.
- Modify: `vite.config.ts` (remove or replace with WXT config as the spike decides).

- [ ] **Step 1: Build through plugwright in a temp copy, diff against baseline.** Expected: only the differences the user approved.
- [ ] **Step 2: Run JWT-Radar `pnpm test`, `pnpm check-types`, `pnpm lint`, `pnpm test:visual`, `pnpm test:e2e` in the temp copy.** Expected: all pass, or each failure reported with output.
- [ ] **Step 3: Ask the user for approval before touching the real JWT-Radar checkout** (its working tree has uncommitted changes).

---

## Out of scope for this plan

- Migrating UI, tokens, settings shell, test helpers (later slices).
- Jiragami migration.
- Replacing WXT with Rsbuild (future, behind the same CLI).
