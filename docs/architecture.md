---
description: >-
  How the app is built: layers, Bluetooth queue, device modules, routing, workflows, UI, translations and PWA.
---

# Architecture

The app is a client-only single-page application. Everything, including the Bluetooth protocol, runs in
the browser; there is no server component. This page explains how it is put together and why.

## Contents

- [Overview](#overview)
- [Layers](#layers)
- [Connecting](#connecting)
- [The Bluetooth queue](#the-bluetooth-queue)
- [Device modules](#device-modules)
- [Writing values](#writing-values)
- [Routing and providers](#routing-and-providers)
- [Workflows](#workflows)
- [UI](#ui)
- [Internationalization](#internationalization)
- [PWA and offline](#pwa-and-offline)
- [Build and runtime targets](#build-and-runtime-targets)
- [Design decisions](#design-decisions)

## Overview

```mermaid
flowchart LR
  subgraph Browser
    UI["Views & components<br/>(SolidJS, Tailwind, solid-ui)"]
    P["Providers<br/>Bluetooth · device · workflows"]
    S["Stores<br/>reactive state + actions"]
    D["Drivers<br/>characteristics, notifications, polling"]
    PR["Protocol<br/>pure parse / encode"]
    Q["Bluetooth queue<br/>p-queue, concurrency 1"]
    IDB[("IndexedDB<br/>workflows")]
    WB["Web Bluetooth API"]
  end
  DEV["Vaporizer<br/>(BLE GATT server)"]

  UI --> P --> S --> D
  D --> PR
  D --> Q --> WB
  WB <-- "GATT read / write / notify" --> DEV
  P --> IDB
```

## Layers

Each device family is built from the same four layers, from the bytes up:

| Layer | Files | Responsibility | Depends on |
|---|---|---|---|
| **Protocol** | `src/devices/<family>/protocol.ts` | pure functions: parse `DataView`s into values, encode values into `ArrayBuffer`s, bit masks, limits, the self-diagnosis rules | nothing (unit-tested with byte fixtures) |
| **Driver** | `src/devices/<family>/driver.ts` | finds services and characteristics, reads, writes, subscribes to notifications or polls, emits typed updates | protocol, Web Bluetooth, queue |
| **Store** | `src/devices/<family>/store.ts` | a Solid store with the device state, user actions (`setTargetTemp`, `setHeater` …) and derived values (`isHeating`); debounces writes | driver, `solid-js/store` |
| **Provider / views** | `src/provider/*Provider.tsx`, `src/Views`, `src/components` | make the store available to a route subtree and render it | store |

Shared building blocks live in `src/devices/shared/`:

- `characteristicDevice.ts`: generic driver core for devices that expose one characteristic per value
  (desktop and Crafty): initial reads, notification wiring, queued writes, `writeSequence` for several
  writes without anything in between, clean `dispose()`.
- `debouncedWriter.ts`: write-after-pause and the "hold" window described [below](#writing-values).
- `analysis.ts`: the finding types and the support-report format for the self-diagnosis.

## Connecting

`createBluetoothConnection` (`src/bluetooth/connection.ts`) owns the connection;
`BluetoothProvider` only puts it into a context. The device chooser, opening the driver and the last used
device are separate files next to it:

```mermaid
sequenceDiagram
  actor User
  participant App as Bluetooth connection
  participant BT as navigator.bluetooth
  participant Dev as Device

  User->>App: Connect Device
  App->>BT: requestDevice(filters: name prefixes + service UUIDs)
  BT-->>User: browser device chooser
  User-->>BT: pick device
  BT-->>App: BluetoothDevice
  App->>App: detect type from name<br/>"S&B VOLCANO" / "S&B VY" / "S&B VZ" / else Crafty
  App->>Dev: gatt.connect()
  App->>Dev: connect<Family>(server, queue): services, characteristics, device info
  App-->>App: set driver signal → DeviceRouter navigates
  Dev-->>App: gattserverdisconnected
  App->>App: dispose drivers, try to reconnect,<br/>otherwise state "lost", back to /connect
```

- **Filters**: name prefixes `STORZ&BICKEL`, `Storz&Bickel`, `S&B`, plus the service UUIDs of each
  family. On iOS (Bluefy, WebBLE) only name filters are used because service filters are not supported
  there.
- **Type detection** is by advertised name. The Venty / Veazy serial number is the second word of the
  name (`S&B VY123456`).
- **The active driver** is held in one signal, tagged with its family. Device providers read "their"
  driver from it (`volcanoDriver`, `ventyVeazyDriver`, `craftyDriver`); everything else only sees
  `deviceInfo` and `connectionState`.
- **Errors**: closing the chooser (`NotFoundError`) is not reported. Every other failure becomes a
  `ConnectionError` (`failed` with a message, or `lost`) that the connect screen shows.
- **Cleanup**: on disconnect or failure, drivers are disposed (notifications stopped, listeners removed,
  timers cleared) before the GATT connection is dropped.

## The Bluetooth queue

Web Bluetooth implementations reject or silently drop a GATT operation while another one is in flight
("GATT operation already in progress"). Instead of handling that in every component, **every** GATT call,
including `getPrimaryService`, `getCharacteristic`, `readValue`, `writeValue` and
`startNotifications`, goes through one global queue:

```ts
// src/utils/bluetoothQueue.ts
const queue = new PQueue({ concurrency: 1, timeout: timeoutMs });
```

An operation that hangs would block everything behind it, including switching the heater off. It fails
after 10 seconds; as the browser may still consider it in flight, the connection is dropped and set up
again.

The queue is passed into each `connect<Family>()` function and driver, which keeps drivers testable
(tests pass their own queue and fake characteristics).

## Device modules

| | Desktop (`devices/volcano`) | Crafty (`devices/crafty`) | Venty / Veazy (`devices/ventyVeazy`) |
|---|---|---|---|
| GATT layout | one characteristic per value, two services (state, control) | one characteristic per value, three services | **one** control characteristic, command frames |
| Updates | notifications | notifications | request / response, status polled every 500 ms, usage times every 30th poll |
| Temperatures | uint16 / uint32 in 1/10 °C | uint16 in 1/10 °C | uint16 in 1/10 °C inside a 20-byte frame |
| Switches | dedicated on / off characteristics; register bits via a 32-bit "set / clear bit" write | dedicated heater on / off; registers read-modify-write | bits + write mask in the STATUS frame |
| Variants | | old firmware (< 2.51) with fewer characteristics; Crafty+ (≥ 3.x) | Venty vs Veazy: some bits inverted or model-only |

The byte-level details are documented in [Bluetooth protocol](protocol.md).

**Demo.** `src/devices/demo` has a simulated driver per family with the same interface as the real one, so
stores and views do not know the difference. It is loaded only when someone starts the demo.

## Writing values

Two problems meet when a user changes a number on a BLE device:

1. A + button pressed ten times would cause ten writes queued behind each other.
2. The device echoes intermediate values back as notifications, which would make the number on screen
   jump back while the user is still clicking.

`createDebouncedWriter` solves both per field:

```mermaid
sequenceDiagram
  participant UI
  participant Store
  participant Writer as DebouncedWriter
  participant Dev as Device

  UI->>Store: setTargetTemp(181)
  Store->>Store: state = 181 (instant)
  Store->>Writer: schedule("targetTemp")
  UI->>Store: setTargetTemp(182)
  Store->>Writer: schedule again (timer reset)
  Note over Writer: 300 ms without changes (Venty / Veazy: 500 ms)
  Writer->>Dev: write 182
  Dev-->>Store: notification 181 (stale)
  Store->>Writer: isHeld("targetTemp")? yes → ignored
  Note over Writer: hold ends 1 s after the write (Venty / Veazy: 1.5 s)
  Dev-->>Store: notification 182 → applied
```

Switches (heater, pump, options) are not debounced: the store updates optimistically and writes at
once; the next notification or read-back confirms the value. When a write fails, the user gets a
message and the store reads the real state again. Workflows use `applyTargetTemp`, which
writes immediately and awaits the write.

## Routing and providers

```
/                         DeviceRouter → redirects by connection state and device type
/connect                  Connect
/device/volcano           VolcanoProvider › WorkflowRunnerProvider › VolcanoWorkflowArea › DeviceShell
  /                       VolcanoView (control)
  /workflows              WorkFlowSection (list)
  /workflow/list/:id      WorkflowList (steps)
  /history                HistoryView
  /settings               VolcanoSettingsView
/device/venty-veazy       VentyVeazyShell: VentyVeazyProvider › DeviceShell
  /  ·  /history  ·  /settings
/device/crafty            CraftyShell: CraftyProvider › DeviceShell
  /  ·  /history  ·  /settings
/offline                  OfflineShell, without a device
  /workflows  ·  /workflows/:id  ·  /history  ·  /settings
```

- Route constants and typed builders live in `src/routes.ts` (`ROUTES`, `buildRoute`); components never
  hard-code paths.
- The route tree is one `createRouter({ base, routes })` in `src/Router.tsx` (`@solidjs/router` 2). Its
  `base` comes from Vite's `BASE_URL`, so the same code runs at `/` and under `/reactive-volcano-app/`.
  The router does not add the base to a path starting with `/`, so `buildRoute` returns full paths
  with the base for links and `navigate()`.
- Device shells redirect to `/` when the connection is gone, so a reload on a device URL ends on the
  connect screen.
- App-wide providers in `src/index.tsx`: `DarkModeProvider › EffectsProvider ›
  ToastProvider › BluetoothProvider › HistoryProvider › WorkflowProvider`.
- Device providers render their children only once a driver exists and create the store inside the
  provider's owner, so the store's `onCleanup` unsubscribes from the driver when the route unmounts.

## Workflows

- **Data**: `useWorkflow` (`src/hooks/volcano/useWorkflow.ts`) keeps the workflow list and the selected
  workflow in IndexedDB through `useIndexedDB` (one key-value store, `VolcanoWorkflowDB`). It also
  implements JSON import and export. `WorkflowProvider` sits above the routes, so the list also works
  without a device; `useWorkflowArea` tells the views whether they can start a workflow.
- **Execution**: `useWorkflowScheduler` (`src/hooks/volcano/useWorkflowScheduler.ts`) runs the steps
  against the desktop store. Every run gets an id; pause and stop increment it and reject all pending
  delays, so a cancelled run can never switch the heater or pump afterwards. Stopping sends both off
  commands regardless of the state on screen. The delays run in a worker (`utils/backgroundTimer.ts`),
  whose timers browsers throttle less in the background.
- **Interruption**: when the runner is unmounted because the connection is gone, `WorkflowProvider` keeps
  the workflow and its step for 15 minutes; the next runner starts paused there.
- **Scope**: `WorkflowRunnerProvider` sits above all desktop routes, so a running workflow survives
  navigation between control, workflows and settings and its status bar stays visible. It also holds
  the screen wake lock while a workflow runs or the heater is on.

Behaviour and file format from a user's view: [Workflows](workflows.md).

## UI

- **Solid 2.0** with fine-grained reactivity: a notification updates one store field and re-renders only
  the text nodes that read it. No virtual DOM, small bundle.
- **Tailwind CSS 4** with design tokens as CSS variables in `src/css/main.css` (light and dark sets,
  orange primary), **solid-ui** components (`src/components/ui`, generated from the shadcn-style
  registry, built on **Kobalte** for accessible primitives), **Lucide** icons, only those listed in
  `src/components/icons.tsx`.
- **Fonts**: Geist and Geist Mono, bundled through Fontsource; no external font requests.
- **Dark mode**: a class on `<html>`, set before first paint by an inline script in `index.html`
  (no flash), then managed by `DarkModeProvider`; follows `prefers-color-scheme` until the user picks.
- **Shared device widgets**: `TemperatureGauge` (arc, status chip, time-to-target estimate from a 15 s
  sample window), `TemperatureControls` (− / + with `RepeatButton`, presets), `BatteryChip`,
  `AnalysisSection`, `FactoryReset`, `Settings` rows.

## Internationalization

[Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) compiles
`messages/en.json` and `messages/de.json` into typed, tree-shakable functions in `src/paraglide`
(generated, not committed). Components call `m.settings_title()`; a missing key is a type error.
The locale is the one chosen in the settings, otherwise the browser's preferred language, with English
as the fallback. `src/utils/locale.ts` makes it a signal, so switching needs no reload. Self-diagnosis findings are message keys, so device modules
stay free of UI text.

## PWA and offline

`vite-plugin-pwa` generates the web app manifest and a Workbox service worker that precaches the
build, except what only installing needs (screenshots, 512 px icons, Apple touch icon). With
`registerType: "prompt"` a new version waits: `UpdatePrompt` activates it at once without a connected
device and asks first with one, since reloading ends the connection. The
nginx configuration serves hashed assets as immutable and `index.html` with `no-cache`, so updates are
picked up promptly. The Docker build writes `.gz` copies of all text files
([`scripts/precompress.mjs`](https://github.com/firsttris/reactive-volcano-app/blob/main/scripts/precompress.mjs)), which nginx serves with `gzip_static`.

## Build and runtime targets

| | |
|---|---|
| Bundler | Vite 8 with `@solidjs/vite-plugin`, `@tailwindcss/vite`, Paraglide plugin, PWA plugin |
| Browsers | Chrome / Edge 99, Firefox 97, Safari 15.4: the first with CSS cascade layers, which Tailwind 4 puts every style into. There is no legacy bundle, older browsers would show the app without styling |
| TypeScript | strict, checked with `tsc` before every build |
| Builds | `bun run build` (base `/reactive-volcano-app/`, GitHub Pages), `bun run build:root` (base `/`, Docker) |
| Container | multi-stage `Dockerfile`: `oven/bun:1.5.0-slim` build, `nginxinc/nginx-unprivileged:1.30.6-alpine` runtime |

## Design decisions

| Decision | Why |
|---|---|
| **No backend** | nothing to operate, nothing to leak; Bluetooth has to happen in the browser anyway |
| **Protocol as pure functions** | byte handling is where bugs hide; pure functions are trivial to unit-test with fixtures from real devices |
| **One global GATT queue** | browsers allow one GATT operation at a time; serializing centrally removes a whole class of race conditions |
| **Drivers emit partial updates, stores own state** | drivers stay framework-free and testable with fakes; Solid only appears in the store layer |
| **Debounce + hold instead of locking the UI** | instant feedback while typing, a single write, no flicker from stale notifications |
| **One driver signal per family** | device providers stay simple and typed, the router only needs the device type |
| **SolidJS** | fine-grained updates suit a UI that changes several times per second, with a small bundle for mobile |
| **Paraglide** | compile-time, typed messages; unused messages are tree-shaken and tested for |
| **Workflows in IndexedDB** | durable, larger than `localStorage`, no account needed |
| **Routes as constants + builders** | one place to change paths, no broken links from typos |

---

Next: [Bluetooth protocol](protocol.md) · [Development](development.md) · [Documentation index](overview.md)
