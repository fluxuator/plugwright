# AGENTS.md

Repository: {{appName}}
Package: {{packageName}}

- Use pnpm with exact versions and a minimum release age of 7 days.
- Keep product code in this repository and generic extension infrastructure in `@fluxuator/plugwright`.
- Code style: single quotes, no semicolons, 120 character lines, kebab-case file names.
- Run `pnpm lint`, `pnpm check-types`, `pnpm test` and `pnpm build` before finishing.
- `@fluxuator/plugwright` runtime code is MIT licensed. Keep its notice in `THIRD-PARTY-NOTICES.txt`.
