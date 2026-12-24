---
title: Control your Volcano Hybrid, Venty, Veazy or Crafty from the browser
description: >-
  Unofficial open-source app for the Storz & Bickel Volcano Hybrid, Venty, Veazy and Crafty over Web
  Bluetooth: live temperature, heater and pump, workflows, settings and self-diagnosis. No app store,
  no account, no server.
hide:
  - navigation
  - toc
---

<!-- The page to pass on: what the app does, in pictures. The details are on the linked pages; the
     pictures come from the simulated devices with bun run screenshots (development.md). -->

<div class="showcase-hero" markdown>

<p class="showcase-kicker">Web Bluetooth app, unofficial and open source</p>

# Your vaporizer, <span class="showcase-akzent">in your browser.</span>

<p class="showcase-claim">Live temperature, heater and pump, heat-up workflows, device settings and
self-diagnosis for the Volcano Hybrid, Venty, Veazy and Crafty. No app store, no account, no server:
open the page, connect, done.</p>

[Open the app](https://firsttris.github.io/reactive-volcano-app/){ .md-button .md-button--primary } [Get started](getting-started.md){ .md-button }

<p class="showcase-hinweis" markdown>In Chrome, Edge or Opera, Bluefy on iOS. Not affiliated with Storz & Bickel, see the [legal notice](legal.md). [All pages at a glance](overview.md)</p>

</div>

<div class="showcase-shot showcase-shot--hero" markdown>
![The control screens for a desktop vaporizer, a portable with boost modes and a portable with battery display](hero.png){ width="2560" height="1640" }
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Control</span>

## The temperature, live

The current temperature as the device reports it, the target on the arc, heat-up progress with the
remaining time. Target in 1° steps or one of your presets, heater and air pump with one tap. The
screen stays on while heating, light or dark as your system is set.

[Usage](usage.md#desktop-volcano-hybrid)
</div>
<div class="showcase-phone" markdown>
![Control screen of the desktop vaporizer: current temperature on the arc, target temperature with presets, heater and pump](screenshot-volcano-light.png#only-light){ width="1082" height="2202" loading="lazy" }
![Control screen of the desktop vaporizer: current temperature on the arc, target temperature with presets, heater and pump](screenshot-volcano.png#only-dark){ width="1082" height="2202" loading="lazy" }
</div>
</div>

<div class="showcase-feature showcase-feature--flip" markdown>
<div markdown>
<span class="showcase-kicker">Workflows</span>

## A session that runs itself

On the Volcano: heat to 170 °C, hold, run the pump, step up to 175 °C, and so on. Pause, resume and
stop; edit the steps, import and export them as JSON. A bar at the bottom of every screen shows the
current step.

[Workflows](workflows.md)
</div>
<div class="showcase-phone" markdown>
![Workflow list with four workflows and their temperature steps](screenshot-volcano-workflows.png){ width="1082" height="2202" loading="lazy" }
</div>
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Venty and Veazy</span>

## Boost and superboost

Heater mode *Off*, *Normal*, *Boost* or *Superboost*, the base temperature and both offsets, with the
effective temperature the device is heading for. In the settings: eco charging, permanent boost and
the device info.

[Portable: Venty and Veazy](usage.md#portable-venty-and-veazy)
</div>
<div class="showcase-phone" markdown>
![Portable control screen with heater modes Off, Normal, Boost and Superboost, base temperature and boost offsets](screenshot-venty.png){ width="1082" height="2202" loading="lazy" }
</div>
</div>

<div class="showcase-feature showcase-feature--flip" markdown>
<div markdown>
<span class="showcase-kicker">Crafty and Crafty+</span>

## Battery, boost and find my device

Target temperature, heater and boost offset, the battery level in the header, and on the Crafty+ a
button that makes the device beep. Once the target is reached, a countdown shows when it switches
itself off.

[Portable: Crafty and Crafty+](usage.md#portable-crafty-and-crafty)
</div>
<div class="showcase-phone" markdown>
![Crafty control screen with target temperature, heater, boost offset and find my device](screenshot-crafty.png){ width="1082" height="2202" loading="lazy" }
</div>
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Settings and self-diagnosis</span>

## What the buttons don't reach

Shutdown time, brightness, vibration, standby light and °C / °F, written to the device within a
fraction of a second. *Start analysis* reads the status registers and turns them into plain advice,
with an error report for support.

[Self-diagnosis](usage.md#self-diagnosis)
</div>
<div class="showcase-phone" markdown>
![Settings for the desktop vaporizer: shutdown time, brightness, vibration, standby light, unit and device info](screenshot-volcano-settings.png){ width="1082" height="2202" loading="lazy" }
</div>
</div>

<div class="showcase-center" markdown>

## And why this app?

<p class="showcase-claim">Your device, your browser, nothing in between.</p>

</div>

<div class="showcase-cards showcase-cards--sechs" markdown>
<div markdown>
**Nothing to install**

A web page on Android, Windows, macOS, ChromeOS and Linux, and on iOS through Bluefy. No device yet? Try
the [demo](usage.md#without-a-device).
[Getting started](getting-started.md)
</div>
<div markdown>
**An app if you want one**

Install it to your home screen; it then starts offline and updates itself.
[Install as an app](getting-started.md#install-as-an-app)
</div>
<div markdown>
**Private by design**

No backend, no tracking, no accounts. Workflows, history and settings stay in your browser.
[Privacy & security](privacy-security.md)
</div>
<div markdown>
**On your own server**

One small nginx container for amd64 and arm64, or any static web server.
[Self-hosting](self-hosting.md)
</div>
<div markdown>
**English and German**

Follows the browser language or your choice; light and dark follow your system.
[Language and theme](getting-started.md#language-and-theme)
</div>
<div markdown>
**Open source**

AGPL-3.0, tested against a simulated Bluetooth stack; issues and pull requests welcome.
[Development](development.md)
</div>
</div>

<div class="showcase-hero" markdown>

## Open the page. <span class="showcase-akzent">Connect. Done.</span>

<p class="showcase-claim">Switch your device on, make sure no other phone or app is connected to it, and pick it in the
browser's Bluetooth dialog.</p>

[Open the app](https://firsttris.github.io/reactive-volcano-app/){ .md-button .md-button--primary } [Self-hosting](self-hosting.md){ .md-button } [Source on GitHub](https://github.com/firsttris/reactive-volcano-app){ .md-button }

<p class="showcase-hinweis" markdown>Your own instance? Give Claude Code or another coding agent the repository and SSH access to your
server and let it follow the [self-hosting guide](self-hosting.md).</p>

</div>
