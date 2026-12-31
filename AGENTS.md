# Notes for agents

Reactive Volcano App: a Web Bluetooth app for the Storz & Bickel Volcano Hybrid, Venty, Veazy and Crafty.
Bun, Vite, Solid 2.0, Tailwind CSS 4, Kobalte, Paraglide JS, Vitest and Playwright. How it is built and
tested is in [`docs/development.md`](docs/development.md), [`docs/architecture.md`](docs/architecture.md)
and [`docs/testing.md`](docs/testing.md); read the parts a change touches before starting.

## Solid 2.0

The app runs on **Solid 2.0**. Its API differs a lot from 1.x, and most of what you remember about Solid
is 1.x. Every change to Solid code relies on [`docs/solid-2.0/`](docs/solid-2.0/README.md), above all
[`CHEATSHEET.md`](docs/solid-2.0/CHEATSHEET.md) and [`MIGRATION.md`](docs/solid-2.0/MIGRATION.md):

- imports: `render` and the DOM helpers from `@solidjs/web`, everything else from `solid-js`
- effects take a source and a function: `createEffect(source, fn)`; `onSettled` instead of `onMount`
- context is its own provider: `<Context value={…}>`, not `<Context.Provider>`
- `merge` / `omit` instead of `mergeProps` / `splitProps`; `<For keyed={false}>` instead of `<Index>`
- setters are batched: a read right after a write still returns the old value until `flush()`

`bun scripts/solid2.ts` (part of `bun run lint` and CI) fails on the 1.x forms it knows.

## Checks

Before a pull request: `bun run typecheck && bun run lint && bun run test && bun run test:e2e`.

## Documentation

`docs/` becomes the website (`website/`): as much as needed, as little as possible. The start page and the
overview exist in English and German (`docs/de/`); change both in the same pull request. Every change to
Markdown is reviewed with the skill [`docs-review`](.agents/skills/docs-review/SKILL.md).
