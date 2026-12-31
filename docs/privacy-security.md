---
description: >-
  What the app stores, what leaves your device, Bluetooth permissions, HTTPS and how to report a vulnerability.
---

# Privacy & security

The app has no server. It runs in your browser, talks to your device over Bluetooth and to nothing else.

## What leaves your device

**Nothing.** The app sends no requests of its own: no API, analytics or crash reporting, no third-party
fonts or scripts. The only traffic is loading its files from where it is hosted, and checking there for a new
version.

What it reads from the device (temperatures, settings, serial number, firmware, runtime) stays in memory
until you disconnect. The self-diagnosis shows a support report but never sends it.

## What is stored in your browser

| What | Where | Key | Purpose |
|---|---|---|---|
| Workflows | IndexedDB `VolcanoWorkflowDB` → `keyValueStore` | `workflowList`, `selectedWorkflowId` | your workflows and the last selected one |
| History | IndexedDB `VolcanoWorkflowDB` → `keyValueStore` | `sessionHistory` | recorded sessions: device model, time, temperatures |
| Theme, effects, language | `localStorage` | `isDarkModeVReverse`, `effects`, `PARAGLIDE_LOCALE` | your choices |
| Notifications | `localStorage` | `notifyTargetReached`, `soundTargetReached` | your choices |
| Presets, unit | `localStorage` | `temperaturePresets.…`, `lastTemperatureUnit` | your temperature presets, °C or °F without a device |
| Last device | `localStorage` | `lastBluetoothDevice` | name, type and the browser's own id, to offer it again |
| App files | Cache Storage (service worker) | `workbox-precache-…` | offline start |

No cookies, no tracking identifiers, nothing is sent anywhere; a backup is a file you save yourself. The
name of a Venty or Veazy contains its serial number, so the last device entry does too.

To remove everything, use *Clear data* in the browser's site settings or uninstall the PWA.

## Bluetooth permissions

A page cannot reach any device without you:

- It can only **ask**; you pick the device in the browser's own chooser.
- The chooser is filtered to names starting with `STORZ&BICKEL`, `Storz&Bickel` or `S&B` and to the known
  services, so the app never sees other devices.
- Nothing connects without a tap. Where the browser keeps the permission, the app offers the last used
  device directly; revoke that in the browser's site settings.
- Closing the tab or tapping *Disconnect* ends the connection.

The app writes only what its controls show (temperatures, heater, pump, display and charging options, find
my device, factory reset after confirmation). It cannot update firmware and does not touch the bootloader.

## Why HTTPS is required

Browsers allow Bluetooth only in a
[secure context](https://developer.mozilla.org/docs/Web/Security/Secure_Contexts) (`https://` or
`localhost`), so no network attacker can inject a page that talks to your devices. Serve your own instance
over HTTPS ([Self-hosting](self-hosting.md#https-with-a-reverse-proxy)).

## Hosting and third parties

- The public instance is served by **GitHub Pages**. GitHub, as the host, processes the usual request
  data (IP address, user agent) when your browser loads the files; see the
  [GitHub Privacy Statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement).
  The app adds nothing on top.
- A **self-hosted** instance involves no third party at all.
- Links in the app and documentation (GitHub, app stores, MDN) are ordinary links; nothing is loaded
  from them until you click.

## Supply chain

- Dependencies are pinned through `bun.lock` and installed with `bun install --frozen-lockfile` in
  CI and in the Docker build.
- CI runs type checks, unit tests and end-to-end tests before every deployment to GitHub Pages.
- Docker images are built by GitHub Actions from tagged commits, see [Releases](releases.md).

## Reporting a vulnerability

Please do not open a public issue for security problems. Use GitHub's
[private vulnerability reporting](https://github.com/firsttris/reactive-volcano-app/security/advisories/new)
for this repository, or contact the maintainer through the GitHub profile.
