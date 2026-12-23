# Plugwright

- Write an object with one property per line when it has three or more properties, contains another object, or is a
  nested object with two or more properties. The `fluxuator/expand-objects` lint rule checks and fixes this.
- Turn off a lint rule next to the code with `eslint-disable` and a reason, not in `eslint.config.mjs`.
- Import from another folder with `#` (`#lib/appearance.ts`), which starts at `src/`. Keep `./` inside a folder.
- Do not write an object type inline (`(props: { id: string })`). Name it in an interface above its user.
  Type `children` with `PropsWithChildren<Props>` from `src/ui/props.ts`.
- Style a component in a `.module.scss` next to it. Put a pattern that is used twice in `src/styles/_mixins.scss`.
- Join class names with `cn`: `import cn from 'clsx'`.
- Write functions as arrow functions, not `function` declarations.
- Each icon is one file in `src/assets/icons`, registered in `src/ui/icons.ts`.
- After a change run `pnpm lint --fix`, `pnpm format:fix`, `pnpm check-types` and `pnpm test`.
- Look at UI changes with `pnpm styleguide`, in both themes.
