# Plugwright

- Write an object with one property per line when it has three or more properties, contains another object, or is a
  nested object with two or more properties. The `fluxuator/expand-objects` lint rule checks and fixes this.
- Turn off a lint rule next to the code with `eslint-disable` and a reason, not in `eslint.config.mjs`.
- Import from another folder with `#` (`#lib/appearance.ts`), which starts at `src/`. Keep `./` inside a folder.
- After a change run `pnpm lint --fix`, `pnpm format:fix`, `pnpm check-types` and `pnpm test`.
- Look at UI changes with `pnpm styleguide`, in both themes.
