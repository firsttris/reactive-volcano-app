---
description: >-
  How the app is built: layers, Bluetooth queue, device modules, routing, workflows, UI, translations and PWA.
---

# Architecture

A client-only single-page app: everything, the Bluetooth protocol included, runs in the browser. Here is how
it fits together and [why](#design-decisions).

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

`createBluetoothConnection` (`src/bluetooth/connection.ts`) owns the connection; `BluetoothProvider` only puts
it into a context. Chooser, opening the driver and the last used device are files next to it.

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
  `ConnectionError` (`failed`, `lost` or `unreachable`) shown on the connect screen.
- **Cleanup**: on disconnect or failure, drivers are disposed before the GATT connection is dropped.

## The Bluetooth queue

Browsers reject or drop a GATT operation while another is in flight, so **every** GATT call
(`getPrimaryService`, `getCharacteristic`, `readValue`, `writeValue`, `startNotifications`) goes through one
global queue (`src/utils/bluetoothQueue.ts`):

```ts
const queue = new PQueue({ concurrency: 1, timeout: timeoutMs });
```

A hanging operation would block everything behind it, switching the heater off included. It fails after 10
seconds and the connection is set up again. Each `connect<Family>()` gets the queue as a parameter, so tests
pass their own.

## Device modules

| | Desktop (`devices/volcano`) | Crafty (`devices/crafty`) | Venty / Veazy (`devices/ventyVeazy`) |
|---|---|---|---|
| GATT layout | one characteristic per value, two services (state, control) | one characteristic per value, three services | **one** control characteristic, command frames |
| Updates | notifications | notifications | request / response, status polled every 500 ms, usage times every 30th poll |
| Temperatures | uint16 / uint32 in 1/10 °C | uint16 in 1/10 °C | uint16 in 1/10 °C inside a 20-byte frame |
| Switches | dedicated on / off characteristics; register bits via a 32-bit "set / clear bit" write | dedicated heater on / off; registers read-modify-write | bits + write mask in the STATUS frame |
| Variants | | old firmware (< 2.51) with fewer characteristics; Crafty+ (≥ 3.x) | Venty vs Veazy: some bits inverted or model-only |

The byte-level details are documented in [Bluetooth protocol](protocol.md).

**Demo.** `src/devices/demo` has a simulated driver per family with the same interface, loaded only when
someone starts the demo.

## Writing values

Ten taps on + must not queue ten writes, and the device's echo of an older value must not make the number jump
back. `createDebouncedWriter` solves both per field:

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

- **Switches** (heater, pump, options) are written at once: the store updates optimistically, the next
  notification or read-back confirms.
- **A failed write** shows a message and the store reads the real state again.
- **Workflows** use `applyTargetTemp`, which writes at once and awaits it.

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

- Paths come from `src/routes.ts` (`ROUTES`, `buildRoute`), never hard-coded.
- One `createRouter({ base, routes })` in `src/Router.tsx` (`@solidjs/router` 2); `base` is Vite's
  `BASE_URL`, so the code runs at `/` and `/reactive-volcano-app/`. `buildRoute` returns full paths with it.
- Device shells redirect to `/` when the connection is gone, so a reload on a device URL ends on the
  connect screen.
- App-wide providers in `src/index.tsx`: `DarkModeProvider › EffectsProvider ›
  ToastProvider › BluetoothProvider › HistoryProvider › WorkflowProvider`.
- Device providers render their children only once a driver exists; the store's `onCleanup` unsubscribes when
  the route unmounts.

## Workflows

| | Where | What |
|---|---|---|
| Data | `useWorkflow` (`src/hooks/volcano/useWorkflow.ts`) | list and selection in IndexedDB (`useIndexedDB`, database `VolcanoWorkflowDB`, store `keyValueStore`), JSON import and export |
| Execution | `useWorkflowScheduler` (`src/hooks/volcano/useWorkflowScheduler.ts`) | runs the steps against the desktop store; delays run in a worker (`utils/backgroundTimer.ts`), which browsers throttle less |
| Scope | `WorkflowRunnerProvider`, above all desktop routes | a run survives navigation; holds the screen wake lock while a workflow runs or the heater is on |

- `WorkflowProvider` sits above all routes, so the list works without a device; `useWorkflowArea` says whether a
  view may start one.
- Pause and stop cancel the run's pending delays, so it can never switch anything afterwards.
- When the connection drops, `WorkflowProvider` keeps workflow and step for 15 minutes; the next run starts
  paused there.

Behaviour and file format: [Workflows](workflows.md).

## UI

- **Solid 2.0**: fine-grained reactivity, a notification updates only the text nodes that read the field.
- **Tailwind CSS 4**, tokens in `src/css/main.css` (light and dark, orange primary).
- **solid-ui** components (`src/components/ui`, built on **Kobalte**) and **Lucide** icons
  (`src/components/icons.tsx`).
- **Fonts**: Geist and Geist Mono via Fontsource, no external requests.
- **Dark mode**: a class on `<html>`, set before first paint by an inline script in `index.html`, then by
  `DarkModeProvider`; follows `prefers-color-scheme` until you choose.
- **Shared widgets**: `TemperatureGauge` (arc, status, time to target from a 15 s window),
  `TemperatureControls` (− / + with `RepeatButton`, presets), `BatteryChip`, `AnalysisSection`,
  `FactoryReset`, `Settings` rows.

## Internationalization

[Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) compiles `messages/en.json` and
`messages/de.json` into typed functions in `src/paraglide` (not committed); a missing key is a type error.

- Locale: the one chosen in settings, else the browser's, else English. `src/utils/locale.ts` makes it a
  signal, so switching needs no reload.
- Self-diagnosis findings are message keys, so device modules hold no UI text.

## PWA and offline

`vite-plugin-pwa` generates the manifest and a Workbox service worker that precaches the build, except what only
installing needs (screenshots, 512 px icons, Apple touch icon).

- **Updates** (`registerType: "prompt"`): `UpdatePrompt` activates a new version at once without a connected
  device and asks first with one.
- **Caching**: nginx serves hashed assets as immutable and `index.html` with `no-cache`.
- **Compression**: the Docker build writes `.gz` copies
  ([`scripts/precompress.mjs`](https://github.com/firsttris/reactive-volcano-app/blob/main/scripts/precompress.mjs))
  for nginx's `gzip_static`.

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
