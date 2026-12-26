# Contributing

Install with `bun install`, then run `bun run build` once. `bun run dev` starts the example, `bun run check` runs
formatting, lint, types, code samples and unit tests, and `bun run test:e2e` runs the browser tests (install the browsers with
`bunx playwright install` first).

A new effect is one file in `src/effects/` plus its line in `src/effects/index.ts`.
Add a CHANGELOG entry under "Unreleased" with every change that users can notice.

After a visual change to the example, run `bun run screenshots` to refresh the README images.
