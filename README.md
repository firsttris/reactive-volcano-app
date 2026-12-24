<div align="center">

<h1>Your vaporizer, in your browser.</h1>

<img src="docs/hero.png" alt="The control screens for a desktop vaporizer, a portable with boost modes and a portable with battery display" width="900">

**Unofficial open-source app for the Storz & Bickel Volcano Hybrid, Venty, Veazy and Crafty, over Web Bluetooth.**

Live temperature, heater and pump, heat-up workflows, session history, device settings and self-diagnosis.
No app store, no account, no server: open the page, connect, done. Your data stays in your browser.

[![Build](https://github.com/firsttris/reactive-volcano-app/actions/workflows/build.yml/badge.svg?branch=main&event=push)](https://github.com/firsttris/reactive-volcano-app/actions/workflows/build.yml)
[![Release](https://img.shields.io/github/v/release/firsttris/reactive-volcano-app?logo=github&label=release)](https://github.com/firsttris/reactive-volcano-app/releases/latest)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-website-4f46e5)](https://firsttris.github.io/reactive-volcano-app/docs/)
[![Docker Pulls](https://img.shields.io/docker/pulls/tristanteu/reactive-volcano-app?logo=docker&logoColor=white)](https://hub.docker.com/r/tristanteu/reactive-volcano-app)

[Why?](#why-this-app) •
[Features](#features) •
[Get started](#get-started) •
[FAQ](#faq) •
[Documentation](https://firsttris.github.io/reactive-volcano-app/docs/) •
[Development](#development)

▶️ **[Open the app](https://firsttris.github.io/reactive-volcano-app/)**: in Chrome, Edge or Opera, nothing to install

🖼️ **[Tour in pictures](https://firsttris.github.io/reactive-volcano-app/docs/)**: control, workflows, boost and settings, without a device at hand

🤖 **Let an agent set it up**: for your own instance, give Claude Code or another coding agent this repository and SSH access to your server, see [Get started](#get-started)

<sub>Deutsch: [README_de.md](README_de.md)</sub>

</div>

> [!WARNING]
> **Unofficial, independent project.** Not affiliated with, endorsed, sponsored or authorized by
> Storz & Bickel GmbH. *VOLCANO*, *VENTY*, *VEAZY*, *CRAFTY* and *STORZ & BICKEL* are trademarks of
> their respective owner and are used here only to name the devices this app is compatible with.
> The app comes without warranty; for the official app, firmware and support, go to the manufacturer.
> See [Legal notice](https://firsttris.github.io/reactive-volcano-app/docs/legal.html).

## Why this app?

**Your device, your browser, nothing in between.**

The Volcano Hybrid, Venty, Veazy and Crafty speak Bluetooth Low Energy, and modern browsers can talk to
it directly through the [Web Bluetooth API](https://developer.mozilla.org/docs/Web/API/Web_Bluetooth_API).
This project turns that into a fast, polished control app that runs anywhere Chrome or Edge runs, as an
alternative to the manufacturer's app.

**For whom?** Owners of a Volcano Hybrid, Venty, Veazy, Crafty or Crafty+ who want to control it from a
laptop, a tablet or a phone without installing anything, and anyone who wants to run the app on their
own server.

- **Nothing to install**: a web page that becomes an app on your home screen if you want it to.
  Works on Android, Windows, macOS, ChromeOS and Linux, and on iOS through a Web Bluetooth browser.
- **Live**: temperature and state arrive as Bluetooth notifications the moment the device sends them
  (portables with a single control channel are queried twice a second), and every change you make is
  written within a fraction of a second.
- **Workflows**: automate a session on a desktop vaporizer: heat to 170 °C, hold, run the pump, step up
  to 175 °C, and so on. Build your own, share them as JSON.
- **Private by design**: there is no backend. The app talks to your device and nothing else, keeps its
  data in your browser and has no tracking, analytics or accounts.

## Features

Short per area; the details are on the linked page of the [documentation](https://firsttris.github.io/reactive-volcano-app/docs/).

| Area | What the app does |
|---|---|
| 🌡️ [Control](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#common-to-all-devices) | Current and target temperature live, heat-up progress with remaining time, heater on/off, air pump on the Volcano, your own presets, live temperature curve |
| 🚀 [Boost](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#portable-venty-and-veazy) | Heater modes with boost and superboost offsets on the Venty and Veazy, boost on the Crafty |
| 🔁 [Workflows](https://firsttris.github.io/reactive-volcano-app/docs/workflows.html) | Multi-step heat, hold and pump on the Volcano; run, pause, resume, edit, share as a link or JSON |
| 📈 History | Sessions recorded while the heater is on: heat-up time, peak temperature, pump cycles, last 7 days, export as CSV |
| ⚙️ [Settings](https://firsttris.github.io/reactive-volcano-app/docs/usage.html) | Brightness, vibration, °C / °F, auto-shutdown time, eco charging, permanent boost, permanent Bluetooth, charge LED |
| 🩺 [Self-diagnosis](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#self-diagnosis) | Reads the device's status registers and turns them into plain advice, with an error report for support |
| 🧪 [Without a device](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#without-a-device) | Demo of the Volcano, Venty and Crafty, edit workflows, look at the history |
| 💾 [Backup](https://firsttris.github.io/reactive-volcano-app/docs/usage.html#app-settings-and-backup) | Workflows, history and presets in one file, for example for a new phone |
| ℹ️ Device | Battery and charging, serial number, firmware, runtime, find my device, factory reset |

Also: notification and chime when the target temperature is reached, automatic reconnect when the
connection drops, the screen stays on while heating or running a workflow, light and dark mode (follows
the system), English and German (follows the browser or your choice), installable [PWA](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html#install-as-an-app)
with offline start, [self-hostable](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html) as one small container.
Every screen is described in [Usage](https://firsttris.github.io/reactive-volcano-app/docs/usage.html).

### Which device can do what

| | Desktop · *Volcano Hybrid* | Portable · *Venty* / *Veazy* | Portable · *Crafty / Crafty+* |
|---|:---:|:---:|:---:|
| 🌡️ Live current and target temperature with heat-up progress | ✅ | ✅ | ✅ |
| 🔥 Heater on/off | ✅ | ✅ | ✅ |
| 💨 Air pump on/off | ✅ | | |
| 🚀 Boost and Superboost offsets, heater modes | | ✅ | Boost |
| 🔁 Workflows: multi-step heat / hold / pump, JSON import & export | ✅ | | |
| 🔋 Battery level and charging state | | ✅ | ✅ |
| 🔆 Brightness, vibration, °C / °F | ✅ | ✅ | ✅ |
| ⏱️ Auto-shutdown time | ✅ | | ✅ |
| 🔌 Eco charging (current optimization, voltage limit), permanent boost | | ✅ | |
| 📶 Permanent Bluetooth | | Veazy | ✅ |
| 💡 Charge indicator LED | | | ✅ |
| 📍 Find my device | | Veazy | Crafty+ |
| 🩺 Self-diagnosis with plain-language advice | ✅ | ✅ | ✅ |
| ℹ️ Serial number, firmware, runtime | ✅ | ✅ | ✅ |
| ♻️ Factory reset | | ✅ | ✅ |

Crafty units with firmware older than 2.51 expose fewer values: target and current temperature, boost,
brightness and battery work, the rest is hidden.

## Screenshots

<table>
  <tr>
    <td width="33%"><img src="docs/screenshot-connect.png" alt="Connect screen with the supported devices and help for devices that are not found"><br><sub><b>Connect</b>: one tap, with help if nothing is found</sub></td>
    <td width="33%"><img src="docs/screenshot-volcano-workflows.png" alt="Workflow list with four workflows and their temperature steps"><br><sub><b>Workflows</b>: run, edit, import, export</sub></td>
    <td width="33%"><img src="docs/screenshot-volcano-settings.png" alt="Settings for the desktop vaporizer: shutdown time, brightness, vibration, standby light, unit and device info"><br><sub><b>Settings</b>: device options, info and diagnosis</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshot-venty-settings.png" alt="Settings for the portable: LED brightness, vibration, boost options and eco charging"><br><sub><b>Portable settings</b>: boost and eco charging</sub></td>
    <td><img src="docs/screenshot-crafty-settings.png" alt="Settings for the Crafty: brightness, shutdown time, permanent Bluetooth, charge LED"><br><sub><b>Crafty settings</b>: shutdown, LED, Bluetooth</sub></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-volcano.png"><img src="docs/screenshot-volcano-light.png" alt="The control screen of the desktop vaporizer: current temperature, target with presets, heater and pump"></picture><br><sub><b>Control</b>: light or dark, follows your system</sub></td>
  </tr>
</table>

## The app and the alternatives

The Reactive Volcano App does not replace the manufacturer's tools; it is another way to reach the same
settings, open source and without an account.

| | What it is | Compared to this app |
|---|---|---|
| The manufacturer's app | Official app from Storz & Bickel | The place for firmware updates and official support; this app does neither and never will |
| The buttons on the device | Temperature, heater and boost right on the device | Always available; the app adds live values on a big screen, workflows, history, diagnosis and the settings the buttons do not reach |

## Get started

The app is a static web page. You need a browser with Web Bluetooth (Chrome, Edge or Opera; Bluefy on
iOS) and your device switched on and **not connected to another phone or app**.

Pick the way that suits you:

- **In the browser:** open **[firsttris.github.io/reactive-volcano-app](https://firsttris.github.io/reactive-volcano-app/)**,
  tap **Connect Device** and pick your device in the browser's Bluetooth dialog.
- **As an app:** install it from the browser to your home screen or app launcher; it then starts
  offline, see [Install as an app](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html#install-as-an-app).
- **On your own server:** one nginx container for `linux/amd64` and `linux/arm64` from
  [Docker Hub](https://hub.docker.com/r/tristanteu/reactive-volcano-app), listening on port 8080:
  `docker run -d --name vaporizer-app -p 8080:8080 --restart unless-stopped tristanteu/reactive-volcano-app:latest`.
  Docker Compose, a Podman Quadlet and static hosting are in [Self-hosting](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html).
- **From an agent:** give Claude Code or another coding agent this repository and SSH access to your
  server and say: "Set up the Reactive Volcano App on my server behind HTTPS, following the
  [self-hosting guide](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html)."

| Platform | Works with | Notes |
|---|---|---|
| Android, Windows, macOS, ChromeOS | Chrome, Edge, Opera | Web Bluetooth is on by default |
| Linux | Chrome, Chromium | enable `chrome://flags/#enable-web-bluetooth` once, see [Getting started](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html#linux) |
| iOS, iPadOS | [Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055) | Safari has no Web Bluetooth |
| Firefox, Safari | ❌ | no Web Bluetooth support |

Device not found? [Troubleshooting](https://firsttris.github.io/reactive-volcano-app/docs/troubleshooting.html) starts with Chrome's
built-in `chrome://bluetooth-internals` page and tells you in three steps whether the adapter, the
browser or the device is the problem.

> [!IMPORTANT]
> Browsers only allow Bluetooth on **secure origins**: `https://…` or `http://localhost`. To use your
> own instance from another device, put it behind a reverse proxy with HTTPS. Examples for Caddy, nginx
> and Traefik, and how to serve the app under a sub-path, are in
> [Self-hosting](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html).

## FAQ

<details>
<summary><b>What does it cost?</b></summary>

Nothing. The app is free and open source (AGPL-3.0). The public instance runs on GitHub Pages; your own
instance needs only a static web server or one small container.
</details>

<details>
<summary><b>Is this the official app?</b></summary>

No. It is an independent open-source project with no connection to the manufacturer. See the
[legal notice](https://firsttris.github.io/reactive-volcano-app/docs/legal.html).
</details>

<details>
<summary><b>Does it collect data?</b></summary>

No. There is no server, no analytics and no tracking. Workflows, history and settings stay in your
browser. When you load the public instance, GitHub processes the usual request data as the host; a
self-hosted instance involves no third party at all. See [Privacy & security](https://firsttris.github.io/reactive-volcano-app/docs/privacy-security.html).
</details>

<details>
<summary><b>Does it work without internet?</b></summary>

After the first visit, yes: the app is cached by its service worker and talks to the device over
Bluetooth only.
</details>

<details>
<summary><b>Does it work on the iPhone?</b></summary>

Yes, with [Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055): Apple does not
allow Web Bluetooth in Safari, and every browser on iOS uses Safari's engine. Use Bluefy's own bookmark
instead of adding the page to the home screen from Safari, see
[iOS and iPadOS](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html#ios-and-ipados).
</details>

<details>
<summary><b>Can it update the device firmware?</b></summary>

No, and it will not. Use the manufacturer's official tools for firmware updates.
</details>

<details>
<summary><b>Will using it affect my warranty?</b></summary>

The app only uses the device's Bluetooth interface for the same settings its own buttons offer. Whether
the manufacturer considers third-party apps in warranty cases is up to the manufacturer; ask them if
that matters to you. The app comes without any warranty of its own, see the
[legal notice](https://firsttris.github.io/reactive-volcano-app/docs/legal.html).
</details>

<details>
<summary><b>Which other devices are supported?</b></summary>

Only the ones in the [table above](#which-device-can-do-what). Older models without Bluetooth cannot be
supported. Support for others requires their Bluetooth protocol, see
[Adding a device](https://firsttris.github.io/reactive-volcano-app/docs/development.html#adding-a-device).
</details>

<details>
<summary><b>Is it safe?</b></summary>

The code is open, so you can check it yourself. An independent audit does not exist.

- **No backend:** nothing to break into on a server, and nothing leaves your device apart from loading
  the page itself.
- **Pinned dependencies:** installed from `bun.lock` with `--frozen-lockfile` in CI and in the Docker
  build; Renovate brings updates as pull requests through the CI.
- **Tested before every deployment:** type checks, unit tests and end-to-end tests against a simulated
  Bluetooth stack.
- **Hardened container:** nginx without root, with security headers.
- **Report privately:** please use [private vulnerability reporting](https://github.com/firsttris/reactive-volcano-app/security/advisories/new),
  not a public issue.
</details>

<details>
<summary><b>Is it developed with AI?</b></summary>

Yes, to a large part with coding agents, but not unchecked: protocol code is pure and covered by unit
tests with byte fixtures, every change runs through unit and end-to-end tests in CI, and a human merges.
Reports from real devices remain the best test, see [Contributing](#contributing).
</details>

## Documentation

Everything in detail, with search: **https://firsttris.github.io/reactive-volcano-app/docs/**. To get
going, [Getting started](https://firsttris.github.io/reactive-volcano-app/docs/getting-started.html) and
[Usage](https://firsttris.github.io/reactive-volcano-app/docs/usage.html); for your own instance,
[Self-hosting](https://firsttris.github.io/reactive-volcano-app/docs/self-hosting.html); when something
does not work, [Troubleshooting & FAQ](https://firsttris.github.io/reactive-volcano-app/docs/troubleshooting.html);
for the background, [Architecture](https://firsttris.github.io/reactive-volcano-app/docs/architecture.html)
and the [Bluetooth protocol](https://firsttris.github.io/reactive-volcano-app/docs/protocol.html) of each device family.

## Development

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)](https://bun.sh)
[![SolidJS](https://img.shields.io/badge/SolidJS-2c4f7c?logo=solid&logoColor=white)](https://www.solidjs.com/)
[![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-5a0fc8?logo=pwa&logoColor=white)](https://vite-pwa-org.netlify.app/)

Requirements: [Bun](https://bun.sh) in the version from `packageManager` in `package.json`, and Git. Bun
is runtime and package manager at once.

```bash
git clone https://github.com/firsttris/reactive-volcano-app.git && cd reactive-volcano-app
bun install
bun run dev        # http://localhost:5173
bun run typecheck && bun run lint && bun run test && bun run test:e2e
```

No device at hand? The end-to-end tests run the whole app against a simulated Web Bluetooth stack;
`bun run test:e2e:ui` lets you click through it.

**Stack**: SolidJS with `@solidjs/router` · Tailwind CSS 4 and [solid-ui](https://www.solid-ui.com)
(Kobalte) · Paraglide JS for English and German · `p-queue` to serialize every GATT operation ·
`vite-plugin-pwa` · Vitest, Playwright and Biome. How it fits together is in
[Architecture](https://firsttris.github.io/reactive-volcano-app/docs/architecture.html), everything else in
[Development](https://firsttris.github.io/reactive-volcano-app/docs/development.html).

| Part | Contents |
|---|---|
| `src/devices/<family>/protocol.ts` | Pure encode and decode of the Bluetooth values per device family (`volcano`, `ventyVeazy`, `crafty`), unit-tested with byte fixtures |
| `src/devices/<family>/driver.ts`, `store.ts` | GATT connection through the queue, and the reactive store with debounced writes |
| `src/devices/shared` | Code shared by the families: characteristic devices, debounced writer, analysis |
| `src/provider` | Bluetooth connection, device stores, workflows and their runner, history, theme, toasts |
| `src/Views`, `src/components` | Screens per device and the UI built from solid-ui components |
| `messages` | UI texts in English and German for Paraglide JS |
| `e2e` | Playwright tests against the simulated Bluetooth stack, also used for the screenshots |
| `docs` | The documentation website and its pages |

## Contributing

Bug reports, ideas and pull requests are welcome, see [CONTRIBUTING.md](CONTRIBUTING.md). Reports from
real devices help most: please include the device, its firmware version (shown under *Settings*), your
browser and operating system. Protocol work only uses what you observe on your own device's Bluetooth
interface, see the [legal notice](https://firsttris.github.io/reactive-volcano-app/docs/legal.html).

---

<div align="center">

⭐ **Like the Reactive Volcano App?** A [star on GitHub](https://github.com/firsttris/reactive-volcano-app) helps others find it.

[Report a bug](https://github.com/firsttris/reactive-volcano-app/issues/new) &nbsp;·&nbsp; [Request a feature](https://github.com/firsttris/reactive-volcano-app/issues/new) &nbsp;·&nbsp; [Open the app](https://firsttris.github.io/reactive-volcano-app/)

<sub>License: <a href="LICENSE">AGPL-3.0</a> · © Tristan Teufel and contributors · <a href="README_de.md">Deutsche Version</a><br>
Changed versions you pass on or run for others must offer their source code under the AGPL; a commercial license without these obligations is available via <a href="https://teufel-it.de">teufel-it.de</a>.<br>
This is an independent, unofficial open-source project. It is not affiliated with, endorsed, sponsored or authorized by Storz &amp; Bickel GmbH.<br>
STORZ &amp; BICKEL, VOLCANO, VOLCANO HYBRID, VENTY, VEAZY and CRAFTY are trademarks of Storz &amp; Bickel GmbH, used only to describe compatibility.<br>
Provided “as is”, without warranty. Use at your own risk. <a href="https://firsttris.github.io/reactive-volcano-app/docs/legal.html">Legal notice</a></sub>

</div>
