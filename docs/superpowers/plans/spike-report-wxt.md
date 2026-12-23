# WXT spike report (Task 1), second pass: no edits to JWT-Radar entry files

WXT 0.21.5. Spike copy: /tmp/claude-501/wxt-spike (real JWT-Radar checkout untouched).
Entry shims live in spike/entries/ (outside src/), so src/ entry files are unchanged.
Manifest source: public/manifest.json, minus background, passed as config.manifest.

Answers:

1. srcDir '.' + entrypointsDir shims: yes. wxt build succeeds with the shims.
2. Manifest from public/manifest.json: yes, with config.manifest. Diff vs baseline dist/manifest.json:
   only key order differs, plus version "1.13.7" vs baseline "1.13.7.6" (versionOverride plugin adds the
   dev build suffix; not ported in spike). Not a regression of content.
3. Background: yes. defineBackground({ type: 'module', main }) emits background.js and chunks, matching
   the baseline manifest background field.
4. Content script: NO, naming mismatch. An entry named "content" fails WXT validation (requires matches,
   since WXT treats it as a registered content script). Renamed shim to unlisted-content, so output is
   unlisted-content.js. src/background/reconcile.ts:34 and :67 use 'content.js' (registerContentScripts and
   executeScript), so the name must become content.js. Fix needs a rename step (WXT hook or build config),
   not an entry edit.
   The output is an IIFE-style bundle (starts with "(function(){"), like the baseline content.js.
5. panel and offscreen as unlisted: not built. popup, options, devtools, offscreen, panel are HTML pages.
   Shims for them were not written. Manifest still points at popup/popup.html etc., and none of those
   files exist in .output, so the build reports success with dangling references.

Conclusion: without entry edits the build works for background and manifest. The content script name and
all HTML pages still need either entry-side shims or source edits. Not verified: HTML pages through
WXT entrypoints, and the content IIFE output under the real name.

## Third pass: HTML pages

Shims at `entries/<name>/index.html` build popup, options, devtools, offscreen and panel. WXT emits them flat
(`popup.html`, not `popup/popup.html`) and points `action`, `options_ui` and `devtools_page` in the manifest at
them. Code that opens `panel/panel.html` or `offscreen/offscreen.html` by path must be updated. Not verified:
loading the result in Chrome, the content script under the name `content.js`, and `wxt zip`.
