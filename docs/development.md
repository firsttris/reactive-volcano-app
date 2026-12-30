---
description: >-
  Set up, build and extend the Reactive Volcano App: scripts, structure, conventions, translations and screenshots.
---

# Development

```bash
git clone https://github.com/firsttris/reactive-volcano-app.git
cd reactive-volcano-app
bun install
bun run dev
```

The app runs at `http://localhost:5173`; no device is needed with the
[Bluetooth mock](#working-without-a-device).

## Requirements

- **[Bun](https://bun.sh)** in the version of `packageManager` in `package.json`.
- **Chrome or Edge** for Web Bluetooth ([Getting started](getting-started.md#browsers)), and a compatible
  device for real-world testing.
- Optional: Docker, to test the production image.

## Setup

The commands above. The dev server listens on all interfaces (`vite --host`), port **5173**; `localhost` is a
secure context. For another device on your network see [Debugging on Android](#debugging-on-android).

## Scripts

| Script | What it does |
|---|---|
| `bun run dev` | Vite dev server with hot reload |
| `bun run build` | type check + production build for GitHub Pages (base `/reactive-volcano-app/`) into `dist/` |
| `bun run build:root` | the same with base `/` (Docker, own domain) |
| `bun run preview` | serves `dist/` locally |
| `bun run typecheck` | compiles the messages, then `tsc --noEmit` |
| `bun run lint` / `lint:fix` | Biome: lint, format and import order |
| `bun run test` | unit tests (Vitest) |
| `bun run test:watch` / `test:ui` / `test:coverage` | Vitest in watch mode, with UI, with coverage |
| `bun run test:e2e` | end-to-end tests (Playwright, starts the dev server) |
| `bun run test:e2e:ui` / `test:e2e:debug` / `test:e2e:report` | Playwright UI mode, debugger, last report |
| `bun run screenshots` | renders the images in `docs/` ([below](#updating-screenshots)) |
| `bun run icons` | renders the app icons in `public/` from `scripts/icons/icon.svg` ([below](#app-icons)) |
| `bun run social-preview` | renders `docs/social-preview.png` ([below](#social-preview)) |
| `bun run i18n` | compiles `messages/*.json` into `src/paraglide` |
| `bun run release:patch` / `minor` / `major` | bumps the version, tags and pushes ([Releases](releases.md)) |

Before a pull request: `bun run typecheck && bun run lint && bun run test && bun run test:e2e`.

The documentation website is built from `docs/` in `website/`
([@speicherstadt/docs](https://github.com/Speicherstadt/bausteine/tree/main/packages/docs)):

```bash
cd website && bun install
bun run dev                             # preview with live reload
bun run build && bun run check:dist     # what CI runs: fails on a broken link or anchor
```

## Project structure

```
src/
  index.tsx                 entry: app-wide providers, mounts the router
  Router.tsx                route tree
  routes.ts                 route constants (ROUTES) and typed builders (buildRoute)
  Views/                    one view per device screen (control, settings)
  components/               shared and device-specific components
    ui/                     solid-ui primitives (button, card, switch, slider …)
    volcano/ crafty/ veazy-venty/
    TemperatureGauge.tsx …  shared device widgets
  bluetooth/                connection, device chooser, last used device
  provider/                 context providers: Bluetooth, per device, workflows, history, theme, toasts
  devices/
    shared/                 characteristic device core, debounced writer, analysis types
    volcano/ crafty/ ventyVeazy/
      protocol.ts           pure parse / encode / analysis   (+ protocol.test.ts)
      driver.ts             GATT access                      (+ driver.test.ts)
      store.ts              reactive state and actions
    demo/                   simulated drivers for the demo
    pages/                  the pages of each family, loaded on demand
  hooks/                    workflows, IndexedDB, wake lock
  utils/                    UUIDs, Bluetooth queue, heat progress, workflow data
  css/main.css              Tailwind entry and design tokens (light / dark)
  paraglide/                generated messages (git-ignored)
messages/en.json, de.json   translations
project.inlang/             Paraglide project settings
tests/                      cross-cutting tests (translations)
e2e/                        Playwright tests and the Web Bluetooth mock
scripts/                    screenshot, icon and social preview renderers, Solid 2.0 check
public/                     icons and static files
docs/                       this documentation and its images
  assets/                   logo of the documentation website
website/                    the documentation website, built from docs/
```

The layering behind `devices/` is explained in [Architecture](architecture.md#layers).

## Conventions

- **TypeScript strict**, no `any` in new code. Device values are typed end to end, from the protocol
  parser to the store.
- **Biome** formats and lints (2 spaces, double quotes, semicolons, trailing commas `es5`, 80 columns,
  sorted imports, Solid rules). Run `bun run lint:fix` before committing.
- **Protocol code stays pure**: no Web Bluetooth, no Solid, no timers in `protocol.ts`. Everything there
  gets a unit test with byte fixtures.
- **All GATT calls go through the queue** that is passed in. Never call `readValue` / `writeValue`
  directly from a component.
- **Routes** only through `ROUTES` and `buildRoute`.
- **UI text** only through Paraglide messages, never hard-coded.
- **Comments** explain *why* (device quirks, protocol oddities), not what the next line does.
- **Commits and pull requests**: one topic per pull request, a short imperative title
  ("Add charge LED switch for Crafty"), description of what and why.

## Translations

Texts live in `messages/en.json` and `messages/de.json`
([Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs)).

- Keys follow `area_group_name`, for example `settings_permanentBoost`, `workflow_stepOf`.
- Placeholders use braces: `"workflow_stepOf": "Step {current}/{total}"`.
- Plurals use the message format's `match` syntax, see `workflow_stepCount`.
- Components import `m` and call `m.settings_title()`.
- `bun run i18n` compiles them to `src/paraglide`; `dev`, `build`, `typecheck` and `test` do that themselves.
- `tests/i18n.test.ts` fails when the two files have different keys or placeholders, or when a message
  is not used anywhere in `src/`.

Adding a language: add `messages/<locale>.json` with all keys, add the locale to
`project.inlang/settings.json`, and run the tests.

## UI components

- Primitives in `src/components/ui` come from [solid-ui](https://www.solid-ui.com) (Kobalte underneath) and
  belong to this repository: adapt them freely.
- Style with Tailwind classes and the tokens from `src/css/main.css` (`bg-card`, `text-muted-foreground`,
  `text-primary`, `bg-primary-soft` …), no hard-coded colors.
- Icons from [Lucide](https://lucide.dev): add them to `src/components/icons.tsx` and import from there; only
  those end up in the bundle.
- Links and `navigate()` take full paths from `buildRoute` (`src/routes.ts`), with the base path
  (`/reactive-volcano-app` on GitHub Pages).
- Build settings screens from `SettingsSection`, `SettingSwitch`, `SettingSlider`, `SettingRow` and
  `InfoRow` in `src/components/Settings.tsx`.

## Solid 2.0

The app runs on Solid 2.0, whose API differs a lot from Solid 1.x. Before writing Solid code, read
[`AGENTS.md`](https://github.com/firsttris/reactive-volcano-app/blob/main/AGENTS.md) and the cheatsheet in
`docs/solid-2.0/`. The traps that matter most here:

- A read sees a write only after the next flush: `setX(1); x()` still returns the old value. Count in a
  local variable, or call `flush()` when the next line must see the new value.
- Effects take a source and a function, `createEffect(source, fn)`; `onSettled` replaces `onMount`.
- Store setters take a draft: `setState((draft) => { draft.key = value; })`.
- The development build prints diagnostics such as `[STRICT_READ_UNTRACKED]` in the console. Each one
  links to its repair; fix the cause rather than hiding it with `untrack`.

`bun run lint` runs `scripts/solid2.ts`, which fails on Solid 1.x forms (`onMount`, `.Provider`,
`mergeProps`, `<Index>` …).

## Adding a setting or feature

Typical path for a new device option, for example a new Venty / Veazy switch:

1. **Protocol**: add the bit or field and an `encode…` function in `protocol.ts`; extend the parser.
   Add unit tests with real byte values.
2. **Store**: add the field to the state and an action that updates optimistically and calls the
   driver (debounced for numbers, immediate for switches).
3. **View**: add a `SettingSwitch` (or similar) in the settings view.
4. **Messages**: add label and description to `en.json` and `de.json`.
5. **Mock and e2e**: if the value is visible on connect, add it to `e2e/helpers/bluetooth-mock.ts` and
   cover it in the device's spec.
6. **Docs**: update [Usage](usage.md), the feature table in both READMEs and, if bytes changed,
   [Bluetooth protocol](protocol.md).

## Adding a device

1. **Protocol**: capture the GATT layout and byte formats for the device and write
   `src/devices/<family>/protocol.ts` with tests. Use only the device's own Bluetooth interface and
   information you are allowed to use; do not copy third-party code (see the [legal notice](legal.md)).
2. **UUIDs and detection**: add services and characteristics to `src/utils/uuids.ts`, a
   `DeviceType`, the advertised name or service to `getDeviceFilters()` and `detectDeviceType()` in
   `BluetoothProvider`.
3. **Driver**: if the device has one characteristic per value, build on `createCharacteristicDevice`;
   for command / response devices follow `ventyVeazy/driver.ts`. Export `connect<Family>(server, queue)`.
4. **Connection**: add a driver signal and a `case` in `connectToDevice()`.
5. **Store and provider**: `store.ts` with state, actions, derived values; a provider that renders only
   while the driver exists.
6. **Routes and views**: constants in `routes.ts`, a shell with `DeviceShell`, control and settings
   views, a `case` in `DeviceRouter`.
7. **Mock and tests**: a device config in the Bluetooth mock and an e2e spec.
8. **Docs**: README tables, [Usage](usage.md), [Bluetooth protocol](protocol.md).

## Working without a device

The end-to-end tests fake `navigator.bluetooth` with a simulated desktop, Crafty, Venty or Veazy
(`e2e/helpers/bluetooth-mock.ts`). The easiest way to explore the UI without hardware is Playwright's UI mode:

```bash
bun run test:e2e:ui
```

Run a test, then use *Pick locator* and the timeline to inspect each step
([Testing](testing.md#the-bluetooth-mock)).

## Debugging on Android

Over your LAN IP the dev server is not a secure context, unless you tell Chrome:

1. Enable **USB debugging** on the phone and connect it to the computer.
2. On the **phone**, open `chrome://flags/#unsafely-treat-insecure-origin-as-secure`, add
   `http://<your-computer-ip>:5173`, enable it and restart Chrome.
   ![The insecure origins flag](chrome-insecure-origins.png)
3. Start `bun run dev` and open `http://<your-computer-ip>:5173` on the phone.
4. On the computer, open `chrome://inspect/#devices` and click **inspect** next to the tab: full DevTools
   with the console and its Bluetooth errors.
   ![chrome://inspect](inspect.png)

Alternatively use `adb reverse tcp:5173 tcp:5173` and open `http://localhost:5173` on the phone, which is
a secure context without any flag.

## Updating screenshots

```bash
bun run screenshots     # writes docs/screenshot-*.png and docs/hero.png
```

It renders the app against the Bluetooth mock (English, dark, phone size) with
`playwright.screenshots.config.ts`. Without Playwright's browser:
`CHROMIUM_PATH=/usr/bin/chromium bun run screenshots`.

After a change to the look, run **Update screenshots** (Actions → Run workflow,
`.github/workflows/screenshots.yml`) on the branch: it renders pictures and social preview and commits those
that changed.

## App icons

All icons in `public/` (favicon, PWA, maskable, Apple touch) come from `scripts/icons/icon.svg`:

```bash
bun run icons
```

Keep the artwork in the central 80 % of the width: Android crops maskable icons. `bun run screenshots` also
refreshes `public/screenshots/` for the install dialog. `CHROMIUM_PATH` works here too.

## Social preview

```bash
bun run social-preview  # writes docs/social-preview.png (1280 × 640)
```

It renders `scripts/social-preview/social-preview.html` with the icon and screenshots; run it again after
`bun run screenshots` or an icon change. Upload it under *Settings → General → Social preview*: GitHub does not
read it from the repository. `CHROMIUM_PATH` works here too.
